import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../src/app';
import { env } from '../src/config/env';
import { prisma } from '../src/lib/prisma';
import { resetDatabase } from './helpers/db';

describe('POST /api/auth/register', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it('registers a new user with default USER role, hashes password, and returns JWT', async () => {
    const payload = {
      name: 'Krish Kumar',
      email: 'Krish@Example.com',
      password: 'Password123!',
    };

    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: 'Krish Kumar',
        email: 'krish@example.com',
        role: 'USER',
        createdAt: expect.any(String),
      }),
    );
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();
    expect(typeof res.body.token).toBe('string');

    const decoded = jwt.verify(res.body.token, env.jwtSecret) as {
      userId: string;
      role: string;
    };
    expect(decoded.userId).toBe(res.body.user.id);
    expect(decoded.role).toBe('USER');

    const savedUser = await prisma.user.findUnique({
      where: { email: 'krish@example.com' },
    });
    expect(savedUser).not.toBeNull();
    expect(savedUser?.passwordHash).not.toBe(payload.password);
    expect(await bcrypt.compare(payload.password, savedUser!.passwordHash)).toBe(true);
  });

  it('registers an ADMIN user when role is provided case-insensitively', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('ADMIN');

    const decoded = jwt.verify(res.body.token, env.jwtSecret) as {
      userId: string;
      role: string;
    };
    expect(decoded.role).toBe('ADMIN');
  });

  it('returns 409 when registering with an already used email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First User',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Second User',
      email: 'DUP@example.com',
      password: 'Password456!',
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it.each([
    { label: 'missing name', body: { email: 'a@example.com', password: 'Password123!' } },
    { label: 'invalid email', body: { name: 'Krish', email: 'not-an-email', password: 'Password123!' } },
    { label: 'short password', body: { name: 'Krish', email: 'a@example.com', password: '123' } },
    { label: 'invalid role', body: { name: 'Krish', email: 'a@example.com', password: 'Password123!', role: 'SUPERADMIN' } },
  ])('returns 400 for invalid input ($label)', async ({ body }) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});
