import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, QrCode, XCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate, formatPrice } from '../utils/eventVisuals';
import TicketPassModal from '../components/TicketPassModal';

const MyTicketsPage = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTicket, setActiveTicket] = useState(null);

  const loadBookings = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch {
      showToast('Failed to load your bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your reserved seats?')) return;
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
      showToast(data.message, 'success');
      loadBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel booking.', 'error');
    }
  };

  const filtered = bookings.filter((b) =>
    statusFilter === 'all' ? true : b.status === statusFilter
  );

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>My Tickets &amp; Bookings</h1>
          <p style={{ color: '#64748b' }}>
            View your upcoming digital passes, booking history, and ticket status.
          </p>
        </div>

        <div className="category-pills">
          {['all', 'confirmed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`pill ${statusFilter === tab ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab)}
              style={{ textTransform: 'capitalize' }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="spinner-center">
          <p>Loading your tickets...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Ticket size={34} color="#64748b" style={{ marginBottom: 10 }} />
          <h3>No bookings found</h3>
          <p style={{ color: '#64748b', margin: '8px 0 16px' }}>
            Explore live events and reserve your spot in seconds.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Events
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((b) => (
            <div
              key={b._id}
              className="card"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div style={{ flex: '1 1 320px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span className={`status-pill status-${b.status}`}>{b.status}</span>
                  {b.checkedIn && (
                    <span className="status-pill status-checked">
                      <CheckCircle2 size={13} /> Checked In
                    </span>
                  )}
                  <span className="tag-chip">Code: {b.bookingCode}</span>
                  <span className="tag-chip">{b.ticketTier.toUpperCase()}</span>
                </div>

                <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>
                  {b.event ? (
                    <Link to={`/events/${b.event._id}`}>{b.event.title}</Link>
                  ) : (
                    'Event Removed'
                  )}
                </h3>

                {b.event && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.88rem', color: '#475569' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Calendar size={14} /> {formatDate(b.event.date)} &bull; {b.event.time}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={14} /> {b.event.venue}, {b.event.city}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {b.quantity} {b.quantity === 1 ? 'Ticket' : 'Tickets'}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>
                    {formatPrice(b.totalAmount)}
                  </div>
                </div>

                {b.status === 'confirmed' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setActiveTicket(b)}
                    >
                      <QrCode size={15} /> View E-Ticket
                    </button>
                    {!b.checkedIn && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(b._id)}
                      >
                        <XCircle size={15} /> Cancel
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <TicketPassModal booking={activeTicket} onClose={() => setActiveTicket(null)} />
    </div>
  );
};

export default MyTicketsPage;
