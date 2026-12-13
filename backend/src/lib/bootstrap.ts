import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const daysFromNow = (days: number): Date =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

/** Returns the deterministic list of 12 starter events across Indian venues. */
export function buildStarterEvents() {
  return [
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
      venue: 'Bangalore Convention Center, Bengaluru',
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
      eventCode: 'THR-BOM-26',
      name: 'The Glass Monologue — Stage Premiere',
      description: 'Contemporary drama starring ensembles from Mumbai theatre collective.',
      venue: 'Prithvi Theatre, Mumbai',
      category: 'Theatre',
      eventDate: daysFromNow(9),
      totalSeats: 90,
      availableSeats: 90,
      ticketPrice: 699,
    },
    {
      eventCode: 'SPO-DEL-26',
      name: 'Floodlight Athletics & Champions Cup',
      description: 'Evening track relays and knockout showcase under stadium lights.',
      venue: 'Jawaharlal Nehru Stadium, New Delhi',
      category: 'Sports',
      eventDate: daysFromNow(12),
      totalSeats: 180,
      availableSeats: 180,
      ticketPrice: 899,
    },
    {
      eventCode: 'CON-MAA-26',
      name: 'Carnatic Synth & Indie Strings Live',
      description: 'Genre-bending concert pairing electronic modular beats with live acoustics.',
      venue: 'The Music Academy, Chennai',
      category: 'Concert',
      eventDate: daysFromNow(16),
      totalSeats: 140,
      availableSeats: 140,
      ticketPrice: 1199,
    },
    {
      eventCode: 'COM-JAI-26',
      name: 'Pink City Courtyard Standup Special',
      description: 'Two hours of crowd work and storytelling from touring comics.',
      venue: 'Birla Auditorium, Jaipur',
      category: 'Comedy',
      eventDate: daysFromNow(19),
      totalSeats: 110,
      availableSeats: 110,
      ticketPrice: 599,
    },
    {
      eventCode: 'CONF-HYD-26',
      name: 'Deccan Cloud & Systems Engineering Con',
      description: 'Keynotes on distributed databases, edge runtimes, and resilient APIs.',
      venue: 'HICC Novotel, Hyderabad',
      category: 'Conference',
      eventDate: daysFromNow(25),
      totalSeats: 200,
      availableSeats: 200,
      ticketPrice: 1499,
    },
    {
      eventCode: 'TECH-CCU-26',
      name: 'Eastern Open Source & Web Perf Day',
      description: 'Hands-on talks covering Core Web Vitals, modern CSS, and TypeScript.',
      venue: 'Science City Auditorium, Kolkata',
      category: 'Technology',
      eventDate: daysFromNow(28),
      totalSeats: 160,
      availableSeats: 160,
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
}

/** Seeds demo users and 12 sample events idempotently via upsert. */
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

  for (const event of buildStarterEvents()) {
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
