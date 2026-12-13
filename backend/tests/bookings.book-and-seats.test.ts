import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { createAuthUser } from './helpers/auth';
import { resetDatabase } from './helpers/db';

const futureDate = (daysAhead: number): string =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo: number): string =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('POST /api/events/:id/book and POST /api/events/:id/add-seats', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  async function createTestEvent(adminToken: string, overrides?: Record<string, unknown>) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `EVT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        name: 'Tech Conference 2026',
        venue: 'Mumbai Expo Center',
        category: 'Technology',
        eventDate: futureDate(7),
        totalSeats: 10,
        ticketPrice: 500,
        ...overrides,
      });
    return res.body.event;
  }

  describe('POST /api/events/:id/book', () => {
    it('books seats atomically, decrements availableSeats, and stores ticketPrice snapshot', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10, ticketPrice: 500 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 3 });

      expect(bookRes.status).toBe(201);
      expect(bookRes.body.booking).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          userId: user.id,
          eventId: event.id,
          seatsBooked: 3,
          ticketPrice: 500,
          totalAmount: 1500,
          status: 'CONFIRMED',
        }),
      );

      const updatedEventRes = await request(app).get(`/api/events/${event.id}`);
      expect(updatedEventRes.body.event.availableSeats).toBe(7);

      // Admin raises event ticketPrice later; existing booking snapshot must remain 500.
      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ticketPrice: 900 });

      const storedBooking = await prisma.booking.findUnique({
        where: { id: bookRes.body.booking.id },
      });
      expect(Number(storedBooking?.ticketPrice)).toBe(500);
      expect(Number(storedBooking?.totalAmount)).toBe(1500);
    });

    it('rejects unauthenticated requests (401) and missing events (404)', async () => {
      const user = await createAuthUser({ role: 'USER' });

      const unauthRes = await request(app)
        .post('/api/events/some-id/book')
        .send({ seats: 1 });
      expect(unauthRes.status).toBe(401);

      const missingRes = await request(app)
        .post('/api/events/nonexistent-id/book')
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 1 });
      expect(missingRes.status).toBe(404);
    });

    it('rejects booking for past events with 400', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { eventDate: pastDate(1) });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 2 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already started|past/i);
    });

    it('rejects booking more seats than available (409) without modifying seats', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 4 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 5 });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/seats/i);

      const afterRes = await request(app).get(`/api/events/${event.id}`);
      expect(afterRes.body.event.availableSeats).toBe(4);
    });

    it.each([0, -2, 1.5])('returns 400 for invalid seat count (%p)', async (seats) => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token);

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats });

      expect(res.status).toBe(400);
    });

    it('prevents overselling under concurrent booking requests', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const userA = await createAuthUser({ role: 'USER' });
      const userB = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 5 });

      const [resA, resB] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userA.token}`)
          .send({ seats: 4 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userB.token}`)
          .send({ seats: 4 }),
      ]);

      const statuses = [resA.status, resB.status].sort();
      expect(statuses).toEqual([201, 409]);

      const afterRes = await request(app).get(`/api/events/${event.id}`);
      expect(afterRes.body.event.availableSeats).toBe(1);
    });

    it('accepts { tickets } payload matching the kata API spec and rejects mismatched/invalid values', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10, ticketPrice: 250 });

      const ticketsRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ tickets: 2 });

      expect(ticketsRes.status).toBe(201);
      expect(ticketsRes.body.booking.seatsBooked).toBe(2);
      expect(ticketsRes.body.booking.totalAmount).toBe(500);

      const zeroTicketsRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ tickets: 0 });
      expect(zeroTicketsRes.status).toBe(400);

      const mismatchRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ tickets: 2, seats: 3 });
      expect(mismatchRes.status).toBe(400);

      const emptyRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({});
      expect(emptyRes.status).toBe(400);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to add seats, incrementing both totalSeats and availableSeats', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token, { totalSeats: 10 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 3 });

      const addRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ seats: 15 });

      expect(addRes.status).toBe(200);
      expect(addRes.body.event.totalSeats).toBe(25);
      expect(addRes.body.event.availableSeats).toBe(22);
    });

    it('rejects non-admin (403), unauthenticated (401), invalid seats (400), and missing event (404)', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });
      const event = await createTestEvent(admin.token);

      const unauthRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .send({ seats: 5 });
      expect(unauthRes.status).toBe(401);

      const forbiddenRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ seats: 5 });
      expect(forbiddenRes.status).toBe(403);

      const invalidRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ seats: 0 });
      expect(invalidRes.status).toBe(400);

      const missingRes = await request(app)
        .post('/api/events/nonexistent-id/add-seats')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ seats: 5 });
      expect(missingRes.status).toBe(404);
    });
  });
});
