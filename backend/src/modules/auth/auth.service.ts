import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { signAuthToken } from '../../utils/jwt';
import { isUniqueConstraintError } from '../../utils/prismaErrors';
import type { LoginInput, RegisterInput } from './auth.schema';

const BCRYPT_SALT_ROUNDS = 10;

/** Publicly safe user fields returned in API responses. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}

/** Authenticated session payload returned after registration or login. */
export interface AuthSession {
  user: PublicUser;
  token: string;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function buildAuthSession(user: User): AuthSession {
  const token = signAuthToken({ userId: user.id, role: user.role });
  return {
    user: toPublicUser(user),
    token,
  };
}

/** Registers a new user, hashes their password, and returns a signed JWT. */
export async function registerUser(input: RegisterInput): Promise<AuthSession> {
  // Check uniqueness before hashing so duplicate emails fail fast without wasting bcrypt CPU.
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError('User with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  try {
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
      },
    });

    return buildAuthSession(created);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError('User with this email already exists', 409);
    }
    throw error;
  }
}

/** Authenticates an existing user by email and password and returns a signed JWT. */
export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  return buildAuthSession(user);
}

/** Fetches the public profile for an authenticated user ID. */
export async function getCurrentUser(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return toPublicUser(user);
}
