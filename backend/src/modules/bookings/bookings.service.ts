import type { Booking, BookingStatus } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { type EventDto, findEventOrThrow, toEventDto } from '../events/events.service';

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

/** Booking DTO enriched with its associated event details. */
export interface BookingWithEventDto extends BookingDto {
  event: EventDto;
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
    const event = await findEventOrThrow(eventId, tx);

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
    await findEventOrThrow(eventId, tx);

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

/** Lists all bookings belonging to the authenticated user, newest first. */
export async function getMyBookings(userId: string): Promise<BookingWithEventDto[]> {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });

  return bookings.map((booking) => ({
    ...toBookingDto(booking),
    event: toEventDto(booking.event),
  }));
}

/** Cancels an owned upcoming booking once and returns its seats to the event. */
export async function cancelBooking(userId: string, bookingId: string): Promise<BookingDto> {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.userId !== userId) {
      throw new AppError('Forbidden: you can only cancel your own bookings', 403);
    }

    if (booking.status === 'CANCELLED') {
      throw new AppError('Booking is already cancelled', 409);
    }

    if (booking.event.eventDate <= new Date()) {
      throw new AppError('Cannot cancel booking after the event has already started', 400);
    }

    const cancelledAt = new Date();
    const updated = await tx.booking.updateMany({
      where: { id: bookingId, status: 'CONFIRMED' },
      data: { status: 'CANCELLED', cancelledAt },
    });

    if (updated.count === 0) {
      throw new AppError('Booking is already cancelled', 409);
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: { availableSeats: { increment: booking.seatsBooked } },
    });

    const refreshed = await tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
    });
    return toBookingDto(refreshed);
  });
}

