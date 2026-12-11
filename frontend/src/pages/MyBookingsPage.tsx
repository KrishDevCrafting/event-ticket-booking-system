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
    document.title = 'My Bookings | EventPass';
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
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your reserved tickets, price-locked receipts, and upcoming cancellations.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Browse Events
        </Link>
      </div>

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {error && <AlertBanner variant="error" message={error} />}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">No bookings yet</p>
          <p className="mt-1 text-sm text-slate-600">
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
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {booking.event.eventCode}
                    </span>
                    {past && (
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        Event Passed
                      </span>
                    )}
                  </div>

                  <h2 id={titleId} className="text-xl font-bold text-slate-900">
                    {booking.event.name}
                  </h2>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                      {formatEventDate(booking.event.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                      {booking.event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Ticket className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                      {booking.seatsBooked} seat(s) · {formatCurrency(booking.ticketPrice)} each
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 border-t border-slate-100 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-slate-500">Total Paid (Locked Price)</p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {formatCurrency(booking.totalAmount)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="min-h-11 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 transition hover:bg-rose-100"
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
            <p className="text-sm text-slate-700">
              Are you sure you want to cancel your{' '}
              <span className="font-semibold">{cancelTarget.seatsBooked} seat(s)</span> for{' '}
              <span className="font-semibold">{cancelTarget.event.name}</span>? The seats will be
              returned to public availability immediately.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setCancelTarget(null)}
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="min-h-11 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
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
