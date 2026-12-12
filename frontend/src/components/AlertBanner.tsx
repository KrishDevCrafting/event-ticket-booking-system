import { CheckCircle2, AlertCircle } from 'lucide-react';

interface AlertBannerProps {
  variant: 'error' | 'success';
  message: string;
}

export function AlertBanner({ variant, message }: AlertBannerProps) {
  const isError = variant === 'error';
  const styles = isError
    ? 'border-light-error bg-light-error-container text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container'
    : 'border-light-primary bg-light-surface-variant text-light-on-surface dark:border-dark-primary dark:bg-dark-surface-container dark:text-dark-on-surface';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`animate-stage-enter flex items-center gap-2.5 rounded-md border px-4 py-3 text-sm font-medium ${styles}`}
    >
      {isError ? (
        <AlertCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2
          className="h-4.5 w-4.5 shrink-0 text-light-primary dark:text-dark-primary"
          aria-hidden="true"
        />
      )}
      <span>{message}</span>
    </div>
  );
}
