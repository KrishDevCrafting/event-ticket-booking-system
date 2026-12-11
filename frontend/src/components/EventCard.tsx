import { Calendar, MapPin, Ticket } from 'lucide-react';
import type { EventItem } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  isAuthenticated: boolean;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, isAuthenticated, onBookClick }: EventCardProps) {
  const past = isPastEvent(event.eventDate);
  const soldOut = event.availableSeats <= 0;
  const disabled = past || soldOut;
  const titleId = `event-title-${event.id}`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
              {event.category}
            </span>
            {past && (
              <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700">
                Past
              </span>
            )}
            {!past && soldOut && (
              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                Sold Out
              </span>
            )}
          </div>
          <span className="font-mono text-xs font-semibold text-slate-500">
            {event.eventCode}
          </span>
        </div>

        <h2 id={titleId} className="mt-3 text-xl font-bold text-slate-900">
          {event.name}
        </h2>

        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{event.description}</p>
        )}

        <dl className="mt-4 space-y-2 text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <dd>{formatEventDate(event.eventDate)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <dd>
              {event.availableSeats} / {event.totalSeats} seats left
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Ticket Price</p>
          <p className="text-lg font-extrabold text-slate-900">
            {formatCurrency(event.ticketPrice)}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBookClick(event)}
          className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            disabled
              ? 'cursor-not-allowed bg-slate-200 text-slate-600'
              : 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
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
    </article>
  );
}
