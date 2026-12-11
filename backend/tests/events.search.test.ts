import request from 'supertest';
import { app } from '../src/app';
import { createAuthUser } from './helpers/auth';
import { resetDatabase } from './helpers/db';

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await resetDatabase();

    const admin = await createAuthUser({ role: 'ADMIN' });
    const seedEvents = [
      {
        eventCode: 'MUS-01',
        name: 'After Hours Concert',
        venue: 'DY Patil Stadium, Mumbai',
        category: 'Music',
        eventDate: '2026-12-20T19:00:00.000Z',
        totalSeats: 200,
        ticketPrice: 1500,
      },
      {
        eventCode: 'TECH-01',
        name: 'Node & Postgres Summit',
        venue: 'Bangalore Convention Center',
        category: 'Technology',
        eventDate: '2026-12-25T09:30:00.000Z',
        totalSeats: 150,
        ticketPrice: 800,
      },
      {
        eventCode: 'COM-01',
        name: 'Midnight Comedy Club',
        venue: 'Mumbai Habitat',
        category: 'Comedy',
        eventDate: '2027-01-05T20:00:00.000Z',
        totalSeats: 80,
        ticketPrice: 499,
      },
      {
        eventCode: 'MUS-02',
        name: 'Indie Acoustic Night',
        venue: 'Jio World Garden, Mumbai',
        category: 'Music',
        eventDate: '2027-01-12T18:30:00.000Z',
        totalSeats: 120,
        ticketPrice: 2500,
      },
    ];

    for (const evt of seedEvents) {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(evt);
    }
  });

  it('filters by name case-insensitively', async () => {
    const res = await request(app).get('/api/events/search').query({ name: 'acoustic' });

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].eventCode).toBe('MUS-02');
  });

  it('filters by venue case-insensitively', async () => {
    const res = await request(app).get('/api/events/search').query({ venue: 'mumbai' });

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'MUS-01',
      'COM-01',
      'MUS-02',
    ]);
  });

  it('filters by category case-insensitively', async () => {
    const res = await request(app).get('/api/events/search').query({ category: 'music' });

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'MUS-01',
      'MUS-02',
    ]);
  });

  it('filters by date range (startDate and endDate inclusive)', async () => {
    const res = await request(app).get('/api/events/search').query({
      startDate: '2026-12-21',
      endDate: '2027-01-05',
    });

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'TECH-01',
      'COM-01',
    ]);
  });

  it('filters by price range (minPrice and maxPrice inclusive)', async () => {
    const res = await request(app).get('/api/events/search').query({
      minPrice: 500,
      maxPrice: 1500,
    });

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'MUS-01',
      'TECH-01',
    ]);
  });

  it('combines multiple filters together cleanly', async () => {
    const res = await request(app).get('/api/events/search').query({
      category: 'Music',
      venue: 'Mumbai',
      minPrice: 1000,
      maxPrice: 2000,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].eventCode).toBe('MUS-01');
  });

  it('returns all events when no query params are supplied and empty list when none match', async () => {
    const allRes = await request(app).get('/api/events/search');
    expect(allRes.status).toBe(200);
    expect(allRes.body.events).toHaveLength(4);

    const emptyRes = await request(app).get('/api/events/search').query({ name: 'Nonexistent' });
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.events).toEqual([]);
  });

  it.each([
    { label: 'invalid minPrice', query: { minPrice: 'abc' } },
    { label: 'minPrice > maxPrice', query: { minPrice: 1000, maxPrice: 500 } },
    { label: 'invalid startDate', query: { startDate: 'not-a-date' } },
    { label: 'startDate > endDate', query: { startDate: '2027-02-01', endDate: '2027-01-01' } },
  ])('returns 400 for invalid query parameters ($label)', async ({ query }) => {
    const res = await request(app).get('/api/events/search').query(query);
    expect(res.status).toBe(400);
  });
});
