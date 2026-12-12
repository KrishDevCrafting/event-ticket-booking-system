import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | StagePass';
  }, []);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to book event tickets and manage your reservations."
      error={error}
      footer={
        <>
          New to StagePass?{' '}
          <Link
            to="/register"
            className="font-semibold text-light-primary hover:underline dark:text-dark-primary"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-email"
            className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            Email <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            className="min-h-11 w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-base text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
          />
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 w-full rounded bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 rounded border border-light-outline-variant bg-light-surface-container-low p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <p className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Quick Demo Fill
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail('krish@eventbook.com');
              setPassword('User@123');
            }}
            className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            Fill Demo User
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@eventbook.com');
              setPassword('Admin@123');
            }}
            className="min-h-10 rounded border border-light-secondary/40 bg-light-secondary-container/25 px-3 py-1.5 text-xs font-semibold text-light-secondary hover:bg-light-secondary-container/40 dark:border-dark-secondary/40 dark:bg-dark-secondary-container/50 dark:text-dark-secondary"
          >
            Fill Demo Admin
          </button>
        </div>
      </div>
    </AuthCard>
  );
}
