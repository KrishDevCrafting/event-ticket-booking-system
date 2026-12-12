import defaultApp, { app, resolveCorsOrigins } from '../src/app';
import { resolveRuntimeDatabaseUrl } from '../src/lib/prisma';

describe('Serverless & Vercel Services Runtime Config', () => {
  it('prefers DATABASE_URL_POOLED outside test mode and keeps DATABASE_URL in test mode', () => {
    expect(
      resolveRuntimeDatabaseUrl({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgres://direct.db.prisma.io/db',
        DATABASE_URL_POOLED: 'postgres://pooled.db.prisma.io/db',
      }),
    ).toBe('postgres://pooled.db.prisma.io/db');

    expect(
      resolveRuntimeDatabaseUrl({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgres://direct.example.com/db',
      }),
    ).toBe('postgres://direct.example.com/db');

    expect(
      resolveRuntimeDatabaseUrl({
        NODE_ENV: 'test',
        DATABASE_URL: 'postgres://localhost:5432/event_booking_test',
        DATABASE_URL_POOLED: 'postgres://pooled.db.prisma.io/db',
      }),
    ).toBe('postgres://localhost:5432/event_booking_test');
  });

  it('merges comma-separated CORS_ORIGIN entries with Vercel deployment hosts', () => {
    expect(
      resolveCorsOrigins('http://localhost:5173, https://stagepass.example.com ', {
        VERCEL_URL: 'stagepass-preview.vercel.app',
        VERCEL_PROJECT_PRODUCTION_URL: 'stagepass.vercel.app',
      }),
    ).toEqual([
      'http://localhost:5173',
      'https://stagepass.example.com',
      'https://stagepass-preview.vercel.app',
      'https://stagepass.vercel.app',
    ]);
  });

  it('exports the Express app as default export for Vercel Express detection', () => {
    expect(defaultApp).toBe(app);
  });
});
