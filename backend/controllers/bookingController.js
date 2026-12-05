const Booking = require('../models/Booking');
const Event = require('../models/Event');

// POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const { eventId, quantity, ticketTier = 'standard', attendeeName, attendeeEmail, promoCode } =
      req.body;

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return res.status(400).json({
        success: false,
        message: 'Ticket quantity must be between 1 and 10.',
      });
    }

    // Atomically verify seat availability and decrement seats
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: { $in: ['upcoming', 'ongoing'] },
        availableSeats: { $gte: qty },
      },
      { $inc: { availableSeats: -qty } },
      { new: true }
    );

    if (!event) {
      const exists = await Event.findById(eventId);
      if (!exists) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      if (exists.status === 'cancelled' || exists.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: `Booking closed because event is ${exists.status}.`,
        });
      }
      return res.status(400).json({
        success: false,
        message: `Only ${exists.availableSeats} seat(s) remaining for this event.`,
      });
    }

    const unitPrice =
      ticketTier === 'vip' && event.vipPrice !== null && event.vipPrice !== undefined
        ? event.vipPrice
        : event.price;

    const subtotal = unitPrice * qty;
    let discountAmount = 0;
    let promoApplied = '';

    if (promoCode && promoCode.trim()) {
      const normalized = promoCode.trim().toUpperCase();
      if (
        event.promoCode &&
        event.promoCode === normalized &&
        event.promoDiscountPercent > 0
      ) {
        discountAmount = Math.round((subtotal * event.promoDiscountPercent) / 100);
        promoApplied = normalized;
      } else {
        // Restore seats before returning promo validation error
        await Event.findByIdAndUpdate(event._id, { $inc: { availableSeats: qty } });
        return res.status(400).json({
          success: false,
          message: 'Invalid promo code for this event.',
        });
      }
    }

    const totalAmount = Math.max(0, subtotal - discountAmount);

    const booking = await Booking.create({
      event: event._id,
      user: req.user._id,
      attendeeName: attendeeName || req.user.name,
      attendeeEmail: attendeeEmail || req.user.email,
      ticketTier: ticketTier === 'vip' ? 'vip' : 'standard',
      quantity: qty,
      unitPrice,
      discountAmount,
      totalAmount,
      promoApplied,
    });

    const populatedBooking = await Booking.findById(booking._id).populate(
      'event',
      'title category date time venue city price vipPrice status'
    );

    res.status(201).json({
      success: true,
      message: 'Tickets booked successfully!',
      booking: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/my
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title category date time venue city price vipPrice status organizer')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/:id
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event', 'title category date time venue city price vipPrice status organizer')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isOwner = booking.user._id.toString() === req.user._id.toString();
    const isOrganizer =
      booking.event && booking.event.organizer.toString() === req.user._id.toString();

    if (!isOwner && !isOrganizer) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already cancelled.',
      });
    }

    if (booking.checkedIn) {
      return res.status(400).json({
        success: false,
        message: 'Checked-in tickets cannot be cancelled.',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableSeats: booking.quantity },
    });

    const updated = await Booking.findById(booking._id).populate(
      'event',
      'title category date time venue city status'
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled and seats restored.',
      booking: updated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/event/:eventId/attendees
const getEventAttendees = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view attendees for this event.',
      });
    }

    const bookings = await Booking.find({ event: event._id })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const summary = {
      totalBookings: confirmed.length,
      ticketsSold: confirmed.reduce((s, b) => s + b.quantity, 0),
      revenue: confirmed.reduce((s, b) => s + b.totalAmount, 0),
      checkedInCount: confirmed.filter((b) => b.checkedIn).length,
    };

    res.status(200).json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        date: event.date,
        totalSeats: event.totalSeats,
        availableSeats: event.availableSeats,
      },
      summary,
      attendees: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/checkin
const toggleCheckIn = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event', 'organizer title');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the event organizer can check in attendees.',
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot check in a cancelled booking.',
      });
    }

    booking.checkedIn = !booking.checkedIn;
    booking.checkedInAt = booking.checkedIn ? new Date() : null;
    await booking.save();

    res.status(200).json({
      success: true,
      message: booking.checkedIn ? 'Attendee checked in!' : 'Check-in reverted.',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/bookings/verify-code
const verifyAndCheckInByCode = async (req, res, next) => {
  try {
    const { bookingCode, eventId } = req.body;
    if (!bookingCode || !eventId) {
      return res.status(400).json({
        success: false,
        message: 'Booking code and event ID are required.',
      });
    }

    const booking = await Booking.findOne({
      bookingCode: bookingCode.trim().toUpperCase(),
      event: eventId,
    }).populate('event', 'organizer title');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No matching ticket found for this event.',
      });
    }

    if (booking.event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to verify tickets for this event.',
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'This ticket was cancelled and is no longer valid.',
      });
    }

    if (booking.checkedIn) {
      return res.status(200).json({
        success: true,
        alreadyCheckedIn: true,
        message: `Ticket ${booking.bookingCode} was already checked in.`,
        booking,
      });
    }

    booking.checkedIn = true;
    booking.checkedInAt = new Date();
    await booking.save();

    res.status(200).json({
      success: true,
      alreadyCheckedIn: false,
      message: `Ticket ${booking.bookingCode} verified and checked in (${booking.quantity} pass/es)!`,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getEventAttendees,
  toggleCheckIn,
  verifyAndCheckInByCode,
};
