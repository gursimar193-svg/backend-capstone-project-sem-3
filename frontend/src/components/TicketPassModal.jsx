import { X, Printer, CheckCircle2 } from 'lucide-react';
import { formatDate, formatPrice, generateQrMatrix } from '../utils/eventVisuals';

const TicketPassModal = ({ booking, onClose }) => {
  if (!booking) return null;

  const qrMatrix = generateQrMatrix(booking.bookingCode);
  const event = booking.event || {};

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Digital E-Ticket Pass</h2>
            <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Present this pass code at the venue check-in counter
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="ticket-pass">
          <div className="ticket-pass-head">
            <div>
              <span style={{ fontSize: '0.74rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {booking.ticketTier === 'vip' ? 'VIP Priority Pass' : 'Standard Entry Pass'}
              </span>
              <h3 style={{ fontSize: '1.2rem', marginTop: 4 }}>{event.title || 'Event Pass'}</h3>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>BOOKING CODE</div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '0.06em' }}>
                {booking.bookingCode}
              </div>
            </div>
          </div>

          <div className="ticket-pass-body">
            <div className="ticket-kv-grid">
              <div className="ticket-kv">
                <span>Attendee</span>
                <strong>{booking.attendeeName}</strong>
              </div>
              <div className="ticket-kv">
                <span>Tickets</span>
                <strong>
                  {booking.quantity} &times; {booking.ticketTier.toUpperCase()}
                </strong>
              </div>
              <div className="ticket-kv">
                <span>Date &amp; Time</span>
                <strong>
                  {formatDate(event.date)} &bull; {event.time || 'TBD'}
                </strong>
              </div>
              <div className="ticket-kv">
                <span>Venue</span>
                <strong>
                  {event.venue}, {event.city}
                </strong>
              </div>
              <div className="ticket-kv">
                <span>Total Paid</span>
                <strong>{formatPrice(booking.totalAmount)}</strong>
              </div>
              <div className="ticket-kv">
                <span>Pass Status</span>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {booking.checkedIn ? (
                    <>
                      <CheckCircle2 size={15} color="#059669" /> Checked In
                    </>
                  ) : booking.status === 'confirmed' ? (
                    'Confirmed'
                  ) : (
                    'Cancelled'
                  )}
                </strong>
              </div>
            </div>

            <div
              style={{
                padding: 12,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                textAlign: 'center',
              }}
            >
              <svg width="96" height="96" viewBox="0 0 90 90" aria-label="Ticket QR Code">
                <rect width="90" height="90" fill="#ffffff" />
                {qrMatrix.map((row, rIdx) =>
                  row.map(
                    (filled, cIdx) =>
                      filled && (
                        <rect
                          key={`${rIdx}-${cIdx}`}
                          x={cIdx * 10 + 1}
                          y={rIdx * 10 + 1}
                          width="8"
                          height="8"
                          rx="1.5"
                          fill="#0f172a"
                        />
                      )
                  )
                )}
              </svg>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 6, color: '#475569' }}>
                {booking.bookingCode}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print / Save PDF
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketPassModal;
