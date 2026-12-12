import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalDialog({ open, title, onClose, children }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.hasAttribute('open')) {
      dialog.showModal();
    } else if (!open && dialog.hasAttribute('open')) {
      dialog.close();
    }
  }, [open]);

  // Progressive fallback for browsers without HTMLDialogElement closedby="any" support.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => onClose()}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto max-h-[90dvh] w-[min(92vw,32rem)] overflow-y-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
    >
      {open && (
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant p-6 pb-4 dark:border-dark-outline-variant">
            <h1
              id={titleId}
              className="font-headline text-xl font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface"
            >
              {title}
            </h1>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex h-9 w-9 items-center justify-center rounded text-light-on-surface-variant transition-colors hover:bg-light-surface-container dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}
