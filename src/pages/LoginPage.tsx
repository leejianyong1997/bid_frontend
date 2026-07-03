import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { GavelIcon } from '../components/icons';
import './LoginPage.css';

interface DemoAccount {
  label: string;
  email: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { label: 'Ali', email: 'ali@example.com', password: 'password' },
  { label: 'Abu', email: 'abu@example.com', password: 'password' },
];

export default function LoginPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isLogin = mode === 'login';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      const x = err as { response?: { data?: { message?: string } } };
      setError(x.response?.data?.message ?? 'Operation failed');
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(acc: DemoAccount) {
    setEmail(acc.email);
    setPassword(acc.password);
  }

  return (
    <div className="auth">
      <aside className="auth-brand">
        <div className="auth-brand-top">
          <span className="auth-logo">
            <GavelIcon size={22} />
          </span>
          <span className="auth-wordmark">Bidwave</span>
        </div>
        <div className="auth-brand-mid">
          <h1 className="auth-tagline">
            Real-time auctions,
            <br />
            perfectly in sync.
          </h1>
          <p className="auth-subtagline">Bid live · Win in real time</p>
        </div>
        <ul className="auth-points">
          <li>Real-time bids, pushed in milliseconds</li>
          <li>Every bid synced instantly for everyone</li>
          <li>Open and transparent — what you see is what you win</li>
        </ul>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-inner">
          <h2 className="auth-heading">{isLogin ? 'Welcome back' : 'Create account'}</h2>
          <p className="auth-sub">{isLogin ? 'Log in to join the live auctions' : 'Create your Bidwave account'}</p>

          <form onSubmit={submit} className="auth-form">
            {!isLogin && (
              <label className="auth-field">
                <span className="auth-label">Name</span>
                <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
            )}
            <label className="auth-field">
              <span className="auth-label">Email</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="auth-field">
              <span className="auth-label">Password</span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? (isLogin ? 'Signing in…' : 'Creating…') : isLogin ? 'Log in →' : 'Sign up →'}
            </button>
          </form>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="button"
            className="auth-toggle"
            onClick={() => {
              setMode(isLogin ? 'register' : 'login');
              setError(null);
            }}
          >
            {isLogin ? 'No account? Sign up' : 'Already have an account? Log in'}
          </button>

          <div className="auth-demo">
            <span className="auth-demo-label">
              Demo accounts · password <code>password</code>
            </span>
            <div className="auth-demo-list">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.email} type="button" onClick={() => fillDemo(acc)}>
                  Fill {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
