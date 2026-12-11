import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { createAuthUser } from './helpers/auth';
import { resetDatabase } from './helpers/db';

const futureDate = (daysAhead: number): string =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

describe('GET /api/bookings/me and POST /api/bookings/:id/cancel', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  async function createTestEvent(adminToken: string, overrides?: Record<string, unknown>) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `EVT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        name: 'Jazz Night Live',
        venue: 'Blue Note Club',
        category: 'Music',
        eventDate: futureDate(5),
        totalSeats: 20,
        ticketPrice: 750,
        ...overrides,
      });
    return res.body.event;
  }

  describe('GET /api/bookings/me', () => {
    it('returns only the authenticated user bookings with event details and price snapshot', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const userA = await createAuthUser({ role: 'USER' });
      const userB = await createAuthUser({ role: 'USER' });

      const event = await createTestEvent(admin.token, { ticketPrice: 750 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ seats: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ seats: 3 });

      // Update event price after userA booked to verify snapshot stays intact in /me.
      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ticketPrice: 1200 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userA.token}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0]).toEqual(
        expect.objectContaining({
          userId: userA.id,
          eventId: event.id,
          seatsBooked: 2,
          ticketPrice: 750,
          totalAmount: 1500,
          status: 'CONFIRMED',
          event: expect.objectContaining({
            id: event.id,
            eventCode: event.eventCode,
            name: 'Jazz Night Live',
            venue: 'Blue Note Club',
          }),
        }),
      );
    });

    it('returns 401 when unauthenticated', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels an owned upcoming booking, returns seats, and preserves snapshot', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 20, ticketPrice: 750 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 4 });
      const bookingId = bookRes.body.booking.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user.token}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking).toEqual(
        expect.objectContaining({
          id: bookingId,
          status: 'CANCELLED',
          ticketPrice: 750,
          totalAmount: 3000,
          cancelledAt: expect.any(String),
        }),
      );

      const eventAfter = await request(app).get(`/api/events/${event.id}`);
      expect(eventAfter.body.event.availableSeats).toBe(20);
    });

    it('rejects cancellation by non-owner (403) including non-owning admin', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const owner = await createAuthUser({ role: 'USER' });
      const otherUser = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ seats: 2 });
      const bookingId = bookRes.body.booking.id;

      const otherRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUser.token}`);
      expect(otherRes.status).toBe(403);

      const adminRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${admin.token}`);
      expect(adminRes.status).toBe(403);
    });

    it('prevents cancelling the same booking twice (sequential & concurrent) without duplicating returned seats', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 3 });
      const bookingId = bookRes.body.booking.id;

      const [first, second] = await Promise.all([
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${user.token}`),
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${user.token}`),
      ]);

      expect([first.status, second.status].sort()).toEqual([200, 409]);

      const third = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user.token}`);
      expect(third.status).toBe(409);

      const eventAfter = await request(app).get(`/api/events/${event.id}`);
      expect(eventAfter.body.event.availableSeats).toBe(10);
    });

    it('rejects cancellation after the event has already started (400)', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 2 });

      // Fast-forward event into the past after booking was placed.
      await prisma.event.update({
        where: { id: event.id },
        data: { eventDate: new Date(Date.now() - 60 * 1000) },
      });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${user.token}`);

      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.error).toMatch(/already started/i);
    });

    it('returns 401 when unauthenticated and 404 for unknown booking id', async () => {
      const user = await createAuthUser({ role: 'USER' });

      const unauthRes = await request(app).post('/api/bookings/some-id/cancel');
      expect(unauthRes.status).toBe(401);

      const missingRes = await request(app)
        .post('/api/bookings/nonexistent-id/cancel')
        .set('Authorization', `Bearer ${user.token}`);
      expect(missingRes.status).toBe(404);
    });
  });
});
