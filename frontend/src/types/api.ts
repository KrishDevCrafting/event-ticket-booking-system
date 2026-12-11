export type UserRole = 'USER' | 'ADMIN';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  description: string | null;
  venue: string;
  category: string;
  eventDate: string;
  totalSeats: number;
  availableSeats: number;
  ticketPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  seatsBooked: number;
  ticketPrice: number;
  totalAmount: number;
  status: BookingStatus;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithEvent extends BookingItem {
  event: EventItem;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export interface EventFormPayload {
  eventCode: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  eventDate: string;
  totalSeats: number;
  ticketPrice: number;
}

