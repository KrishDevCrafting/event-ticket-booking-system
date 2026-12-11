import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchEvents, searchEvents } from '../api/events';
import { AlertBanner } from '../components/AlertBanner';
import { BookingModal } from '../components/BookingModal';
import { EventFiltersForm } from '../components/EventFiltersForm';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchFilters } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';

export function EventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    document.title = 'Events | EventPass';
    loadAllEvents();
  }, []);

  async function loadAllEvents() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchEvents();
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSearch(filters: EventSearchFilters) {
    setIsLoading(true);
    setError(null);
    try {
      const res = await searchEvents(filters);
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to filter events');
    } finally {
      setIsLoading(false);
    }
  }

  function handleBooked(bookedEvent: EventItem, seatsBooked: number) {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === bookedEvent.id
          ? { ...item, availableSeats: item.availableSeats - seatsBooked }
          : item,
      ),
    );
    setSelectedEvent(null);
    setSuccessMessage(
      `Booking confirmed! ${seatsBooked} seat(s) reserved for ${bookedEvent.name}.`,
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 px-6 py-8 text-white shadow-md sm:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">
          Live Tickets & Experiences
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Discover & Book Upcoming Events
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100 sm:text-base">
          Browse concerts, tech summits, comedy nights, and live experiences with instant seat
          reservation and price-locked booking receipts.
        </p>
      </section>

      <EventFiltersForm
        onSearch={handleSearch}
        onReset={loadAllEvents}
        isSearching={isLoading}
      />

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">No events match your filters</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing a filter or adjusting your date and price range.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const past = isPastEvent(event.eventDate);
            const soldOut = event.availableSeats <= 0;
            const disabled = past || soldOut;
            const titleId = `event-title-${event.id}`;

            return (
              <article
                key={event.id}
                aria-labelledby={titleId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                      {event.category}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {event.eventCode}
                    </span>
                  </div>

                  <h2 id={titleId} className="mt-3 text-xl font-bold text-slate-900">
                    {event.name}
                  </h2>

                  {event.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                      {event.description}
                    </p>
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
                    onClick={() => {
                      if (!user) {
                        navigate('/login', { state: { from: '/' } });
                        return;
                      }
                      setSelectedEvent(event);
                    }}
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
                        : user
                          ? 'Book Tickets'
                          : 'Sign in to Book'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BookingModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBooked}
      />
    </div>
  );
}
