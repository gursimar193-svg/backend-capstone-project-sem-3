import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Tag,
  Star,
  ArrowLeft,
  Heart,
  Ticket,
  Sparkles,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatPrice, getCategoryGradient, getEventImage } from '../utils/eventVisuals';
import TicketPassModal from '../components/TicketPassModal';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isEventSaved, toggleSavedEvent } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [ticketTier, setTicketTier] = useState('standard');
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const loadEvent = useCallback(async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      setReviews(data.reviews || []);
    } catch {
      showToast('Event not found.', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  useEffect(() => {
    if (user) {
      setAttendeeName((prev) => prev || user.name || '');
      setAttendeeEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  if (loading || !event) {
    return (
      <div className="spinner-center">
        <p>Loading event details...</p>
      </div>
    );
  }

  const unitPrice =
    ticketTier === 'vip' && event.vipPrice !== null && event.vipPrice !== undefined
      ? event.vipPrice
      : event.price;

  const subtotal = unitPrice * quantity;
  const promoMatches =
    promoCode.trim() &&
    event.promoCode &&
    promoCode.trim().toUpperCase() === event.promoCode.toUpperCase() &&
    event.promoDiscountPercent > 0;
  const discountAmount = promoMatches
    ? Math.round((subtotal * event.promoDiscountPercent) / 100)
    : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount);

  const handleBookTickets = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to book tickets.', 'info');
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        eventId: event._id,
        ticketTier,
        quantity: Number(quantity),
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
        promoCode: promoCode.trim(),
      });
      showToast(data.message, 'success');
      setConfirmedBooking(data.booking);
      loadEvent();
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to post a review.', 'info');
      return;
    }
    setReviewLoading(true);
    try {
      const { data } = await api.post(`/events/${event._id}/reviews`, {
        rating: Number(rating),
        comment,
      });
      showToast(data.message, 'success');
      setComment('');
      loadEvent();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save review.', 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  const saved = isEventSaved(event._id);

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <Link to="/" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} /> Back to Events
        </Link>
        {user && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              const res = await toggleSavedEvent(event._id);
              showToast(res.message, 'success');
            }}
          >
            <Heart size={15} color={saved ? '#f43f5e' : 'currentColor'} fill={saved ? '#f43f5e' : 'none'} />
            {saved ? 'Saved in Wishlist' : 'Save Event'}
          </button>
        )}
      </div>

      <div className="details-grid">
        <div>
          <div
            className="details-hero"
            style={{
              backgroundImage: `linear-gradient(to top, rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.48)), url(${getEventImage(event)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 25%',
              backgroundColor: '#1e1b4b',
            }}
          >
            <span className="cat-badge">{event.category}</span>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', margin: '12px 0 10px' }}>
              {event.title}
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: '0.92rem', opacity: 0.95 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={16} /> {formatDate(event.date)} &bull; {event.time}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={16} /> {event.venue}, {event.city}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={16} /> {event.availableSeats} / {event.totalSeats} seats left
              </span>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>About This Event</h2>
            <p style={{ color: '#334155', whiteSpace: 'pre-line' }}>{event.description}</p>

            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'block' }}>Organized By</span>
                <strong>
                  {event.organizer?.organization || event.organizer?.name || 'Verified Organizer'}
                </strong>
              </div>
              {event.tags?.length > 0 && (
                <div className="event-tags">
                  {event.tags.map((t) => (
                    <span key={t} className="tag-chip">
                      <Tag size={11} style={{ marginRight: 4 }} />
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: '1.2rem' }}>
                Attendee Reviews ({event.reviewCount || 0})
              </h2>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: '#d97706' }}>
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                {event.averageRating > 0 ? `${event.averageRating} / 5` : 'No ratings yet'}
              </span>
            </div>

            {user && (
              <form onSubmit={handleReviewSubmit} style={{ marginBottom: 20, paddingBottom: 18, borderBottom: '1px solid #e2e8f0' }}>
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Your Rating</label>
                    <select
                      className="select-control"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                    >
                      <option value={5}>5 Stars — Outstanding</option>
                      <option value={4}>4 Stars — Great</option>
                      <option value={3}>3 Stars — Good</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Needs Work</option>
                    </select>
                  </div>
                  <div className="form-field" style={{ justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-secondary" disabled={reviewLoading}>
                      {reviewLoading ? 'Submitting...' : 'Post Review'}
                    </button>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <textarea
                    rows={2}
                    className="textarea-control"
                    placeholder="Share your thoughts about this event..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>
              </form>
            )}

            {reviews.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Be the first attendee to review this event.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{rev.user?.name || 'Attendee'}</strong>
                      <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem' }}>
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#334155' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="card booking-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Book Tickets</h2>
            <span className={`seat-badge ${event.availableSeats > 0 ? 'seat-ok' : 'seat-out'}`}>
              {event.availableSeats > 0 ? `${event.availableSeats} available` : 'Sold Out'}
            </span>
          </div>

          {event.promoCode && event.promoDiscountPercent > 0 && (
            <div
              style={{
                background: '#eef2ff',
                color: '#4338ca',
                padding: '9px 12px',
                borderRadius: 10,
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <Sparkles size={15} />
              Use promo code <strong>{event.promoCode}</strong> for {event.promoDiscountPercent}% off!
            </div>
          )}

          <form onSubmit={handleBookTickets}>
            <div className="form-label" style={{ marginBottom: 6 }}>
              Select Pass Tier
            </div>
            <div className="tier-selector">
              <button
                type="button"
                className={`tier-option ${ticketTier === 'standard' ? 'selected' : ''}`}
                onClick={() => setTicketTier('standard')}
              >
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>STANDARD</div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, marginTop: 2 }}>
                  {formatPrice(event.price)}
                </div>
              </button>

              <button
                type="button"
                className={`tier-option ${ticketTier === 'vip' ? 'selected' : ''}`}
                onClick={() => setTicketTier('vip')}
              >
                <div style={{ fontSize: '0.78rem', color: '#4f46e5', fontWeight: 700 }}>VIP PRIORITY</div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, marginTop: 2 }}>
                  {formatPrice(event.vipPrice ?? event.price)}
                </div>
              </button>
            </div>

            <div className="form-field">
              <label className="form-label">Ticket Quantity (max 10)</label>
              <input
                type="number"
                min={1}
                max={Math.min(10, Math.max(1, event.availableSeats))}
                className="input-control"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Attendee Full Name</label>
              <input
                type="text"
                className="input-control"
                placeholder="Full name on ticket"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Attendee Email</label>
              <input
                type="email"
                className="input-control"
                placeholder="you@example.com"
                value={attendeeEmail}
                onChange={(e) => setAttendeeEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Promo Code (Optional)</label>
              <input
                type="text"
                className="input-control"
                placeholder={event.promoCode ? `Try ${event.promoCode}` : 'Enter code'}
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              />
            </div>

            <div className="summary-box">
              <div className="summary-row">
                <span>
                  {quantity} &times; {ticketTier.toUpperCase()} Pass
                </span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="summary-row" style={{ color: '#059669', fontWeight: 600 }}>
                  <span>Promo ({event.promoCode})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="summary-row summary-total">
                <span>Total Payable</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={bookingLoading || event.availableSeats === 0 || event.status === 'cancelled'}
            >
              <Ticket size={17} />
              {event.availableSeats === 0
                ? 'Sold Out'
                : bookingLoading
                ? 'Confirming Reservation...'
                : 'Confirm & Get E-Ticket'}
            </button>
          </form>
        </aside>
      </div>

      <TicketPassModal
        booking={confirmedBooking}
        onClose={() => setConfirmedBooking(null)}
      />
    </div>
  );
};

export default EventDetailsPage;
