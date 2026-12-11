import type { BookingItem, EventItem, EventSearchFilters } from '../types/api';
import { apiRequest } from './client';

export function fetchEvents(): Promise<{ events: EventItem[] }> {
  return apiRequest<{ events: EventItem[] }>('/events');
}

export function searchEvents(filters: EventSearchFilters): Promise<{ events: EventItem[] }> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed) {
      params.set(key, trimmed);
    }
  }
  const query = params.toString();
  return apiRequest<{ events: EventItem[] }>(query ? `/events/search?${query}` : '/events/search');
}

export function bookEventSeats(eventId: string, seats: number): Promise<{ booking: BookingItem }> {
  return apiRequest<{ booking: BookingItem }>(`/events/${eventId}/book`, {
    method: 'POST',
    auth: true,
    body: { seats },
  });
}
