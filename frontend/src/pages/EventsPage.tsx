import { Search } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchEvents, searchEvents } from '../api/events';
import { AlertBanner } from '../components/AlertBanner';
import { BookingModal } from '../components/BookingModal';
import { CategoryArtwork } from '../components/CategoryArtwork';
import { EventCard } from '../components/EventCard';
import { EventFiltersForm } from '../components/EventFiltersForm';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchFilters } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';

const DEFAULT_CATEGORIES = ['Music', 'Technology', 'Comedy', 'Sports'];

export function EventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [heroQuery, setHeroQuery] = useState('');
  const [isFiltered, setIsFiltered] = useState(false);

  useEffect(() => {
    document.title = 'StagePass — Upcoming Events';
    loadAllEvents();
  }, []);

  async function loadAllEvents() {
    setIsLoading(true);
    setError(null);
    setActiveCategory('All');
    setHeroQuery('');
    setIsFiltered(false);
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
    setIsFiltered(true);
    if (filters.category) {
      setActiveCategory(filters.category);
    }
    try {
      const res = await searchEvents(filters);
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to filter events');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleHeroSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (!trimmed) {
      await loadAllEvents();
      return;
    }
    await handleSearch({ name: trimmed });
  }

  async function handleCategoryChip(category: string) {
    setActiveCategory(category);
    if (category === 'All') {
      await loadAllEvents();
      return;
    }
    await handleSearch({ category });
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

  const categories = useMemo(() => {
    const discovered = events.map((ev) => ev.category);
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...discovered]));
  }, [events]);

  const venues = useMemo(
    () => Array.from(new Set(events.map((ev) => ev.venue))).sort((a, b) => a.localeCompare(b)),
    [events],
  );

  const featuredEvent = useMemo(
    () =>
      events.find(
        (ev) =>
          ev.eventCode === 'MUS-WKND-26' &&
          !isPastEvent(ev.eventDate) &&
          ev.availableSeats > 0,
      ) ??
      events.find((ev) => !isPastEvent(ev.eventDate) && ev.availableSeats > 0) ??
      events[0] ??
      null,
    [events],
  );

  return (
    <div className="space-y-8">
      <section className="animate-stage-enter rounded-md border border-light-outline-variant bg-light-surface-container-low p-6 dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest sm:p-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-2.5 py-1 text-xs font-semibold text-light-on-primary-container">
                <span className="relative flex h-2 w-2" data-testid="featured-pulse-dot">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-light-on-primary-container opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-light-on-primary-container" />
                </span>
                <span>Featured event</span>
              </span>
              {featuredEvent && (
                <span className="font-mono text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {featuredEvent.eventCode} · {featuredEvent.venue}
                </span>
              )}
            </div>

            <h1 className="font-headline text-3xl font-bold tracking-tight text-balance text-light-on-surface dark:text-dark-on-surface lg:text-[44px] lg:leading-[52px]">
              Find your seat at the next live moment
            </h1>

            <p className="max-w-prose text-base text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Browse upcoming concerts, conferences, sports, and comedy nights. Search by name or
              venue, filter by date or price, and lock in confirmed seats in seconds.
            </p>

            <form
              onSubmit={handleHeroSearchSubmit}
              role="search"
              aria-label="Quick event search"
              className="flex w-full items-center rounded border border-light-outline-variant bg-light-surface-container-lowest p-1 focus-within:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:focus-within:border-dark-primary"
            >
              <Search
                className="mr-1.5 ml-2.5 h-5 w-5 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Quick search events by name"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search by event name (e.g. After Hours, Summit)..."
                className="min-h-10 w-full border-0 bg-transparent px-1 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant"
              />
              <button
                type="submit"
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                Search
              </button>
            </form>
          </div>

          {!isFiltered && featuredEvent && (
            <div className="group lg:col-span-5">
              <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest transition-[border-color,box-shadow] duration-200 hover:border-light-primary/60 hover:shadow-md dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary/60">
                <CategoryArtwork
                  category={featuredEvent.category}
                  eventCode={`spot-${featuredEvent.eventCode}`}
                  priority
                />
                <div className="flex items-center justify-between gap-4 border-t border-light-outline-variant p-4 dark:border-dark-outline-variant">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {featuredEvent.name}
                    </p>
                    <p className="mt-0.5 text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatEventDate(featuredEvent.eventDate)} ·{' '}
                      {formatCurrency(featuredEvent.ticketPrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookClick(featuredEvent)}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
                  >
                    Book
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <EventFiltersForm
        categories={categories}
        venues={venues}
        activeCategory={activeCategory}
        externalSearchName={heroQuery}
        onSelectCategory={handleCategoryChip}
        onSearch={handleSearch}
        onReset={loadAllEvents}
        isSearching={isLoading}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface sm:text-3xl">
          Upcoming events
        </h2>
        <span className="text-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Showing {events.length} {events.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <p className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            No events match your filters
          </p>
          <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Try clearing a filter or adjusting your date and price range.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              index={index}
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
