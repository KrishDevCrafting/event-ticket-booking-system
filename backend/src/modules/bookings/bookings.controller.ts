import type { Request, Response } from 'express';
import { getAuthenticatedUser } from '../../middleware/auth';
import { seatCountSchema } from './bookings.schema';
import { addEventSeats, bookEventSeats } from './bookings.service';

/** Handles POST /api/events/:id/book requests. */
export async function bookEventController(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthenticatedUser(req);
  const { seats } = seatCountSchema.parse(req.body);
  const booking = await bookEventSeats(userId, String(req.params.id), seats);
  res.status(201).json({ booking });
}

/** Handles POST /api/events/:id/add-seats requests (Admin only). */
export async function addSeatsController(req: Request, res: Response): Promise<void> {
  const { seats } = seatCountSchema.parse(req.body);
  const event = await addEventSeats(String(req.params.id), seats);
  res.status(200).json({ event });
}

