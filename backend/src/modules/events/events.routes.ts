import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import {
  createEventController,
  deleteEventController,
  getEventController,
  listEventsController,
  updateEventController,
} from './events.controller';

export const eventsRouter = Router();

eventsRouter.get('/', listEventsController);
eventsRouter.get('/:id', getEventController);
eventsRouter.post('/', authenticate, requireAdmin, createEventController);
eventsRouter.put('/:id', authenticate, requireAdmin, updateEventController);
eventsRouter.delete('/:id', authenticate, requireAdmin, deleteEventController);
