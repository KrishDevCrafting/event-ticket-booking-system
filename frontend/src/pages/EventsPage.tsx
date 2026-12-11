import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchEvents, searchEvents } from '../api/events';
import { AlertBanner } from '../components/AlertBanner';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { EventFiltersForm } from '../components/EventFiltersForm';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchFilters } from '../types/api';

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

  function handleBookClick(event: EventItem) {
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setSelectedEvent(event);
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
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAuthenticated={Boolean(user)}
              onBookClick={handleBookClick}
            />
          ))}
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
