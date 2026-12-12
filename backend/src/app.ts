import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { bookingsRouter } from './modules/bookings/bookings.routes';
import { eventsRouter } from './modules/events/events.routes';

export function resolveCorsOrigins(
  corsOrigin: string,
  envMap: Record<string, string | undefined> = process.env,
): string[] {
  const configuredOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const vercelHosts = [
    envMap.VERCEL_URL,
    envMap.VERCEL_BRANCH_URL,
    envMap.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter((host): host is string => Boolean(host?.trim()))
    .map((host) => `https://${host.trim()}`);

  return Array.from(new Set([...configuredOrigins, ...vercelHosts]));
}

const allowedOrigins = resolveCorsOrigins(env.corsOrigin);

export const app = express();

app.use(helmet());
app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/bookings', bookingsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

export default app;

