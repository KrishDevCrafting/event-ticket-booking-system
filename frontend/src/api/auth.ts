import type { AuthResponse, User, UserRole } from '../types/api';
import { apiRequest } from './client';

export function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function fetchCurrentUser(): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/auth/me', { auth: true });
}
