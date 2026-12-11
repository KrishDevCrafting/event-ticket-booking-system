import { z } from 'zod';

export const seatCountSchema = z.object({
  seats: z
    .number()
    .int('seats must be a whole number')
    .positive('seats must be at least 1'),
});

export type SeatCountInput = z.infer<typeof seatCountSchema>;

