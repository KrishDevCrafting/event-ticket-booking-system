import type { Event } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { isUniqueConstraintError } from '../../utils/prismaErrors';
import type { CreateEventInput, UpdateEventInput } from './events.schema';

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

/** Creates a new event with availableSeats initialized to totalSeats. */
export async function createEvent(input: CreateEventInput): Promise<EventDto> {
  try {
    const created = await prisma.event.create({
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
    });
    return toEventDto(created);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError('An event with this eventCode already exists', 409);
    }
    throw error;
  }
}

/** Lists all events ordered chronologically by eventDate. */
export async function listEvents(): Promise<EventDto[]> {
  const events = await prisma.event.findMany({
    orderBy: { eventDate: 'asc' },
  });
  return events.map(toEventDto);
}

/** Fetches a single event by ID or throws 404 if not found. */
export async function getEventById(id: string): Promise<EventDto> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return toEventDto(event);
}

/** Updates an event while preserving booked seat invariants and eventCode uniqueness. */
export async function updateEvent(id: string, input: UpdateEventInput): Promise<EventDto> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Event not found', 404);
  }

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

  try {
    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...input,
        availableSeats: nextAvailableSeats,
      },
    });
    return toEventDto(updated);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError('An event with this eventCode already exists', 409);
    }
    throw error;
  }
}

/** Deletes an event by ID or throws 404 if it does not exist. */
export async function deleteEvent(id: string): Promise<void> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  await prisma.event.delete({ where: { id } });
}
