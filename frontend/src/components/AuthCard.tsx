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
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

      {error && (
        <div className="mt-4">
          <AlertBanner variant="error" message={error} />
        </div>
      )}

      {children}

      <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
    </div>
  );
}
