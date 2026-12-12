import type { ReactNode } from 'react';
import { AlertBanner } from './AlertBanner';

interface AuthCardProps {
  title: string;
  subtitle: string;
  error: string | null;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({ title, subtitle, error, children, footer }: AuthCardProps) {
  return (
    <div className="mx-auto max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 dark:border-dark-outline-variant dark:bg-dark-surface-container-low sm:p-8">
      <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
        {title}
      </h1>
      <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {subtitle}
      </p>

      {error && (
        <div className="mt-4">
          <AlertBanner variant="error" message={error} />
        </div>
      )}

      {children}

      <p className="mt-6 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {footer}
      </p>
    </div>
  );
}
