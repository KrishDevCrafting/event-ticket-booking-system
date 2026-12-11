import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

/** Claims encoded inside application JWT access tokens. */
export interface AuthTokenPayload {
  userId: string;
  role: 'USER' | 'ADMIN';
}

/** Signs a JWT access token for an authenticated user. */
export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

/** Verifies and decodes a JWT access token. */
export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.userId !== 'string' ||
    (decoded.role !== 'USER' && decoded.role !== 'ADMIN')
  ) {
    throw new Error('Invalid token payload');
  }
  return { userId: decoded.userId, role: decoded.role };
}
