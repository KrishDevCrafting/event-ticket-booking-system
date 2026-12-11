import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import {
  createEventController,
  deleteEventController,
  getEventController,
  listEventsController,
  searchEventsController,
  updateEventController,
} from './events.controller';

export const eventsRouter = Router();

eventsRouter.get('/', listEventsController);
// Register /search before /:id so Express does not treat "search" as an event ID.
eventsRouter.get('/search', searchEventsController);
eventsRouter.get('/:id', getEventController);
eventsRouter.post('/', authenticate, requireAdmin, createEventController);
eventsRouter.put('/:id', authenticate, requireAdmin, updateEventController);
eventsRouter.delete('/:id', authenticate, requireAdmin, deleteEventController);
