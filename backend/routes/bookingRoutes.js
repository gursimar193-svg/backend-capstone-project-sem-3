const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getEventAttendees,
  toggleCheckIn,
  verifyAndCheckInByCode,
} = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('eventId').isMongoId().withMessage('Valid event ID is required'),
    body('quantity').isInt({ min: 1, max: 10 }).withMessage('Quantity must be between 1 and 10'),
    body('ticketTier').optional().isIn(['standard', 'vip']).withMessage('Tier must be standard or vip'),
    body('attendeeName').optional().trim().isLength({ min: 2 }).withMessage('Attendee name is too short'),
    body('attendeeEmail').optional().isEmail().withMessage('Valid attendee email required'),
    handleValidation,
  ],
  createBooking
);

router.get('/my', getMyBookings);
router.get('/event/:eventId/attendees', authorizeRoles('organizer'), getEventAttendees);
router.post('/verify-code', authorizeRoles('organizer'), verifyAndCheckInByCode);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/checkin', authorizeRoles('organizer'), toggleCheckIn);

module.exports = router;
