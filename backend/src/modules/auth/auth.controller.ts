import type { Request, Response } from 'express';
import { registerSchema } from './auth.schema';
import { registerUser } from './auth.service';

/** Handles POST /api/auth/register requests. */
export async function registerController(req: Request, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
}
