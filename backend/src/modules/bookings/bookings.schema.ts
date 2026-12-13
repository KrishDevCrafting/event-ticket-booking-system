import { z } from 'zod';

const positiveWholeNumber = (label: string) =>
  z
    .number()
    .int(`${label} must be a whole number`)
    .positive(`${label} must be at least 1`);

export const seatCountSchema = z.object({
  seats: positiveWholeNumber('seats'),
});

/** Validates ticket counts sent via `{ tickets }` (kata spec) or `{ seats }`. */
export const bookTicketsSchema = z
  .object({
    tickets: positiveWholeNumber('tickets').optional(),
    seats: positiveWholeNumber('seats').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tickets === undefined && data.seats === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tickets'],
        message: 'tickets (or seats) count is required',
      });
      return;
    }

    if (data.tickets !== undefined && data.seats !== undefined && data.tickets !== data.seats) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tickets'],
        message: 'tickets and seats cannot specify different counts',
      });
    }
  })
  .transform((data) => ({
    seats: (data.tickets ?? data.seats) as number,
  }));

export type SeatCountInput = z.infer<typeof seatCountSchema>;
export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
