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

  it('seeds admin, demo user, and 6 events on an empty database, then skips on subsequent runs', async () => {
    const firstResult = await bootstrapDatabaseIfEmpty(prisma);
    expect(firstResult).toEqual({ seeded: true });

    const [usersCount, eventsCount, adminUser] = await Promise.all([
      prisma.user.count(),
      prisma.event.count(),
      prisma.user.findUnique({ where: { email: 'admin@eventbook.com' } }),
    ]);

    expect(usersCount).toBe(2);
    expect(eventsCount).toBe(6);
    expect(adminUser?.role).toBe('ADMIN');

    await prisma.event.delete({ where: { eventCode: 'MUS-SOLD-26' } });

    const secondResult = await bootstrapDatabaseIfEmpty(prisma);
    expect(secondResult).toEqual({ seeded: false });

    const remainingSoldEvent = await prisma.event.findUnique({
      where: { eventCode: 'MUS-SOLD-26' },
    });
    expect(remainingSoldEvent).toBeNull();
  });
});
