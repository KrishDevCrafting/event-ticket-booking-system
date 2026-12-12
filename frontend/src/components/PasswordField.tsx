import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  minLength?: number;
  helperText?: string;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  helperText,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const helperId = useId();
  const warningId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
        >
          {label} <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
        </label>
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-describedby={warningId}
          className="inline-flex min-h-8 items-center gap-1.5 rounded px-2 text-xs font-semibold text-light-primary hover:bg-light-surface-container dark:text-dark-primary dark:hover:bg-dark-surface-container-high"
        >
          {visible ? (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{visible ? 'Hide' : 'Show'}</span>
        </button>
      </div>
      <span id={warningId} className="visually-hidden">
        Warning: toggling will display your password on screen.
      </span>
      {helperText && (
        <span
          id={helperId}
          className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {helperText}
        </span>
      )}
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        minLength={minLength}
        aria-describedby={helperText ? helperId : undefined}
        required
        className="min-h-11 w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-base text-light-on-surface transition-colors focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:focus:border-dark-primary"
      />
    </div>
  );
}
