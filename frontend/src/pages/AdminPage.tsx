import { Plus, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
} from '../api/events';
import { AdminEventFormModal } from '../components/AdminEventFormModal';
import { AlertBanner } from '../components/AlertBanner';
import { ModalDialog } from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';
import type { EventFormPayload, EventItem } from '../types/api';
import { formatCurrency, formatEventDate } from '../utils/format';

export function AdminPage() {
  const { user, isHydrating } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [additionalSeats, setAdditionalSeats] = useState('10');
  const [seatsError, setSeatsError] = useState<string | null>(null);
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Admin Panel | StagePass';
    if (!user || user.role !== 'ADMIN') {
      setIsLoading(false);
      return;
    }

    fetchEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load events'))
      .finally(() => setIsLoading(false));
  }, [user]);

  if (!isHydrating && (!user || user.role !== 'ADMIN')) {
    return (
      <div className="mx-auto max-w-lg rounded-md border border-light-secondary/40 bg-light-surface-container-lowest p-8 text-center dark:border-dark-secondary/40 dark:bg-dark-surface-container-low">
        <ShieldAlert
          className="mx-auto h-10 w-10 text-light-secondary dark:text-dark-secondary"
          aria-hidden="true"
        />
        <h1 className="mt-3 font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
          Admin Access Required
        </h1>
        <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Please sign in with an Admin account to create events or manage seat inventory.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex min-h-10 items-center rounded bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  async function handleSaveEvent(payload: EventFormPayload, existingId?: string) {
    if (existingId) {
      const res = await updateEvent(existingId, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === existingId ? res.event : ev)));
      setSuccessMessage(`Updated event "${res.event.name}".`);
    } else {
      const res = await createEvent(payload);
      setEvents((prev) => [...prev, res.event]);
      setSuccessMessage(`Created event "${res.event.name}".`);
    }
    setFormOpen(false);
  }

  async function handleAddSeats(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!seatsTarget) return;
    setSeatsError(null);
    setIsAddingSeats(true);
    try {
      const seats = Number.parseInt(additionalSeats, 10);
      const res = await addEventSeats(seatsTarget.id, seats);
      setEvents((prev) => prev.map((ev) => (ev.id === seatsTarget.id ? res.event : ev)));
      setSuccessMessage(`Added ${seats} seat(s) to "${seatsTarget.name}".`);
      setSeatsTarget(null);
    } catch (err) {
      setSeatsError(err instanceof Error ? err.message : 'Unable to add seats');
    } finally {
      setIsAddingSeats(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setError(null);
    setIsDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== deleteTarget.id));
      setSuccessMessage(`Deleted event "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete event');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Admin Event Console
          </h1>
          <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Create events, update pricing or venues, expand seat capacity, and remove listings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setFormOpen(true);
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition-opacity hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Event</span>
        </button>
      </div>

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low" />
      ) : events.length === 0 ? (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <p className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            No events configured yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const titleId = `admin-event-${event.id}`;
            return (
              <article
                key={event.id}
                aria-labelledby={titleId}
                className="flex flex-col justify-between gap-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 dark:border-dark-outline-variant dark:bg-dark-surface-container-low lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-light-primary dark:text-dark-primary">
                      {event.eventCode}
                    </span>
                    <span className="rounded-full bg-light-surface-container px-2.5 py-0.5 text-xs font-semibold text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant">
                      {event.category}
                    </span>
                  </div>
                  <h2
                    id={titleId}
                    className="mt-1 font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    {event.name}
                  </h2>
                  <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatEventDate(event.eventDate)} · {event.venue}
                  </p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {event.availableSeats} / {event.totalSeats} seats left ·{' '}
                    {formatCurrency(event.ticketPrice)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSeatsError(null);
                      setSeatsTarget(event);
                      setAdditionalSeats('10');
                    }}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded border border-light-primary/35 bg-light-surface-variant/60 px-3.5 py-2 text-sm font-semibold text-light-primary hover:bg-light-surface-variant dark:border-dark-primary/35 dark:bg-dark-surface-container-high dark:text-dark-primary"
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Add Seats</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEvent(event);
                      setFormOpen(true);
                    }}
                    className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(event)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded border border-light-error/35 bg-light-error-container/60 px-3.5 py-2 text-sm font-semibold text-light-on-error-container hover:bg-light-error-container dark:border-dark-error/35 dark:bg-dark-error-container/60 dark:text-dark-on-error-container"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminEventFormModal
        open={formOpen}
        editingEvent={editingEvent}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveEvent}
      />

      <ModalDialog
        open={Boolean(seatsTarget)}
        title={seatsTarget ? `Add Seats — ${seatsTarget.name}` : 'Add Seats'}
        onClose={() => setSeatsTarget(null)}
      >
        <form onSubmit={handleAddSeats} className="space-y-4">
          {seatsError && <AlertBanner variant="error" message={seatsError} />}

          <div className="flex flex-col gap-1">
            <label
              htmlFor="add-seats-input"
              className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
            >
              Additional Seats <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
            </label>
            <input
              id="add-seats-input"
              name="seats"
              type="number"
              min={1}
              value={additionalSeats}
              onChange={(e) => setAdditionalSeats(e.target.value)}
              autoFocus
              required
              className="min-h-11 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 text-base text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSeatsTarget(null)}
              className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAddingSeats}
              className="min-h-10 rounded bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary hover:opacity-90 disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
            >
              {isAddingSeats ? 'Saving...' : 'Save Seats'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deleteTarget)}
        title="Delete Event?"
        onClose={() => setDeleteTarget(null)}
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                {deleteTarget.name}
              </span>{' '}
              (<span className="font-mono">{deleteTarget.eventCode}</span>)?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteTarget(null)}
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
              >
                Keep Event
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="min-h-10 rounded bg-light-error px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
