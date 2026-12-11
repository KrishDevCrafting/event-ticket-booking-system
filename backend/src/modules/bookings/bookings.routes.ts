import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { cancelBookingController, getMyBookingsController } from './bookings.controller';

export const bookingsRouter = Router();

bookingsRouter.get('/me', authenticate, getMyBookingsController);
bookingsRouter.post('/:id/cancel', authenticate, cancelBookingController);

