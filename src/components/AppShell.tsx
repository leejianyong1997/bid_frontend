import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { GavelIcon, MoonIcon, SunIcon } from './icons';

export default function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const initial = user?.name?.trim()?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-brand">
          <span className="app-logo">
            <GavelIcon size={19} />
          </span>
          <span className="app-wordmark">Bidwave</span>
        </Link>
        <div className="app-actions">
          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <div className="app-user" ref={menuRef}>
            <button
              className="app-avatar"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-label="Account menu"
            >
              {initial}
            </button>
            {open && (
              <div className="app-menu" role="menu">
                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    navigate('/profile');
                  }}
                >
                  Profile
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    navigate('/history');
                  }}
                >
                  History
                </button>
                <button
                  role="menuitem"
                  className="app-menu-danger"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="app-content">{children}</main>
    </div>
  );
}
