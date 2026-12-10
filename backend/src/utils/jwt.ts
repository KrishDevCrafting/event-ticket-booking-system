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
