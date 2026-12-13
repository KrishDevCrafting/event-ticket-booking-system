import { Calendar, MapPin } from 'lucide-react';
import { useRef } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { EventItem } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';
import { CategoryArtwork } from './CategoryArtwork';

interface EventCardProps {
  event: EventItem;
  index?: number;
  isAuthenticated: boolean;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, index = 0, isAuthenticated, onBookClick }: EventCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  useScrollReveal(cardRef);
  const past = isPastEvent(event.eventDate);
  const soldOut = event.availableSeats <= 0;
  const lowSeats = !past && !soldOut && event.availableSeats <= 10;
  const disabled = past || soldOut;
  const titleId = `event-title-${event.id}`;

  const seatsStatusColor = past
    ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
    : soldOut
      ? 'text-light-error dark:text-dark-error'
      : lowSeats
        ? 'text-light-secondary dark:text-dark-secondary'
        : 'text-light-primary dark:text-dark-primary';

  return (
    <article
      ref={cardRef}
      aria-labelledby={titleId}
      style={{ animationDelay: `${Math.min(index * 45, 225)}ms` }}
      className="group animate-stage-enter scroll-reveal-card flex h-full flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest transition-[transform,border-color,box-shadow,background-color] duration-200 ease-out hover:border-light-primary/60 hover:shadow-md motion-safe:hover:-translate-y-1 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:hover:border-dark-primary/60"
    >
      <CategoryArtwork category={event.category} eventCode={event.eventCode} muted={past} />

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {event.eventCode}
            </span>
            <span className={`text-xs font-semibold tabular-nums ${seatsStatusColor}`}>
              {past
                ? 'Event started'
                : `${event.availableSeats} / ${event.totalSeats} seats left`}
            </span>
          </div>

          <h3
            id={titleId}
            className="font-headline text-xl font-semibold text-balance text-light-on-surface dark:text-dark-on-surface"
          >
            {event.name}
          </h3>
        </div>

        {event.description && (
          <p className="line-clamp-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {event.description}
          </p>
        )}

        <dl className="flex flex-col gap-1.5 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <dd className="tabular-nums">{formatEventDate(event.eventDate)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <dd>{event.venue}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
          <div className="flex flex-col">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Per ticket
            </span>
            <span className="font-headline text-xl font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onBookClick(event)}
            className={`inline-flex min-h-10 items-center justify-center rounded px-5 py-2 text-sm font-semibold transition-[opacity,transform] duration-150 ${
              disabled
                ? 'cursor-not-allowed bg-light-surface-container-high text-light-on-surface-variant opacity-65 dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant'
                : 'bg-light-primary text-light-on-primary hover:opacity-90 motion-safe:active:scale-[0.98] dark:bg-dark-primary dark:text-dark-on-primary'
            }`}
          >
            {past
              ? 'Event Ended'
              : soldOut
                ? 'Sold Out'
                : isAuthenticated
                  ? 'Book Tickets'
                  : 'Sign in to Book'}
          </button>
        </div>
      </div>
    </article>
  );
}
