import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/api';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('USER');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Create Account | StagePass';
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({ name, email, password, role });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join StagePass to reserve seats or manage events as an organizer."
      error={error}
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-light-primary hover:underline dark:text-dark-primary"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-name"
            className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            Full Name <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            enterKeyHint="next"
            required
            className="min-h-11 w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-base text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-email"
            className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            Email <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="register-email"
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
          id="register-password"
          name="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={6}
          helperText="At least 6 characters."
        />

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
            Account Role
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-medium text-light-on-surface has-[:checked]:border-light-primary has-[:checked]:bg-light-surface-variant/60 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:has-[:checked]:border-dark-primary dark:has-[:checked]:bg-dark-surface-container-high">
              <input
                type="radio"
                name="role"
                value="USER"
                checked={role === 'USER'}
                onChange={() => setRole('USER')}
                className="h-4 w-4 accent-[#005F49] dark:accent-[#7CD8B8]"
              />
              <span>User (Attendee)</span>
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-medium text-light-on-surface has-[:checked]:border-light-secondary has-[:checked]:bg-light-secondary-container/25 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:has-[:checked]:border-dark-secondary dark:has-[:checked]:bg-dark-secondary-container/35">
              <input
                type="radio"
                name="role"
                value="ADMIN"
                checked={role === 'ADMIN'}
                onChange={() => setRole('ADMIN')}
                className="h-4 w-4 accent-[#9A442D] dark:accent-[#FFB4A1]"
              />
              <span>Admin (Organizer)</span>
            </label>
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 w-full rounded bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
        >
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
    </AuthCard>
  );
}
