import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { createAuthUser } from './helpers/auth';
import { resetDatabase } from './helpers/db';

const futureDate = (daysAhead: number): string =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

describe('Events CRUD endpoints', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  const sampleEvent = () => ({
    eventCode: 'WKND-2026',
    name: 'After Hours Live',
    description: 'Arena tour concert',
    venue: 'DY Patil Stadium',
    category: 'Music',
    eventDate: futureDate(10),
    totalSeats: 100,
    ticketPrice: 1499.5,
  });

  describe('POST /api/events', () => {
    it('allows an ADMIN to create an event with unique eventCode and sets availableSeats = totalSeats', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const payload = sampleEvent();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.event).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          eventCode: 'WKND-2026',
          name: 'After Hours Live',
          description: 'Arena tour concert',
          venue: 'DY Patil Stadium',
          category: 'Music',
          totalSeats: 100,
          availableSeats: 100,
          ticketPrice: 1499.5,
        }),
      );
    });

    it('returns 401 when unauthenticated and 403 when authenticated as USER', async () => {
      const user = await createAuthUser({ role: 'USER' });

      const unauthRes = await request(app).post('/api/events').send(sampleEvent());
      expect(unauthRes.status).toBe(401);

      const userRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${user.token}`)
        .send(sampleEvent());
      expect(userRes.status).toBe(403);
    });

    it('returns 409 when creating an event with a duplicate eventCode', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), name: 'Duplicate Code Event' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error).toMatch(/eventCode/i);
    });

    it.each([
      { label: 'zero totalSeats', patch: { totalSeats: 0 } },
      { label: 'negative ticketPrice', patch: { ticketPrice: -10 } },
      { label: 'invalid eventDate', patch: { eventDate: 'not-a-date' } },
      { label: 'empty eventCode', patch: { eventCode: '   ' } },
    ])('returns 400 for invalid event payload ($label)', async ({ patch }) => {
      const admin = await createAuthUser({ role: 'ADMIN' });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), ...patch });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events and GET /api/events/:id', () => {
    it('lists events ordered by eventDate ascending publicly', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), eventCode: 'EVT-LATER', eventDate: futureDate(20) });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), eventCode: 'EVT-SOONER', eventDate: futureDate(5) });

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe('EVT-SOONER');
      expect(res.body.events[1].eventCode).toBe('EVT-LATER');
    });

    it('supports ?upcoming=true to return only future events', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), eventCode: 'EVT-PAST', eventDate: pastIso });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), eventCode: 'EVT-FUTURE', eventDate: futureDate(5) });

      const upcomingRes = await request(app).get('/api/events?upcoming=true');
      expect(upcomingRes.status).toBe(200);
      expect(upcomingRes.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'EVT-FUTURE',
      ]);
    });

    it('fetches a single event by id and returns 404 for unknown id', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());

      const getRes = await request(app).get(`/api/events/${created.body.event.id}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.event.eventCode).toBe('WKND-2026');

      const missingRes = await request(app).get('/api/events/nonexistent-id');
      expect(missingRes.status).toBe(404);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('updates event details and preserves booked seat delta on totalSeats change', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());
      const eventId = created.body.event.id;

      // Simulate 25 booked seats directly before cycle 4 introduces booking endpoints.
      await prisma.event.update({
        where: { id: eventId },
        data: { availableSeats: 75 },
      });

      const updateRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ venue: 'Jio World Garden', totalSeats: 120, ticketPrice: 1999 });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.event).toEqual(
        expect.objectContaining({
          venue: 'Jio World Garden',
          totalSeats: 120,
          availableSeats: 95,
          ticketPrice: 1999,
        }),
      );
    });

    it('returns 400 when reducing totalSeats below already booked seats', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());
      const eventId = created.body.event.id;

      await prisma.event.update({
        where: { id: eventId },
        data: { availableSeats: 60 },
      });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ totalSeats: 30 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/booked seats/i);
    });

    it('enforces admin auth, unique eventCode (409), and 404 on missing event', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });

      const first = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());

      const second = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ...sampleEvent(), eventCode: 'EVT-SECOND' });

      const userRes = await request(app)
        .put(`/api/events/${first.body.event.id}`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ name: 'Hacked' });
      expect(userRes.status).toBe(403);

      const conflictRes = await request(app)
        .put(`/api/events/${second.body.event.id}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ eventCode: 'WKND-2026' });
      expect(conflictRes.status).toBe(409);

      const missingRes = await request(app)
        .put('/api/events/nonexistent-id')
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ name: 'Missing' });
      expect(missingRes.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows ADMIN to delete an event and rejects USER with 403', async () => {
      const admin = await createAuthUser({ role: 'ADMIN' });
      const user = await createAuthUser({ role: 'USER' });

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(sampleEvent());
      const eventId = created.body.event.id;

      const forbiddenRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${user.token}`);
      expect(forbiddenRes.status).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${admin.token}`);
      expect(deleteRes.status).toBe(200);

      const afterRes = await request(app).get(`/api/events/${eventId}`);
      expect(afterRes.status).toBe(404);

      const missingRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${admin.token}`);
      expect(missingRes.status).toBe(404);
    });
  });
});
