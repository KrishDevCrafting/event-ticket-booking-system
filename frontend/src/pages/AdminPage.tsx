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
import { AlertBanner } from '../components/AlertBanner';
import { ModalDialog } from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';
import type { EventFormPayload, EventItem } from '../types/api';
import { formatCurrency, formatEventDate } from '../utils/format';

interface EventDraft {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  eventDate: string;
  totalSeats: string;
  ticketPrice: string;
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const EMPTY_DRAFT: EventDraft = {
  eventCode: '',
  name: '',
  description: '',
  venue: '',
  category: '',
  eventDate: '',
  totalSeats: '100',
  ticketPrice: '500',
};

export function AdminPage() {
  const { user, isHydrating } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [draft, setDraft] = useState<EventDraft>(EMPTY_DRAFT);
  const [isSavingEvent, setIsSavingEvent] = useState(false);

  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [additionalSeats, setAdditionalSeats] = useState('10');
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Admin Panel | EventPass';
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
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Admin Access Required</h1>
        <p className="mt-1 text-sm text-slate-700">
          Please sign in with an Admin account to create events or manage seat inventory.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  function openCreateModal() {
    setEditingEvent(null);
    setDraft(EMPTY_DRAFT);
    setError(null);
    setFormOpen(true);
  }

  function openEditModal(event: EventItem) {
    setEditingEvent(event);
    setDraft({
      eventCode: event.eventCode,
      name: event.name,
      description: event.description ?? '',
      venue: event.venue,
      category: event.category,
      eventDate: toDatetimeLocalValue(event.eventDate),
      totalSeats: String(event.totalSeats),
      ticketPrice: String(event.ticketPrice),
    });
    setError(null);
    setFormOpen(true);
  }

  async function handleSaveEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSavingEvent(true);

    const payload: EventFormPayload = {
      eventCode: draft.eventCode.trim(),
      name: draft.name.trim(),
      description: draft.description.trim() || undefined,
      venue: draft.venue.trim(),
      category: draft.category.trim(),
      eventDate: new Date(draft.eventDate).toISOString(),
      totalSeats: Number.parseInt(draft.totalSeats, 10),
      ticketPrice: Number.parseFloat(draft.ticketPrice),
    };

    try {
      if (editingEvent) {
        const res = await updateEvent(editingEvent.id, payload);
        setEvents((prev) => prev.map((ev) => (ev.id === editingEvent.id ? res.event : ev)));
        setSuccessMessage(`Updated event "${res.event.name}".`);
      } else {
        const res = await createEvent(payload);
        setEvents((prev) => [...prev, res.event]);
        setSuccessMessage(`Created event "${res.event.name}".`);
      }
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event');
    } finally {
      setIsSavingEvent(false);
    }
  }

  async function handleAddSeats(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!seatsTarget) return;
    setError(null);
    setIsAddingSeats(true);
    try {
      const seats = Number.parseInt(additionalSeats, 10);
      const res = await addEventSeats(seatsTarget.id, seats);
      setEvents((prev) => prev.map((ev) => (ev.id === seatsTarget.id ? res.event : ev)));
      setSuccessMessage(`Added ${seats} seat(s) to "${seatsTarget.name}".`);
      setSeatsTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add seats');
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
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Admin Event Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create events, update pricing or venues, expand seat capacity, and remove listings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Event</span>
        </button>
      </div>

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">No events configured yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const titleId = `admin-event-${event.id}`;
            return (
              <article
                key={event.id}
                aria-labelledby={titleId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {event.eventCode}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {event.category}
                    </span>
                  </div>
                  <h2 id={titleId} className="mt-1 text-lg font-bold text-slate-900">
                    {event.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatEventDate(event.eventDate)} · {event.venue}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {event.availableSeats} / {event.totalSeats} seats left ·{' '}
                    {formatCurrency(event.ticketPrice)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSeatsTarget(event);
                      setAdditionalSeats('10');
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Add Seats</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(event)}
                    className="min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(event)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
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

      <ModalDialog
        open={formOpen}
        title={editingEvent ? `Edit Event — ${editingEvent.name}` : 'Create New Event'}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-event-code" className="text-xs font-semibold text-slate-700">
                Event Code <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id="admin-event-code"
                name="eventCode"
                type="text"
                value={draft.eventCode}
                onChange={(e) => setDraft({ ...draft, eventCode: e.target.value })}
                autoFocus
                required
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="admin-event-category" className="text-xs font-semibold text-slate-700">
                Category <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id="admin-event-category"
                name="category"
                type="text"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                required
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-event-name" className="text-xs font-semibold text-slate-700">
              Event Name <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id="admin-event-name"
              name="name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              required
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-event-venue" className="text-xs font-semibold text-slate-700">
              Venue <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id="admin-event-venue"
              name="venue"
              type="text"
              value={draft.venue}
              onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
              required
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-event-date" className="text-xs font-semibold text-slate-700">
              Event Date & Time <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id="admin-event-date"
              name="eventDate"
              type="datetime-local"
              value={draft.eventDate}
              onChange={(e) => setDraft({ ...draft, eventDate: e.target.value })}
              required
              className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-event-seats" className="text-xs font-semibold text-slate-700">
                Total Seats <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id="admin-event-seats"
                name="totalSeats"
                type="number"
                min={1}
                value={draft.totalSeats}
                onChange={(e) => setDraft({ ...draft, totalSeats: e.target.value })}
                required
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="admin-event-price" className="text-xs font-semibold text-slate-700">
                Ticket Price (₹) <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id="admin-event-price"
                name="ticketPrice"
                type="number"
                min={0}
                step="0.01"
                value={draft.ticketPrice}
                onChange={(e) => setDraft({ ...draft, ticketPrice: e.target.value })}
                required
                className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-event-desc" className="text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="admin-event-desc"
              name="description"
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingEvent}
              className="min-h-11 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSavingEvent ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(seatsTarget)}
        title={seatsTarget ? `Add Seats — ${seatsTarget.name}` : 'Add Seats'}
        onClose={() => setSeatsTarget(null)}
      >
        <form onSubmit={handleAddSeats} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="add-seats-input" className="text-sm font-semibold text-slate-800">
              Additional Seats <span aria-hidden="true" className="text-rose-600">*</span>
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
              className="min-h-12 rounded-xl border border-slate-300 px-3.5 text-base"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSeatsTarget(null)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAddingSeats}
              className="min-h-11 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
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
            <p className="text-sm text-slate-700">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold">{deleteTarget.name}</span> ({deleteTarget.eventCode})?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteTarget(null)}
                className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Keep Event
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="min-h-11 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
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
