import { Prisma } from '@prisma/client';

/** Returns true when Prisma throws a unique constraint violation (P2002). */
export function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

