import request from 'supertest';
import { app } from '../../src/app';

export interface TestAuthUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  token: string;
}

/** Registers a test user via the API and returns their profile plus Bearer token. */
export async function createAuthUser(overrides?: {
  name?: string;
  email?: string;
  password?: string;
  role?: 'USER' | 'ADMIN';
}): Promise<TestAuthUser> {
  const role = overrides?.role ?? 'USER';
  const suffix = Math.random().toString(36).slice(2, 8);
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: overrides?.name ?? `${role} Tester`,
      email: overrides?.email ?? `${role.toLowerCase()}-${suffix}@example.com`,
      password: overrides?.password ?? 'Password123!',
      role,
    });

  return {
    ...res.body.user,
    token: res.body.token,
  };
}
