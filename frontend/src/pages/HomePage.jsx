import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../api/client';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    category: 'All',
    city: 'All',
    maxPrice: '',
    sort: 'date_asc',
  });

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const { data } = await api.get('/events/meta/categories');
        setCategories(['All', ...(data.categories || [])]);
        setCities(['All', ...(data.cities || [])]);
      } catch {
        setCategories(['All']);
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setApiError('');
      try {
        const params = {};
        if (filters.q) params.q = filters.q;
        if (filters.category !== 'All') params.category = filters.category;
        if (filters.city !== 'All') params.city = filters.city;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.sort) params.sort = filters.sort;

        const { data } = await api.get('/events', { params });
        setEvents(data.events || []);
      } catch (err) {
        setEvents([]);
        setApiError(
          err.response?.data?.message ||
            'Backend API on port 5000 is not reachable. Start it with "npm run start:live" or press Ctrl+F5 in VS Code.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [filters]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, q: searchInput }));
  };

  const resetFilters = () => {
    setSearchInput('');
    setFilters({
      q: '',
      category: 'All',
      city: 'All',
      maxPrice: '',
      sort: 'date_asc',
    });
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <Sparkles size={14} /> Stand-Up Shows, Movies &amp; Live Events
            </span>
            <h1>Book stand-up comedy, movie premieres &amp; live shows in seconds.</h1>
            <p>
              Grab tickets for Samay Raina, Bassi, Zakir Khan, IMAX movie blockbusters like Avengers:
              Doomsday &amp; King, concerts, and workshops with instant QR passes and promo codes.
            </p>

            <form className="hero-search" onSubmit={handleSearchSubmit}>
              <div className="hero-search-input">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search Samay Raina, Avengers, King, cities, or venues..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
          </div>

          <div className="hero-stats-card">
            <div className="hero-stat-item">
              <strong>{events.length}+</strong>
              <span>Live Upcoming Events</span>
            </div>
            <div className="hero-stat-item">
              <strong>{Math.max(0, cities.length - 1)}</strong>
              <span>Active Cities</span>
            </div>
            <div className="hero-stat-item">
              <strong>Instant</strong>
              <span>QR Digital Passes</span>
            </div>
            <div className="hero-stat-item">
              <strong>{user?.role === 'organizer' ? 'Studio' : '24/7'}</strong>
              <span>
                {user?.role === 'organizer' ? (
                  <Link to="/organizer" style={{ textDecoration: 'underline', color: '#a5b4fc' }}>
                    Open Organizer Studio
                  </Link>
                ) : (
                  'Real-Time Seat Tracking'
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container page-section" style={{ paddingTop: 26 }}>
        <div className="filters-bar">
          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill ${filters.category === cat ? 'active' : ''}`}
                onClick={() => setFilters((prev) => ({ ...prev, category: cat }))}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <div className="filter-select-group">
              <select
                className="select-control"
                value={filters.city}
                onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
                aria-label="Filter by city"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cities' : c}
                  </option>
                ))}
              </select>

              <select
                className="select-control"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                aria-label="Filter by price"
              >
                <option value="">Any Price</option>
                <option value="0">Free Events Only</option>
                <option value="500">Under ₹500</option>
                <option value="1000">Under ₹1,000</option>
              </select>

              <select
                className="select-control"
                value={filters.sort}
                onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
                aria-label="Sort events"
              >
                <option value="date_asc">Soonest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.88rem', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <SlidersHorizontal size={15} /> {events.length} event(s) found
              </span>
              {(filters.q || filters.category !== 'All' || filters.city !== 'All' || filters.maxPrice) && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                  <RotateCcw size={14} /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="spinner-center">
            <p>Loading upcoming events...</p>
          </div>
        ) : apiError ? (
          <div className="empty-state">
            <h3>Could not connect to Pulse Event Backend</h3>
            <p style={{ color: '#64748b', margin: '8px 0 16px' }}>{apiError}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setFilters((prev) => ({ ...prev }))}
            >
              Retry Connection
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h3>No events matched your filters</h3>
            <p style={{ color: '#64748b', margin: '8px 0 16px' }}>
              Try clearing your search query or choosing another category/city.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show All Events
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default HomePage;
