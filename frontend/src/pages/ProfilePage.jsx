import { useState } from 'react';
import { Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', { name, phone, organization });
      updateUserState(data.user);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-section" style={{ maxWidth: 640 }}>
      <div className="page-header">
        <div>
          <h1>Account Profile</h1>
          <p style={{ color: '#64748b' }}>Manage your personal details and role settings.</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSave}>
          <div className="form-field">
            <label className="form-label">Email (Read-Only)</label>
            <input type="email" className="input-control" value={user?.email || ''} disabled />
          </div>

          <div className="form-field">
            <label className="form-label">Role</label>
            <input
              type="text"
              className="input-control"
              value={user?.role?.toUpperCase() || ''}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="input-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              className="input-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>

          {user?.role === 'organizer' && (
            <div className="form-field">
              <label className="form-label">Organization</label>
              <input
                type="text"
                className="input-control"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
