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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">{event.venue}</p>
            <p className="mt-0.5 text-slate-600">{formatEventDate(event.eventDate)}</p>
            <p className="mt-2 font-medium text-indigo-700">
              {formatCurrency(event.ticketPrice)} per seat · {event.availableSeats} seats available
            </p>
          </div>

          {error && <AlertBanner variant="error" message={error} />}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-seats" className="text-sm font-semibold text-slate-800">
              Number of Seats <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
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
              className="min-h-12 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
            <span className="text-sm font-semibold text-indigo-950">Total Amount</span>
            <span className="text-lg font-extrabold text-indigo-700">
              {formatCurrency(totalCost)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
