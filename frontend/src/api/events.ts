import type {
  BookingItem,
  EventFormPayload,
  EventItem,
  EventSearchFilters,
} from '../types/api';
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

export function bookEventSeats(eventId: string, tickets: number): Promise<{ booking: BookingItem }> {
  return apiRequest<{ booking: BookingItem }>(`/events/${eventId}/book`, {
    method: 'POST',
    auth: true,
    body: { tickets },
  });
}

export function createEvent(payload: EventFormPayload): Promise<{ event: EventItem }> {
  return apiRequest<{ event: EventItem }>('/events', {
    method: 'POST',
    auth: true,
    body: payload,
  });
}

export function updateEvent(
  eventId: string,
  payload: Partial<EventFormPayload>,
): Promise<{ event: EventItem }> {
  return apiRequest<{ event: EventItem }>(`/events/${eventId}`, {
    method: 'PUT',
    auth: true,
    body: payload,
  });
}

export function deleteEvent(eventId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/events/${eventId}`, {
    method: 'DELETE',
    auth: true,
  });
}

export function addEventSeats(eventId: string, seats: number): Promise<{ event: EventItem }> {
  return apiRequest<{ event: EventItem }>(`/events/${eventId}/add-seats`, {
    method: 'POST',
    auth: true,
    body: { seats },
  });
}
