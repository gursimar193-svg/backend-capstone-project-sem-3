const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Event = require('../models/Event');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'pulse_event_capstone_dev_secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const sendAuthResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      organization: user.organization,
      savedEvents: user.savedEvents || [],
    },
  });
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, organization } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === 'organizer' ? 'organizer' : 'user',
      phone: phone || '',
      organization: role === 'organizer' ? organization || '' : '',
    });

    sendAuthResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    sendAuthResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
const logout = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedEvents',
      select: 'title category date time venue city price vipPrice availableSeats totalSeats status averageRating reviewCount',
    });

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        organization: user.organization,
        savedEvents: user.savedEvents || [],
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/me
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, organization } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (user.role === 'organizer' && organization !== undefined) {
      user.organization = organization;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        organization: user.organization,
        savedEvents: user.savedEvents || [],
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/saved-events/:eventId
const toggleSavedEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.savedEvents.some((id) => id.toString() === eventId);

    if (exists) {
      user.savedEvents = user.savedEvents.filter((id) => id.toString() !== eventId);
    } else {
      user.savedEvents.push(eventId);
    }

    await user.save();

    res.status(200).json({
      success: true,
      saved: !exists,
      savedEvents: user.savedEvents,
      message: !exists ? 'Event saved to your wishlist.' : 'Event removed from your wishlist.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  toggleSavedEvent,
};
