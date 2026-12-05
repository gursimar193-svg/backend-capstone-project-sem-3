const mongoose = require('mongoose');

const EVENT_CATEGORIES = [
  'Stand-Up Comedy',
  'Movies',
  'Music & Concerts',
  'Tech & Workshops',
  'Arts & Culture',
  'Sports & Fitness',
  'Business & Networking',
  'Food & Comedy',
];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: 'Please select a valid event category',
      },
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event start time is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [150, 'Venue cannot exceed 150 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [80, 'City cannot exceed 80 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Standard ticket price is required'],
      min: [0, 'Price cannot be negative'],
    },
    vipPrice: {
      type: Number,
      min: [0, 'VIP price cannot be negative'],
      default: null,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats count is required'],
      min: [1, 'Must have at least 1 seat'],
      max: [100000, 'Seats cannot exceed 100,000'],
    },
    availableSeats: {
      type: Number,
      required: true,
      min: [0, 'Available seats cannot be negative'],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    promoCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    promoDiscountPercent: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [90, 'Discount cannot exceed 90%'],
      default: 0,
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

eventSchema.index({ title: 'text', description: 'text', venue: 'text', city: 'text', tags: 'text' });
eventSchema.index({ category: 1, date: 1, status: 1 });

eventSchema.statics.CATEGORIES = EVENT_CATEGORIES;

module.exports = mongoose.model('Event', eventSchema);
