import type { Request, Response } from 'express';
import {
  createEventSchema,
  listEventsQuerySchema,
  searchEventsSchema,
  updateEventSchema,
} from './events.schema';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  searchEvents,
  updateEvent,
} from './events.service';

/** Handles POST /api/events requests (Admin only). */
export async function createEventController(req: Request, res: Response): Promise<void> {
  const input = createEventSchema.parse(req.body);
  const event = await createEvent(input);
  res.status(201).json({ event });
}

/** Handles GET /api/events requests. */
export async function listEventsController(req: Request, res: Response): Promise<void> {
  const { upcoming } = listEventsQuerySchema.parse(req.query);
  const events = await listEvents({ upcoming });
  res.status(200).json({ events });
}

/** Handles GET /api/events/search requests. */
export async function searchEventsController(req: Request, res: Response): Promise<void> {
  const query = searchEventsSchema.parse(req.query);
  const events = await searchEvents(query);
  res.status(200).json({ events });
}

/** Handles GET /api/events/:id requests. */
export async function getEventController(req: Request, res: Response): Promise<void> {
  const event = await getEventById(String(req.params.id));
  res.status(200).json({ event });
}

/** Handles PUT /api/events/:id requests (Admin only). */
export async function updateEventController(req: Request, res: Response): Promise<void> {
  const input = updateEventSchema.parse(req.body);
  const event = await updateEvent(String(req.params.id), input);
  res.status(200).json({ event });
}

/** Handles DELETE /api/events/:id requests (Admin only). */
export async function deleteEventController(req: Request, res: Response): Promise<void> {
  await deleteEvent(String(req.params.id));
  res.status(200).json({ message: 'Event deleted successfully' });
}
