import type { Event, Prisma } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { isUniqueConstraintError } from '../../utils/prismaErrors';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.schema';

/** Public event DTO with ticketPrice serialized as a plain number. */
export interface EventDto {
  id: string;
  eventCode: string;
  name: string;
  description: string | null;
  venue: string;
  category: string;
  eventDate: Date;
  totalSeats: number;
  availableSeats: number;
  ticketPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

/** Converts a Prisma Event record into a JSON-friendly DTO. */
export function toEventDto(event: Event): EventDto {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    description: event.description,
    venue: event.venue,
    category: event.category,
    eventDate: event.eventDate,
    totalSeats: event.totalSeats,
    availableSeats: event.availableSeats,
    ticketPrice: Number(event.ticketPrice),
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

/** Fetches an Event by ID using the provided Prisma client/transaction or throws 404. */
export async function findEventOrThrow(
  id: string,
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
): Promise<Event> {
  const event = await db.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
}

async function withUniqueEventCode<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError('An event with this eventCode already exists', 409);
    }
    throw error;
  }
}

/** Creates a new event with availableSeats initialized to totalSeats. */
export async function createEvent(input: CreateEventInput): Promise<EventDto> {
  const created = await withUniqueEventCode(() =>
    prisma.event.create({
      data: {
        eventCode: input.eventCode,
        name: input.name,
        description: input.description ?? null,
        venue: input.venue,
        category: input.category,
        eventDate: input.eventDate,
        totalSeats: input.totalSeats,
        availableSeats: input.totalSeats,
        ticketPrice: input.ticketPrice,
      },
    }),
  );
  return toEventDto(created);
}

const TEXT_SEARCH_FIELDS = ['name', 'venue', 'category'] as const;

function buildEventSearchWhere(query: SearchEventsQuery): Prisma.EventWhereInput {
  const where: Prisma.EventWhereInput = {};

  for (const field of TEXT_SEARCH_FIELDS) {
    const value = query[field];
    if (value) {
      where[field] = { contains: value, mode: 'insensitive' };
    }
  }

  if (query.startDate || query.endDate) {
    where.eventDate = {
      ...(query.startDate ? { gte: query.startDate } : {}),
      ...(query.endDate ? { lte: query.endDate } : {}),
    };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.ticketPrice = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  return where;
}

/** Searches events using optional text, category, date range, and price range filters. */
export async function searchEvents(query: SearchEventsQuery): Promise<EventDto[]> {
  const events = await prisma.event.findMany({
    where: buildEventSearchWhere(query),
    orderBy: { eventDate: 'asc' },
  });
  return events.map(toEventDto);
}

/** Lists events ordered chronologically, optionally restricted to upcoming dates. */
export async function listEvents(options: { upcoming?: boolean } = {}): Promise<EventDto[]> {
  if (options.upcoming) {
    return searchEvents({ startDate: new Date() });
  }
  return searchEvents({});
}

/** Fetches a single event by ID or throws 404 if not found. */
export async function getEventById(id: string): Promise<EventDto> {
  const event = await findEventOrThrow(id);
  return toEventDto(event);
}

/** Updates an event while preserving booked seat invariants and eventCode uniqueness. */
export async function updateEvent(id: string, input: UpdateEventInput): Promise<EventDto> {
  const existing = await findEventOrThrow(id);

  let nextAvailableSeats = existing.availableSeats;
  if (input.totalSeats !== undefined) {
    const bookedSeats = existing.totalSeats - existing.availableSeats;
    if (input.totalSeats < bookedSeats) {
      throw new AppError(
        `Cannot reduce totalSeats below already booked seats (${bookedSeats})`,
        400,
      );
    }
    nextAvailableSeats = input.totalSeats - bookedSeats;
  }

  const updated = await withUniqueEventCode(() =>
    prisma.event.update({
      where: { id },
      data: {
        ...input,
        availableSeats: nextAvailableSeats,
      },
    }),
  );
  return toEventDto(updated);
}

/** Deletes an event by ID or throws 404 if it does not exist. */
export async function deleteEvent(id: string): Promise<void> {
  await findEventOrThrow(id);
  await prisma.event.delete({ where: { id } });
}
