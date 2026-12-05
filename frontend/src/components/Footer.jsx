import { Ticket } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Ticket size={18} color="#818cf8" />
          <strong>Pulse Event</strong>
          <span style={{ color: '#94a3b8' }}>— Stand-Up Shows, Movies &amp; Live Event Booking</span>
        </div>
        <div style={{ color: '#94a3b8' }}>
          Full Stack MERN Capstone Project &bull; React &bull; Node.js &bull; Express &bull; MongoDB
        </div>
      </div>
    </footer>
  );
};

export default Footer;
