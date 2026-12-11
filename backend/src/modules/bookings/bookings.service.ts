import type { Booking, BookingStatus } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { type EventDto, toEventDto } from '../events/events.service';

/** Public booking DTO with monetary fields serialized as numbers. */
export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  seatsBooked: number;
  ticketPrice: number;
  totalAmount: number;
  status: BookingStatus;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Converts a Prisma Booking record into a JSON-friendly DTO. */
export function toBookingDto(booking: Booking): BookingDto {
  return {
    id: booking.id,
    userId: booking.userId,
    eventId: booking.eventId,
    seatsBooked: booking.seatsBooked,
    ticketPrice: Number(booking.ticketPrice),
    totalAmount: Number(booking.totalAmount),
    status: booking.status,
    cancelledAt: booking.cancelledAt,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

/** Atomically reserves seats for an upcoming event and records a ticketPrice snapshot. */
export async function bookEventSeats(
  userId: string,
  eventId: string,
  seats: number,
): Promise<BookingDto> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    const now = new Date();
    if (event.eventDate <= now) {
      throw new AppError('Cannot book tickets for an event that has already started', 400);
    }

    // Conditional update relies on PostgreSQL row locking so concurrent requests cannot oversell.
    const decremented = await tx.event.updateMany({
      where: {
        id: eventId,
        availableSeats: { gte: seats },
        eventDate: { gt: now },
      },
      data: {
        availableSeats: { decrement: seats },
      },
    });

    if (decremented.count === 0) {
      throw new AppError('Not enough seats available for this event', 409);
    }

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        seatsBooked: seats,
        ticketPrice: event.ticketPrice,
        totalAmount: event.ticketPrice.mul(seats),
        status: 'CONFIRMED',
      },
    });

    return toBookingDto(booking);
  });
}

/** Atomically adds seat capacity to both totalSeats and availableSeats for an event. */
export async function addEventSeats(eventId: string, seats: number): Promise<EventDto> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.event.findUnique({ where: { id: eventId } });
    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    const updated = await tx.event.update({
      where: { id: eventId },
      data: {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats },
      },
    });

    return toEventDto(updated);
  });
}

