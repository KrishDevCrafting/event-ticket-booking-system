import '../src/config/env';
import { prisma } from '../src/lib/prisma';

afterAll(async () => {
  await prisma.$disconnect();
});

