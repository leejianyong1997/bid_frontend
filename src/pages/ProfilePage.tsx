import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import AppShell from '../components/AppShell';
import { useAuth } from '../auth/AuthContext';
import type { User } from '../types';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const payload: Record<string, string> = { name };
      if (password) {
        payload.current_password = currentPassword;
        payload.password = password;
        payload.password_confirmation = passwordConfirmation;
      }
      const res = await api.put<User>('/profile', payload);
      updateUser(res.data);
      setCurrentPassword('');
      setPassword('');
      setPasswordConfirmation('');
      setSuccess('Profile updated');
    } catch (err) {
      const x = err as { response?: { data?: { message?: string } } };
      setError(x.response?.data?.message ?? 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="card">
        <div className="page-card-head">
          <h2 className="card-title">Profile</h2>
          <Link to="/" className="back-btn">
            Back
          </Link>
        </div>

        <form className="profile-form" onSubmit={submit}>
          {success && <div className="form-success">{success}</div>}
          {error && <div className="form-error">{error}</div>}

          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />

          <label>Email</label>
          <input className="readonly" value={user?.email ?? ''} readOnly disabled />

          <div className="form-divider">Change password (optional)</div>

          <label>Current password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />

          <label>New password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          <label>Confirm new password</label>
          <input
            type="password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            autoComplete="new-password"
          />

          <button type="submit" className="save-btn" disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
