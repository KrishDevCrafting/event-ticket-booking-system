import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useRef } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { BookingWithEvent } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';

interface BookingCardProps {
  booking: BookingWithEvent;
  onCancelClick: (booking: BookingWithEvent) => void;
}

/** Renders an individual booking receipt card with progressive scroll reveal. */
export function BookingCard({ booking, onCancelClick }: BookingCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  useScrollReveal(cardRef);

  const past = isPastEvent(booking.event.eventDate);
  const canCancel = booking.status === 'CONFIRMED' && !past;
  const titleId = `booking-title-${booking.id}`;

  return (
    <article
      ref={cardRef}
      aria-labelledby={titleId}
      className="scroll-reveal-card flex flex-col justify-between gap-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 transition-[border-color,box-shadow] duration-200 hover:border-light-primary/50 hover:shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:hover:border-dark-primary/50 sm:flex-row sm:items-center"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              booking.status === 'CONFIRMED'
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
            }`}
          >
            {booking.status}
          </span>
          <span className="font-mono text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {booking.event.eventCode}
          </span>
          {past && (
            <span className="rounded-full bg-light-surface-container-high px-2.5 py-0.5 text-xs font-semibold text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant">
              Event Passed
            </span>
          )}
        </div>

        <h2
          id={titleId}
          className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface"
        >
          {booking.event.name}
        </h2>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar
              className="h-4 w-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
            {formatEventDate(booking.event.eventDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin
              className="h-4 w-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
            {booking.event.venue}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Ticket
              className="h-4 w-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
            {booking.seatsBooked} seat(s) · {formatCurrency(booking.ticketPrice)} each
          </span>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 border-t border-light-outline-variant pt-3 dark:border-dark-outline-variant sm:items-end sm:border-t-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Paid (Locked Price)
          </p>
          <p className="font-headline text-xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
            {formatCurrency(booking.totalAmount)}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => onCancelClick(booking)}
            className="min-h-10 rounded border border-light-error/40 bg-light-error-container/60 px-4 py-2 text-sm font-semibold text-light-on-error-container transition-colors hover:bg-light-error-container dark:border-dark-error/40 dark:bg-dark-error-container/60 dark:text-dark-on-error-container"
          >
            Cancel Booking
          </button>
        )}
      </div>
    </article>
  );
}
