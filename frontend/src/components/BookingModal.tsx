import { Minus, Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { bookEventSeats } from '../api/events';
import type { EventItem } from '../types/api';
import { formatCurrency, formatEventDate } from '../utils/format';
import { AlertBanner } from './AlertBanner';
import { ModalDialog } from './ModalDialog';

interface BookingModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBooked: (event: EventItem, seatsBooked: number) => void;
}

export function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
  const [seatsValue, setSeatsValue] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSeatsValue('1');
    setError(null);
  }, [event?.id]);

  const parsedSeats = Number.parseInt(seatsValue, 10);
  const effectiveSeats = Number.isNaN(parsedSeats) || parsedSeats < 1 ? 0 : parsedSeats;

  function stepSeats(delta: number) {
    if (!event) return;
    const base = effectiveSeats || 1;
    const next = Math.min(event.availableSeats, Math.max(1, base + delta));
    setSeatsValue(String(next));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!event) return;
    if (effectiveSeats < 1 || effectiveSeats > event.availableSeats) {
      setError(`Please choose between 1 and ${event.availableSeats} seats.`);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await bookEventSeats(event.id, effectiveSeats);
      onBooked(event, effectiveSeats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking');
    } finally {
      setIsSubmitting(false);
    }
  }

  const totalCost = event ? effectiveSeats * event.ticketPrice : 0;

  return (
    <ModalDialog
      open={Boolean(event)}
      title={event ? `Book Tickets — ${event.name}` : 'Book Tickets'}
      onClose={onClose}
    >
      {event && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 text-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-light-primary dark:text-dark-primary">
                {event.eventCode}
              </span>
              <span className="text-xs font-semibold tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {event.availableSeats} seats available
              </span>
            </div>
            <p className="mt-1 font-semibold text-light-on-surface dark:text-dark-on-surface">
              {event.venue}
            </p>
            <p className="mt-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formatEventDate(event.eventDate)} · {formatCurrency(event.ticketPrice)} per seat
            </p>
          </div>

          {error && <AlertBanner variant="error" message={error} />}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded border border-light-outline-variant bg-light-surface-container-low p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            <label
              htmlFor="booking-seats"
              className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              Number of Seats <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => stepSeats(-1)}
                disabled={effectiveSeats <= 1}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-light-surface-container disabled:opacity-45 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>

              <input
                id="booking-seats"
                name="seats"
                type="number"
                min={1}
                max={event.availableSeats}
                value={seatsValue}
                onChange={(e) => setSeatsValue(e.target.value)}
                autoFocus
                required
                className="h-9 w-16 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 text-center font-headline text-base font-semibold tabular-nums text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
              />

              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => stepSeats(1)}
                disabled={effectiveSeats >= event.availableSeats}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-light-surface-container disabled:opacity-45 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total price
            </span>
            <span className="font-headline text-2xl font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {formatCurrency(totalCost)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-10 rounded bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
            >
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
