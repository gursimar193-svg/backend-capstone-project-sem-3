const express = require('express');
const { body } = require('express-validator');
const {
  getEvents,
  getEventMeta,
  getEventById,
  getOrganizerEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addOrUpdateReview,
} = require('../controllers/eventController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');
const Event = require('../models/Event');

const router = express.Router();

const eventValidation = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters'),
  body('description')
    .trim()
    .isLength({ min: 15, max: 3000 })
    .withMessage('Description must be 15–3000 characters'),
  body('category').isIn(Event.CATEGORIES).withMessage('Please select a valid category'),
  body('date').isISO8601().withMessage('Please provide a valid event date'),
  body('time').trim().notEmpty().withMessage('Event time is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
  body('totalSeats').isInt({ min: 1, max: 100000 }).withMessage('Total seats must be at least 1'),
  body('promoDiscountPercent')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 90 })
    .withMessage('Promo discount must be between 0% and 90%'),
  handleValidation,
];

router.get('/', getEvents);
router.get('/meta/categories', getEventMeta);
router.get('/organizer/my-events', protect, authorizeRoles('organizer'), getOrganizerEvents);
router.get('/:id', getEventById);

router.post('/', protect, authorizeRoles('organizer'), eventValidation, createEvent);
router.put('/:id', protect, authorizeRoles('organizer'), updateEvent);
router.delete('/:id', protect, authorizeRoles('organizer'), deleteEvent);

router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
      .trim()
      .isLength({ min: 3, max: 600 })
      .withMessage('Review comment must be 3–600 characters'),
    handleValidation,
  ],
  addOrUpdateReview
);

module.exports = router;
