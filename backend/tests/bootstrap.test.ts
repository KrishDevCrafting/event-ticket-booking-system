import { bootstrapDatabaseIfEmpty, seedDatabase } from '../src/lib/bootstrap';
import { prisma } from '../src/lib/prisma';

describe('Idempotent Database Bootstrap', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await seedDatabase(prisma);
  });

  it('seeds admin, demo user, and 12 events across Indian venues on an empty database, then skips on subsequent runs', async () => {
    const firstResult = await bootstrapDatabaseIfEmpty(prisma);
    expect(firstResult).toEqual({ seeded: true });

    const [usersCount, eventsCount, adminUser, venues] = await Promise.all([
      prisma.user.count(),
      prisma.event.count(),
      prisma.user.findUnique({ where: { email: 'admin@eventbook.com' } }),
      prisma.event.findMany({ select: { venue: true } }),
    ]);

    expect(usersCount).toBe(2);
    expect(eventsCount).toBe(12);
    expect(adminUser?.role).toBe('ADMIN');
    expect(venues.some((v) => v.venue.includes('Hyderabad'))).toBe(true);
    expect(venues.some((v) => v.venue.includes('New Delhi'))).toBe(true);
    expect(venues.some((v) => v.venue.includes('Chennai'))).toBe(true);

    await prisma.event.delete({ where: { eventCode: 'MUS-SOLD-26' } });

    const secondResult = await bootstrapDatabaseIfEmpty(prisma);
    expect(secondResult).toEqual({ seeded: false });

    const remainingSoldEvent = await prisma.event.findUnique({
      where: { eventCode: 'MUS-SOLD-26' },
    });
    expect(remainingSoldEvent).toBeNull();
  });
});
