import type { Request, Response } from 'express';
import { getAuthenticatedUser } from '../../middleware/auth';
import { bookTicketsSchema, seatCountSchema } from './bookings.schema';
import {
  addEventSeats,
  bookEventSeats,
  cancelBooking,
  getMyBookings,
} from './bookings.service';

/** Handles POST /api/events/:id/book requests. */
export async function bookEventController(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthenticatedUser(req);
  const { seats } = bookTicketsSchema.parse(req.body);
  const booking = await bookEventSeats(userId, String(req.params.id), seats);
  res.status(201).json({ booking });
}

/** Handles POST /api/events/:id/add-seats requests (Admin only). */
export async function addSeatsController(req: Request, res: Response): Promise<void> {
  const { seats } = seatCountSchema.parse(req.body);
  const event = await addEventSeats(String(req.params.id), seats);
  res.status(200).json({ event });
}

/** Handles GET /api/bookings/me requests. */
export async function getMyBookingsController(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthenticatedUser(req);
  const bookings = await getMyBookings(userId);
  res.status(200).json({ bookings });
}

/** Handles POST /api/bookings/:id/cancel requests. */
export async function cancelBookingController(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthenticatedUser(req);
  const booking = await cancelBooking(userId, String(req.params.id));
  res.status(200).json({ booking });
}
