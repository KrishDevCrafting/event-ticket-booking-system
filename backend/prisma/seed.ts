import { PrismaClient } from '@prisma/client';
import { seedDatabase } from '../src/lib/bootstrap';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await seedDatabase(prisma);
  console.log('Seed completed: admin@eventbook.com, krish@eventbook.com, and 12 sample events.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
