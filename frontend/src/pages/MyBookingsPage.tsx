import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookings';
import { AlertBanner } from '../components/AlertBanner';
import { BookingCard } from '../components/BookingCard';
import { ModalDialog } from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';
import type { BookingWithEvent } from '../types/api';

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
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancelClick={setCancelTarget}
            />
          ))}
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
