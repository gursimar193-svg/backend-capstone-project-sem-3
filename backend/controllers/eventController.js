const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// GET /api/events
const getEvents = async (req, res, next) => {
  try {
    const {
      q,
      category,
      city,
      maxPrice,
      status,
      sort = 'date_asc',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { venue: regex },
        { city: regex },
        { tags: regex },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      query.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      query.price = { $lte: Number(maxPrice) };
    }

    if (status && status !== 'All') {
      query.status = status;
    } else {
      query.status = { $ne: 'cancelled' };
    }

    const sortMap = {
      date_asc: { date: 1 },
      date_desc: { date: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { averageRating: -1, reviewCount: -1 },
      newest: { createdAt: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'name organization email')
        .sort(sortMap[sort] || { date: 1 })
        .skip(skip)
        .limit(limitNum),
      Event.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      events,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/meta/categories
const getEventMeta = async (req, res, next) => {
  try {
    const [cities, categoryCounts] = await Promise.all([
      Event.distinct('city', { status: { $ne: 'cancelled' } }),
      Event.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      categories: Event.CATEGORIES,
      cities: cities.sort(),
      categoryCounts,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name organization email'
    );

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const reviews = await Review.find({ event: event._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      event,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/organizer/my-events
const getOrganizerEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    const eventIds = events.map((e) => e._id);

    const bookingStats = await Booking.aggregate([
      { $match: { event: { $in: eventIds }, status: 'confirmed' } },
      {
        $group: {
          _id: '$event',
          ticketsSold: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' },
          bookingsCount: { $sum: 1 },
          checkedInCount: {
            $sum: { $cond: [{ $eq: ['$checkedIn', true] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map(bookingStats.map((s) => [s._id.toString(), s]));

    const enrichedEvents = events.map((ev) => {
      const stats = statsMap.get(ev._id.toString()) || {
        ticketsSold: 0,
        revenue: 0,
        bookingsCount: 0,
        checkedInCount: 0,
      };
      return {
        ...ev.toObject(),
        stats,
      };
    });

    const summary = enrichedEvents.reduce(
      (acc, ev) => {
        acc.totalEvents += 1;
        acc.totalTicketsSold += ev.stats.ticketsSold;
        acc.totalRevenue += ev.stats.revenue;
        acc.totalBookings += ev.stats.bookingsCount;
        acc.totalCheckedIn += ev.stats.checkedInCount;
        return acc;
      },
      {
        totalEvents: 0,
        totalTicketsSold: 0,
        totalRevenue: 0,
        totalBookings: 0,
        totalCheckedIn: 0,
      }
    );

    res.status(200).json({
      success: true,
      summary,
      events: enrichedEvents,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/events
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      city,
      price,
      vipPrice,
      totalSeats,
      imageUrl,
      tags,
      promoCode,
      promoDiscountPercent,
    } = req.body;

    const parsedSeats = Number(totalSeats);
    const parsedPrice = Number(price);
    const parsedVipPrice =
      vipPrice !== undefined && vipPrice !== '' && vipPrice !== null
        ? Number(vipPrice)
        : Math.round(parsedPrice * 1.75);

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const event = await Event.create({
      title,
      description,
      category,
      date,
      time,
      venue,
      city,
      price: parsedPrice,
      vipPrice: parsedVipPrice,
      totalSeats: parsedSeats,
      availableSeats: parsedSeats,
      imageUrl: imageUrl || '',
      tags: parsedTags,
      promoCode: promoCode ? promoCode.trim().toUpperCase() : '',
      promoDiscountPercent: promoCode ? Number(promoDiscountPercent || 0) : 0,
      organizer: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Event published successfully.',
      event,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/:id
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this event.',
      });
    }

    const bookedSeats = event.totalSeats - event.availableSeats;
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      city,
      price,
      vipPrice,
      totalSeats,
      imageUrl,
      tags,
      promoCode,
      promoDiscountPercent,
      status,
    } = req.body;

    if (totalSeats !== undefined) {
      const nextTotal = Number(totalSeats);
      if (nextTotal < bookedSeats) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce total seats below ${bookedSeats} already booked seats.`,
        });
      }
      event.totalSeats = nextTotal;
      event.availableSeats = nextTotal - bookedSeats;
    }

    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (category !== undefined) event.category = category;
    if (date !== undefined) event.date = date;
    if (time !== undefined) event.time = time;
    if (venue !== undefined) event.venue = venue;
    if (city !== undefined) event.city = city;
    if (price !== undefined) event.price = Number(price);
    if (vipPrice !== undefined && vipPrice !== '') event.vipPrice = Number(vipPrice);
    if (imageUrl !== undefined) event.imageUrl = imageUrl;
    if (status !== undefined) event.status = status;

    if (tags !== undefined) {
      event.tags = Array.isArray(tags)
        ? tags
        : typeof tags === 'string'
        ? tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
    }

    if (promoCode !== undefined) {
      event.promoCode = promoCode.trim().toUpperCase();
      event.promoDiscountPercent = event.promoCode ? Number(promoDiscountPercent || 0) : 0;
    }

    await event.save();

    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this event.',
      });
    }

    const activeBookings = await Booking.countDocuments({
      event: event._id,
      status: 'confirmed',
    });

    if (activeBookings > 0) {
      event.status = 'cancelled';
      await event.save();
      return res.status(200).json({
        success: true,
        softCancelled: true,
        message:
          'Event had confirmed bookings, so its status has been marked as cancelled to preserve attendee records.',
      });
    }

    await Review.deleteMany({ event: event._id });
    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/reviews
const addOrUpdateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const review = await Review.findOneAndUpdate(
      { event: event._id, user: req.user._id },
      { rating: Number(rating), comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const stats = await Review.aggregate([
      { $match: { event: event._id } },
      {
        $group: {
          _id: '$event',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      event.averageRating = Number(stats[0].avgRating.toFixed(1));
      event.reviewCount = stats[0].count;
      await event.save();
    }

    const populated = await review.populate('user', 'name');

    res.status(201).json({
      success: true,
      message: 'Review saved successfully.',
      review: populated,
      averageRating: event.averageRating,
      reviewCount: event.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventMeta,
  getEventById,
  getOrganizerEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addOrUpdateReview,
};
