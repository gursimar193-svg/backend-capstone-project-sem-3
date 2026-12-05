import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (creds) => {
    setSubmitting(true);
    try {
      const user = await login(creds);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin({ email, password });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 style={{ fontSize: '1.6rem', marginBottom: 6 }}>Welcome back</h1>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: 22 }}>
          Sign in to book tickets, access your digital passes, or manage events.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            <LogIn size={16} /> {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-box">
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} color="#4f46e5" /> Quick Demo Accounts (Evaluation Ready)
          </div>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={submitting}
              onClick={() =>
                performLogin({ email: 'student@pulseevent.com', password: 'Password123!' })
              }
            >
              Demo User
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={submitting}
              onClick={() =>
                performLogin({ email: 'organizer@pulseevent.com', password: 'Password123!' })
              }
            >
              Demo Organizer
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: '#64748b' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ color: '#4f46e5', fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
