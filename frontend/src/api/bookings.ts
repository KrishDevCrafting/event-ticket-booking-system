import type { BookingItem, BookingWithEvent } from '../types/api';
import { apiRequest } from './client';

export function fetchMyBookings(): Promise<{ bookings: BookingWithEvent[] }> {
  return apiRequest<{ bookings: BookingWithEvent[] }>('/bookings/me', { auth: true });
}

export function cancelBooking(bookingId: string): Promise<{ booking: BookingItem }> {
  return apiRequest<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    auth: true,
  });
}
