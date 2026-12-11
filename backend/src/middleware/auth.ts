import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { prisma } from '../lib/prisma';
import { verifyAuthToken } from '../utils/jwt';

/** Verifies the Bearer JWT token and attaches the authenticated user to req.user. */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Unauthorized: missing authentication token', 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new AppError('Unauthorized: missing authentication token', 401);
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    throw new AppError('Unauthorized: invalid or expired token', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new AppError('Unauthorized: user not found', 401);
  }

  req.user = { userId: user.id, role: user.role };
  next();
}

/** Ensures the authenticated user holds the ADMIN role. */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    throw new AppError('Unauthorized: authentication required', 401);
  }

  if (req.user.role !== 'ADMIN') {
    throw new AppError('Forbidden: admin access required', 403);
  }

  next();
}

/** Returns the authenticated user claims or throws 401 if missing. */
export function getAuthenticatedUser(req: Request) {
  if (!req.user) {
    throw new AppError('Unauthorized: authentication required', 401);
  }
  return req.user;
}
