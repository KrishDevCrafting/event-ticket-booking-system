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

export function resolveRuntimeDatabaseUrl(
  envMap: Record<string, string | undefined> = process.env,
): string | undefined {
  if (envMap.NODE_ENV === 'test') {
    return envMap.DATABASE_URL;
  }

  return envMap.DATABASE_URL_POOLED ?? envMap.DATABASE_URL;
}

const runtimeDatabaseUrl = resolveRuntimeDatabaseUrl();

export const prisma =
  global.__prisma ??
  new PrismaClient({
    ...(runtimeDatabaseUrl ? { datasources: { db: { url: runtimeDatabaseUrl } } } : {}),
    log: [...prismaLogLevels],
  });

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
