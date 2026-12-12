import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookings';
import { AlertBanner } from '../components/AlertBanner';
import { ModalDialog } from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';
import type { BookingWithEvent } from '../types/api';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format';

export function MyBookingsPage() {
  const { user, isHydrating } = useAuth();
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingWithEvent | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    document.title = 'My Bookings | StagePass';
    if (!user) return;

    setIsLoading(true);
    setError(null);
    fetchMyBookings()
      .then((res) => setBookings(res.bookings))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load bookings'))
      .finally(() => setIsLoading(false));
  }, [user]);

  if (!isHydrating && !user) {
    return <Navigate to="/login" state={{ from: '/bookings' }} replace />;
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setError(null);
    setIsCancelling(true);
    try {
      const res = await cancelBooking(cancelTarget.id);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id
            ? {
                ...item,
                status: res.booking.status,
                cancelledAt: res.booking.cancelledAt,
              }
            : item,
        ),
      );
      setCancelTarget(null);
      setSuccessMessage(`Booking cancelled for ${cancelTarget.event.name}. Seats returned.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Track your reserved tickets, price-locked receipts, and upcoming cancellations.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-10 items-center rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
        >
          Browse Events
        </Link>
      </div>

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <p className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            No bookings yet
          </p>
          <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Explore upcoming events and reserve your first seat!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const past = isPastEvent(booking.event.eventDate);
            const canCancel = booking.status === 'CONFIRMED' && !past;
            const titleId = `booking-title-${booking.id}`;

            return (
              <article
                key={booking.id}
                aria-labelledby={titleId}
                className="flex flex-col justify-between gap-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 dark:border-dark-outline-variant dark:bg-dark-surface-container-low sm:flex-row sm:items-center"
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
                      onClick={() => setCancelTarget(booking)}
                      className="min-h-10 rounded border border-light-error/40 bg-light-error-container/60 px-4 py-2 text-sm font-semibold text-light-on-error-container transition-colors hover:bg-light-error-container dark:border-dark-error/40 dark:bg-dark-error-container/60 dark:text-dark-on-error-container"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(cancelTarget)}
        title="Cancel this booking?"
        onClose={() => setCancelTarget(null)}
      >
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Are you sure you want to cancel your{' '}
              <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                {cancelTarget.seatsBooked} seat(s)
              </span>{' '}
              for{' '}
              <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                {cancelTarget.event.name}
              </span>
              ? The seats will be returned to public availability immediately.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setCancelTarget(null)}
                className="min-h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="min-h-10 rounded bg-light-error px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
