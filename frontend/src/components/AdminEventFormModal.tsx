import { useEffect, useState, type FormEvent } from 'react';
import type { EventFormPayload, EventItem } from '../types/api';
import { AlertBanner } from './AlertBanner';
import { ModalDialog } from './ModalDialog';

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

interface AdminEventFormModalProps {
  open: boolean;
  editingEvent: EventItem | null;
  onClose: () => void;
  onSave: (payload: EventFormPayload, existingId?: string) => Promise<void>;
}

const inputClasses =
  'min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:focus:border-dark-primary';

export function AdminEventFormModal({
  open,
  editingEvent,
  onClose,
  onSave,
}: AdminEventFormModalProps) {
  const [draft, setDraft] = useState<EventDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setError(null);
    if (editingEvent) {
      setDraft({
        eventCode: editingEvent.eventCode,
        name: editingEvent.name,
        description: editingEvent.description ?? '',
        venue: editingEvent.venue,
        category: editingEvent.category,
        eventDate: toDatetimeLocalValue(editingEvent.eventDate),
        totalSeats: String(editingEvent.totalSeats),
        ticketPrice: String(editingEvent.ticketPrice),
      });
    } else {
      setDraft(EMPTY_DRAFT);
    }
  }, [editingEvent, open]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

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
      await onSave(payload, editingEvent?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      title={editingEvent ? `Edit Event — ${editingEvent.name}` : 'Create New Event'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AlertBanner variant="error" message={error} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-event-code"
              className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Event Code <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
            </label>
            <input
              id="admin-event-code"
              name="eventCode"
              type="text"
              value={draft.eventCode}
              onChange={(e) => setDraft({ ...draft, eventCode: e.target.value })}
              autoFocus
              required
              className={inputClasses}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-event-category"
              className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Category <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
            </label>
            <input
              id="admin-event-category"
              name="category"
              type="text"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              required
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="admin-event-name"
            className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Event Name <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="admin-event-name"
            name="name"
            type="text"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            required
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="admin-event-venue"
            className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Venue <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="admin-event-venue"
            name="venue"
            type="text"
            value={draft.venue}
            onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
            required
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="admin-event-date"
            className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Event Date & Time <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
          </label>
          <input
            id="admin-event-date"
            name="eventDate"
            type="datetime-local"
            value={draft.eventDate}
            onChange={(e) => setDraft({ ...draft, eventDate: e.target.value })}
            required
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-event-seats"
              className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Total Seats <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
            </label>
            <input
              id="admin-event-seats"
              name="totalSeats"
              type="number"
              min={1}
              value={draft.totalSeats}
              onChange={(e) => setDraft({ ...draft, totalSeats: e.target.value })}
              required
              className={inputClasses}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-event-price"
              className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Ticket Price (₹) <span aria-hidden="true" className="text-light-error dark:text-dark-error">*</span>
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
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="admin-event-desc"
            className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Description
          </label>
          <textarea
            id="admin-event-desc"
            name="description"
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:focus:border-dark-primary"
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="min-h-10 rounded bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary hover:opacity-90 disabled:opacity-60 dark:bg-dark-primary dark:text-dark-on-primary"
          >
            {isSaving ? 'Saving...' : 'Save Event'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
