import { PrismaClient } from '@prisma/client';
import { bootstrapDatabaseIfEmpty } from '../src/lib/bootstrap';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const { seeded } = await bootstrapDatabaseIfEmpty(prisma);
  if (seeded) {
    console.log('Initial database bootstrap completed with demo accounts and 12 sample events.');
  } else {
    console.log('Database already initialized; skipping initial seed.');
  }
}

main()
  .catch((error) => {
    console.error('Database bootstrap failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
