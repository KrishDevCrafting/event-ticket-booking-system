interface AlertBannerProps {
  variant: 'error' | 'success';
  message: string;
}

export function AlertBanner({ variant, message }: AlertBannerProps) {
  const styles =
    variant === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}
    >
      {message}
    </div>
  );
}
