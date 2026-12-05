import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../api/client';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';

const SavedEventsPage = () => {
  const { user } = useAuth();
  const [savedList, setSavedList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const { data } = await api.get('/auth/me');
        setSavedList(data.user?.savedEvents || []);
      } finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, [user?.savedEvents?.length]);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Saved Events</h1>
          <p style={{ color: '#64748b' }}>Your personal wishlist of upcoming events.</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner-center">
          <p>Loading saved events...</p>
        </div>
      ) : savedList.length === 0 ? (
        <div className="empty-state">
          <Heart size={34} color="#f43f5e" style={{ marginBottom: 10 }} />
          <h3>No saved events yet</h3>
          <p style={{ color: '#64748b', margin: '8px 0 16px' }}>
            Tap the heart icon on any event card to bookmark it here.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="events-grid">
          {savedList.map((ev) => (
            <EventCard key={ev._id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedEventsPage;
