import { CalendarDays, LogOut, Moon, ShieldCheck, Sun, Ticket, User } from 'lucide-react';
import { useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useScrollProgress } from '../hooks/useScrollReveal';

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const isScrolled = useScrollProgress(progressBarRef);

  function handleLogout() {
    logout();
    navigate('/');
  }

  const isDark = theme === 'dark';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-11 items-center gap-1.5 border-b-2 px-1 py-2 text-sm font-semibold transition-colors duration-100 ease-out ${
      isActive
        ? 'border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary'
        : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
    }`;

  return (
    <header
      data-scrolled={isScrolled ? 'true' : 'false'}
      className={`sticky top-0 z-30 border-b bg-light-surface-container-lowest/95 backdrop-blur transition-[box-shadow,border-color,background-color] duration-200 dark:bg-dark-surface-container-low/95 ${
        isScrolled
          ? 'border-light-primary/25 shadow-md dark:border-dark-primary/25'
          : 'border-light-outline-variant dark:border-dark-outline-variant'
      }`}
    >
      <a
        href="#main-content"
        className="visually-hidden fixed top-2 left-2 z-50 rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary shadow-lg dark:bg-dark-primary dark:text-dark-on-primary"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-light-on-surface dark:text-dark-on-surface">
          <span className="flex h-9 w-9 items-center justify-center rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-xl font-bold tracking-tight">StagePass</span>
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-5">
          <NavLink to="/" end className={navLinkClass}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>Events</span>
          </NavLink>

          {user && (
            <NavLink to="/bookings" className={navLinkClass}>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>My Bookings</span>
            </NavLink>
          )}

          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-100 hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            {isDark ? (
              <Sun className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Moon className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>

          {user ? (
            <>
              <div className="hidden min-h-10 items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 sm:flex dark:border-dark-outline-variant dark:bg-dark-surface-container">
                <User className="h-4 w-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {user.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    user.role === 'ADMIN'
                      ? 'bg-light-secondary-container/40 text-light-secondary dark:bg-dark-secondary-container dark:text-dark-secondary'
                      : 'bg-light-surface-variant text-light-primary dark:bg-dark-surface-container-high dark:text-dark-primary'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-semibold text-light-on-surface transition-colors duration-100 hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-10 items-center rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-semibold text-light-on-surface transition-colors duration-100 hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-10 items-center rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition-opacity duration-100 hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      <div
        ref={progressBarRef}
        data-testid="scroll-progress-bar"
        aria-hidden="true"
        className="scroll-progress-bar h-[3px] w-full bg-gradient-to-r from-light-primary via-brand-emerald to-brand-coral dark:from-dark-primary dark:via-brand-emerald dark:to-dark-secondary"
      />
    </header>
  );
}
