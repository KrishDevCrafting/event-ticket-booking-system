import type { Request, Response } from 'express';
import { AppError } from '../../errors/AppError';
import { loginSchema, registerSchema } from './auth.schema';
import { getCurrentUser, loginUser, registerUser } from './auth.service';

/** Handles POST /api/auth/register requests. */
export async function registerController(req: Request, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
}

/** Handles POST /api/auth/login requests. */
export async function loginController(req: Request, res: Response): Promise<void> {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);
  res.status(200).json(result);
}

/** Handles GET /api/auth/me requests. */
export async function meController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Unauthorized', 401);
  }
  const user = await getCurrentUser(req.user.userId);
  res.status(200).json({ user });
}
