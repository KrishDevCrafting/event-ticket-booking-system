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

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseQueryDate(raw: string, bound: 'start' | 'end'): Date {
  const trimmed = raw.trim();
  if (DATE_ONLY_REGEX.test(trimmed)) {
    return new Date(`${trimmed}T${bound === 'start' ? '00:00:00.000Z' : '23:59:59.999Z'}`);
  }
  return new Date(trimmed);
}

const optionalQueryString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalPriceParam = z
  .string()
  .trim()
  .optional()
  .transform((val, ctx) => {
    if (!val) return undefined;
    const parsed = Number(val);
    if (Number.isNaN(parsed) || parsed < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Price must be a non-negative number' });
      return z.NEVER;
    }
    return parsed;
  });

const optionalDateParam = (bound: 'start' | 'end') =>
  z
    .string()
    .trim()
    .optional()
    .transform((val, ctx) => {
      if (!val) return undefined;
      if (Number.isNaN(Date.parse(val))) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid date filter' });
        return z.NEVER;
      }
      return parseQueryDate(val, bound);
    });

export const searchEventsSchema = z
  .object({
    name: optionalQueryString,
    venue: optionalQueryString,
    category: optionalQueryString,
    startDate: optionalDateParam('start'),
    endDate: optionalDateParam('end'),
    minPrice: optionalPriceParam,
    maxPrice: optionalPriceParam,
  })
  .superRefine((data, ctx) => {
    if (data.minPrice !== undefined && data.maxPrice !== undefined && data.minPrice > data.maxPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minPrice'],
        message: 'minPrice cannot exceed maxPrice',
      });
    }
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startDate'],
        message: 'startDate cannot be after endDate',
      });
    }
  });

export type SearchEventsQuery = z.infer<typeof searchEventsSchema>;

export const listEventsQuerySchema = z.object({
  upcoming: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
});

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
