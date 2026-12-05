import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Heart, Star, ArrowRight } from 'lucide-react';
import { formatDate, formatPrice, getCategoryGradient, getEventImage } from '../utils/eventVisuals';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EventCard = ({ event }) => {
  const { user, isEventSaved, toggleSavedEvent } = useAuth();
  const { showToast } = useToast();
  const [imgError, setImgError] = useState(false);
  const saved = isEventSaved(event._id);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please log in to save events to your wishlist.', 'info');
      return;
    }
    try {
      const res = await toggleSavedEvent(event._id);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update saved event', 'error');
    }
  };

  const seatStatusClass =
    event.availableSeats === 0
      ? 'seat-out'
      : event.availableSeats <= 15
      ? 'seat-low'
      : 'seat-ok';

  const seatLabel =
    event.availableSeats === 0
      ? 'Sold Out'
      : event.availableSeats <= 15
      ? `Only ${event.availableSeats} left`
      : `${event.availableSeats} seats`;

  const bannerImg = !imgError ? getEventImage(event) : '';

  return (
    <article className="event-card">
      <div
        className="event-banner"
        style={{ background: getCategoryGradient(event.category) }}
      >
        {bannerImg && (
          <>
            <img
              src={bannerImg}
              alt={event.title}
              className="event-banner-img"
              loading="lazy"
              onError={() => setImgError(true)}
            />
            <div className="event-banner-overlay" />
          </>
        )}

        <div className="event-banner-top">
          <span className="cat-badge">{event.category}</span>
          <button
            type="button"
            className={`bookmark-btn ${saved ? 'saved' : ''}`}
            onClick={handleBookmark}
            title={saved ? 'Remove from saved' : 'Save event'}
            aria-label="Toggle bookmark"
          >
            <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="event-banner-date">
          <Calendar size={14} />
          <span>
            {formatDate(event.date)} &bull; {event.time}
          </span>
        </div>
      </div>

      <div className="event-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span className={`seat-badge ${seatStatusClass}`}>{seatLabel}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 700, color: '#d97706' }}>
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
            {event.averageRating > 0 ? event.averageRating : 'New'}
            {event.reviewCount > 0 && (
              <span style={{ color: '#64748b', fontWeight: 500 }}>({event.reviewCount})</span>
            )}
          </span>
        </div>

        <h3 className="event-card-title">{event.title}</h3>

        <div className="event-meta-line">
          <MapPin size={15} />
          <span>
            {event.venue}, {event.city}
          </span>
        </div>

        {event.tags?.length > 0 && (
          <div className="event-tags">
            {event.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="event-card-footer">
          <div>
            <span className="price-sub">Starts from</span>
            <span className="price-tag">{formatPrice(event.price)}</span>
          </div>
          <Link to={`/events/${event._id}`} className="btn btn-primary btn-sm">
            Book Now <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
