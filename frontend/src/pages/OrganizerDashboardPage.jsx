import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  Download,
  QrCode,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate, formatPrice, PRESET_POSTERS } from '../utils/eventVisuals';

const CATEGORIES = [
  'Stand-Up Comedy',
  'Movies',
  'Music & Concerts',
  'Tech & Workshops',
  'Arts & Culture',
  'Sports & Fitness',
  'Business & Networking',
  'Food & Comedy',
];

const emptyForm = {
  title: '',
  description: '',
  category: 'Tech & Workshops',
  date: '',
  time: '18:00',
  venue: '',
  city: '',
  price: 499,
  vipPrice: 899,
  totalSeats: 100,
  tags: '',
  imageUrl: '',
  promoCode: '',
  promoDiscountPercent: 0,
  status: 'upcoming',
};

const OrganizerDashboardPage = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({
    totalEvents: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    totalCheckedIn: 0,
  });
  const [loading, setLoading] = useState(true);

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [attendeeModal, setAttendeeModal] = useState(null);
  const [verifyCode, setVerifyCode] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      const { data } = await api.get('/events/organizer/my-events');
      setEvents(data.events || []);
      setSummary(
        data.summary || {
          totalEvents: 0,
          totalTicketsSold: 0,
          totalRevenue: 0,
          totalCheckedIn: 0,
        }
      );
    } catch {
      showToast('Failed to load organizer dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowEventModal(true);
  };

  const openEditModal = (ev) => {
    setEditingId(ev._id);
    setForm({
      title: ev.title,
      description: ev.description,
      category: ev.category,
      date: ev.date ? ev.date.slice(0, 10) : '',
      time: ev.time || '18:00',
      venue: ev.venue,
      city: ev.city,
      price: ev.price,
      vipPrice: ev.vipPrice ?? '',
      totalSeats: ev.totalSeats,
      tags: (ev.tags || []).join(', '),
      imageUrl: ev.imageUrl || '',
      promoCode: ev.promoCode || '',
      promoDiscountPercent: ev.promoDiscountPercent || 0,
      status: ev.status || 'upcoming',
    });
    setShowEventModal(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setForm((prev) => ({ ...prev, imageUrl: compressed }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/events/${editingId}`, form);
        showToast(data.message, 'success');
      } else {
        const { data } = await api.post('/events', form);
        showToast(data.message, 'success');
      }
      setShowEventModal(false);
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save event.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Delete or cancel this event?')) return;
    try {
      const { data } = await api.delete(`/events/${eventId}`);
      showToast(data.message, 'success');
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const openAttendees = async (eventId) => {
    try {
      const { data } = await api.get(`/bookings/event/${eventId}/attendees`);
      setAttendeeModal(data);
      setVerifyCode('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load attendees.', 'error');
    }
  };

  const handleToggleCheckIn = async (bookingId) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/checkin`);
      showToast(data.message, 'success');
      if (attendeeModal?.event?._id) {
        openAttendees(attendeeModal.event._id);
        loadDashboard();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Check-in update failed.', 'error');
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    if (!verifyCode.trim() || !attendeeModal?.event?._id) return;
    try {
      const { data } = await api.post('/bookings/verify-code', {
        bookingCode: verifyCode.trim(),
        eventId: attendeeModal.event._id,
      });
      showToast(data.message, data.alreadyCheckedIn ? 'info' : 'success');
      setVerifyCode('');
      openAttendees(attendeeModal.event._id);
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid booking code.', 'error');
    }
  };

  const exportAttendeesCsv = () => {
    if (!attendeeModal?.attendees?.length) return;
    const headers = ['BookingCode', 'AttendeeName', 'Email', 'Tier', 'Qty', 'TotalAmount', 'Status', 'CheckedIn'];
    const rows = attendeeModal.attendees.map((a) => [
      a.bookingCode,
      `"${(a.attendeeName || '').replace(/"/g, '""')}"`,
      a.attendeeEmail,
      a.ticketTier,
      a.quantity,
      a.totalAmount,
      a.status,
      a.checkedIn ? 'Yes' : 'No',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${attendeeModal.event.title.replace(/\s+/g, '_')}_attendees.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Organizer Studio</h1>
          <p style={{ color: '#64748b' }}>
            Create events, monitor ticket sales &amp; revenue, and verify attendee passes.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={17} /> Create New Event
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Published Events</span>
          <div className="kpi-value">{summary.totalEvents}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Tickets Sold</span>
          <div className="kpi-value">{summary.totalTicketsSold}</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Gross Revenue</span>
          <div className="kpi-value" style={{ color: '#059669' }}>
            {formatPrice(summary.totalRevenue)}
          </div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Passes Checked In</span>
          <div className="kpi-value" style={{ color: '#4f46e5' }}>
            {summary.totalCheckedIn}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="spinner-center">
          <p>Loading your events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>You haven&apos;t published any events yet</h3>
          <p style={{ color: '#64748b', margin: '8px 0 16px' }}>
            Launch your first event with custom ticket tiers and promo codes.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Create Event
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Schedule &amp; Venue</th>
                  <th>Occupancy</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => {
                  const sold = ev.totalSeats - ev.availableSeats;
                  const pct = ev.totalSeats ? Math.round((sold / ev.totalSeats) * 100) : 0;
                  return (
                    <tr key={ev._id}>
                      <td>
                        <strong>{ev.title}</strong>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {ev.category} &bull; {formatPrice(ev.price)}
                        </div>
                      </td>
                      <td>
                        <div>{formatDate(ev.date)} &bull; {ev.time}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {ev.venue}, {ev.city}
                        </div>
                      </td>
                      <td style={{ minWidth: 150 }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                          {sold} / {ev.totalSeats} ({pct}%)
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td>
                        <strong>{formatPrice(ev.stats?.revenue || 0)}</strong>
                      </td>
                      <td>
                        <span className={`status-pill ${ev.status === 'cancelled' ? 'status-cancelled' : 'status-confirmed'}`}>
                          {ev.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openAttendees(ev._id)}
                            title="Manage Attendees"
                          >
                            <Users size={14} /> Attendees
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(ev)}
                            title="Edit Event"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteEvent(ev._id)}
                            title="Delete / Cancel"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showEventModal && (
        <div className="modal-backdrop" onClick={() => setShowEventModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Event' : 'Create New Event'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowEventModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEvent}>
              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label">Event Title</label>
                  <input
                    type="text"
                    className="input-control"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    minLength={3}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Category</label>
                  <select
                    className="select-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label">Total Seats</label>
                  <input
                    type="number"
                    min={1}
                    className="input-control"
                    value={form.totalSeats}
                    onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="input-control"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    className="input-control"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Venue</label>
                  <input
                    type="text"
                    className="input-control"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="input-control"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Standard Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    className="input-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">VIP Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    className="input-control"
                    value={form.vipPrice}
                    onChange={(e) => setForm({ ...form, vipPrice: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Promo Code (Optional)</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. EARLY20"
                    value={form.promoCode}
                    onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Promo Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    className="input-control"
                    value={form.promoDiscountPercent}
                    onChange={(e) => setForm({ ...form, promoDiscountPercent: e.target.value })}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label">Event Picture (Paste URL, Upload Image, or Choose Preset)</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      className="input-control"
                      style={{ flex: 1, minWidth: 220 }}
                      placeholder="https://... or ./images/comedy-show.png"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    />
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {PRESET_POSTERS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        className={`pill ${form.imageUrl === p.url ? 'active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        onClick={() => setForm({ ...form, imageUrl: p.url })}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  {form.imageUrl && (
                    <img
                      src={form.imageUrl}
                      alt="Event preview"
                      style={{
                        marginTop: 10,
                        width: '100%',
                        height: 140,
                        objectFit: 'cover',
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                      }}
                    />
                  )}
                </div>

                <div className="form-field full">
                  <label className="form-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Workshop, Tech, Networking"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label">Description</label>
                  <textarea
                    rows={4}
                    className="textarea-control"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    minLength={15}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEventModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Event' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {attendeeModal && (
        <div className="modal-backdrop" onClick={() => setAttendeeModal(null)}>
          <div className="modal-box" style={{ maxWidth: 820 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Attendees — {attendeeModal.event.title}</h2>
                <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
                  Sold: {attendeeModal.summary.ticketsSold} &bull; Revenue:{' '}
                  {formatPrice(attendeeModal.summary.revenue)} &bull; Checked In:{' '}
                  {attendeeModal.summary.checkedInCount} / {attendeeModal.summary.totalBookings}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {attendeeModal.attendees.length > 0 && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={exportAttendeesCsv}>
                    <Download size={14} /> Export CSV
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttendeeModal(null)}>
                  <X size={16} />
                </button>
              </div>
            </div>

            <form
              onSubmit={handleVerifyCode}
              style={{ display: 'flex', gap: 10, marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 12 }}
            >
              <input
                type="text"
                className="input-control"
                style={{ flex: 1 }}
                placeholder="Enter ticket booking code (e.g. EP-DEMO01) for instant check-in..."
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <QrCode size={15} /> Verify &amp; Check In
              </button>
            </form>

            {attendeeModal.attendees.length === 0 ? (
              <p style={{ color: '#64748b', padding: '16px 0' }}>No bookings for this event yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Attendee</th>
                      <th>Pass</th>
                      <th>Paid</th>
                      <th>Status</th>
                      <th>Check-In</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendeeModal.attendees.map((a) => (
                      <tr key={a._id}>
                        <td>
                          <strong>{a.bookingCode}</strong>
                        </td>
                        <td>
                          <div>{a.attendeeName}</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{a.attendeeEmail}</div>
                        </td>
                        <td>
                          {a.quantity} &times; {a.ticketTier.toUpperCase()}
                        </td>
                        <td>{formatPrice(a.totalAmount)}</td>
                        <td>
                          <span className={`status-pill status-${a.status}`}>{a.status}</span>
                        </td>
                        <td>
                          {a.status === 'confirmed' ? (
                            <button
                              type="button"
                              className={`btn btn-sm ${a.checkedIn ? 'btn-success' : 'btn-secondary'}`}
                              onClick={() => handleToggleCheckIn(a._id)}
                            >
                              <CheckCircle2 size={14} />
                              {a.checkedIn ? 'Checked In' : 'Check In'}
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboardPage;
