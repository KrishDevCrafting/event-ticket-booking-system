import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../src/app';
import { env } from '../src/config/env';
import { resetDatabase } from './helpers/db';

describe('POST /api/auth/login and GET /api/auth/me', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  describe('POST /api/auth/login', () => {
    it('logs in a registered user with normalized email and returns user + JWT', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Krish Kumar',
        email: 'krish@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/login').send({
        email: '  KRISH@Example.com ',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Krish Kumar',
          email: 'krish@example.com',
          role: 'USER',
        }),
      );
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(typeof res.body.token).toBe('string');

      const decoded = jwt.verify(res.body.token, env.jwtSecret) as {
        userId: string;
        role: string;
      };
      expect(decoded.userId).toBe(res.body.user.id);
      expect(decoded.role).toBe('USER');
    });

    it('returns 401 for wrong password', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Krish Kumar',
        email: 'krish@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'krish@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid email or password/i);
    });

    it('returns 401 for non-existent email', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid email or password/i);
    });

    it.each([
      { label: 'invalid email', body: { email: 'bad-email', password: 'Password123!' } },
      { label: 'missing password', body: { email: 'krish@example.com' } },
    ])('returns 400 for invalid input ($label)', async ({ body }) => {
      const res = await request(app).post('/api/auth/login').send(body);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns authenticated user profile when valid Bearer token is provided', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Password123!',
        role: 'ADMIN',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${regRes.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toEqual(
        expect.objectContaining({
          id: regRes.body.user.id,
          name: 'Admin User',
          email: 'admin@example.com',
          role: 'ADMIN',
        }),
      );
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('returns 401 when Authorization header is missing', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/unauthorized|authentication/i);
    });

    it('returns 401 when Bearer token is invalid or tampered', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid|expired|unauthorized/i);
    });
  });
});
