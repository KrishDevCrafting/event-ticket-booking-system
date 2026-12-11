import { z } from 'zod';

const eventDateSchema = z
  .string()
  .trim()
  .min(1, 'Event date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid eventDate')
  .transform((val) => new Date(val));

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'eventCode is required').max(50),
  name: z.string().trim().min(1, 'Event name is required').max(150),
  description: z.string().trim().max(1000).optional(),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.string().trim().min(1, 'Category is required').max(80),
  eventDate: eventDateSchema,
  totalSeats: z.number().int('totalSeats must be an integer').positive('totalSeats must be greater than 0'),
  ticketPrice: z.number().min(0, 'ticketPrice cannot be negative'),
});

export const updateEventSchema = createEventSchema.partial();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
