import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const daysFromNow = (days: number): Date =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

/** Seeds demo users and sample events idempotently via upsert. */
export async function seedDatabase(prismaClient: PrismaClient): Promise<void> {
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  await prismaClient.user.upsert({
    where: { email: 'admin@eventbook.com' },
    update: {},
    create: {
      name: 'Event Admin',
      email: 'admin@eventbook.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  await prismaClient.user.upsert({
    where: { email: 'krish@eventbook.com' },
    update: {},
    create: {
      name: 'Krish Kumar',
      email: 'krish@eventbook.com',
      passwordHash: userPasswordHash,
      role: 'USER',
    },
  });

  const sampleEvents = [
    {
      eventCode: 'MUS-WKND-26',
      name: 'After Hours Til Dawn Live',
      description: 'Stadium synth-pop concert experience with full laser production.',
      venue: 'DY Patil Stadium, Mumbai',
      category: 'Music',
      eventDate: daysFromNow(14),
      totalSeats: 250,
      availableSeats: 250,
      ticketPrice: 2499,
    },
    {
      eventCode: 'TECH-PG-26',
      name: 'Node & PostgreSQL Architecture Summit',
      description: 'Deep-dive sessions on transactional backends, Prisma, and TDD.',
      venue: 'Bangalore Convention Center',
      category: 'Technology',
      eventDate: daysFromNow(21),
      totalSeats: 120,
      availableSeats: 120,
      ticketPrice: 999,
    },
    {
      eventCode: 'COM-MUM-26',
      name: 'Late Night Standup Showcase',
      description: 'Curated lineup of India’s top touring standup comedians.',
      venue: 'The Habitat, Mumbai',
      category: 'Comedy',
      eventDate: daysFromNow(7),
      totalSeats: 60,
      availableSeats: 60,
      ticketPrice: 499,
    },
    {
      eventCode: 'SPT-F1-26',
      name: 'Trackside Motorsport Screening & Sim Cup',
      description: 'Live Grand Prix screening with racing simulator qualifiers.',
      venue: 'CyberHub Arena, Gurugram',
      category: 'Sports',
      eventDate: daysFromNow(10),
      totalSeats: 80,
      availableSeats: 80,
      ticketPrice: 799,
    },
    {
      eventCode: 'MUS-SOLD-26',
      name: 'Midnight Vinyl Acoustic Session',
      description: 'Intimate unplugged showcase (sold-out demo event).',
      venue: 'Indiranagar Loft, Bengaluru',
      category: 'Music',
      eventDate: daysFromNow(18),
      totalSeats: 40,
      availableSeats: 0,
      ticketPrice: 1299,
    },
    {
      eventCode: 'TECH-PAST-26',
      name: 'TypeScript Craftsmanship Workshop',
      description: 'Completed workshop (past-event demo state).',
      venue: 'Incubyte Studio, Pune',
      category: 'Technology',
      eventDate: daysFromNow(-3),
      totalSeats: 50,
      availableSeats: 12,
      ticketPrice: 599,
    },
  ];

  for (const event of sampleEvents) {
    await prismaClient.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }
}

/** Seeds initial demo data only when no events and no admins exist yet. */
export async function bootstrapDatabaseIfEmpty(
  prismaClient: PrismaClient,
): Promise<{ seeded: boolean }> {
  const [eventCount, adminCount] = await Promise.all([
    prismaClient.event.count(),
    prismaClient.user.count({ where: { role: 'ADMIN' } }),
  ]);

  if (eventCount > 0 || adminCount > 0) {
    return { seeded: false };
  }

  await seedDatabase(prismaClient);
  return { seeded: true };
}
