import { Ticket } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Ticket size={18} color="#818cf8" />
          <strong>EventPulse</strong>
          <span style={{ color: '#94a3b8' }}>— Event Management &amp; Ticket Booking System</span>
        </div>
        <div style={{ color: '#94a3b8' }}>
          Full Stack MERN Capstone Project &bull; React &bull; Node.js &bull; Express &bull; MongoDB
        </div>
      </div>
    </footer>
  );
};

export default Footer;
