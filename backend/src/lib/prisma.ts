import { PrismaClient } from '@prisma/client';
import '../config/env';

declare global {
  var __prisma: PrismaClient | undefined;
}

const prismaLogLevels =
  process.env.NODE_ENV === 'development'
    ? (['warn', 'error'] as const)
    : process.env.NODE_ENV === 'test'
      ? ([] as const)
      : (['error'] as const);

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: [...prismaLogLevels],
  });

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
