import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Frontend Authentication Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('registers a user with selected role, toggles password visibility, and updates navbar', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/events')) {
        return jsonResponse({ events: [] });
      }
      if (url.endsWith('/api/auth/register') && init?.method === 'POST') {
        return jsonResponse(
          {
            user: {
              id: 'u1',
              name: 'Krish Admin',
              email: 'krish@admin.com',
              role: 'ADMIN',
              createdAt: new Date().toISOString(),
            },
            token: 'jwt-admin-token',
          },
          201,
        );
      }
      return jsonResponse({ error: 'Not found' }, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/full name/i), 'Krish Admin');
    await user.type(screen.getByLabelText(/^email/i), 'krish@admin.com');
    const passwordInput = screen.getByLabelText(/^password/i);
    await user.type(passwordInput, 'Secret123!');

    const toggleBtn = screen.getByRole('button', { name: /show password/i });
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /hide password/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(screen.getByRole('radio', { name: /admin/i }));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(localStorage.getItem('eventpass_token')).toBe('jwt-admin-token');
      expect(screen.getByText(/krish admin/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /admin panel/i })).toBeInTheDocument();
    });
  });

  it('displays server error alert when registration fails with 409', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith('/api/auth/register')) {
          return jsonResponse({ error: 'User with this email already exists' }, 409);
        }
        return jsonResponse({ events: [] });
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/full name/i), 'Krish');
    await user.type(screen.getByLabelText(/^email/i), 'dup@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Secret123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /user with this email already exists/i,
    );
  });

  it('logs in via /login, supports demo credentials, and logs out', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/api/events')) {
          return jsonResponse({ events: [] });
        }
        if (url.endsWith('/api/auth/login') && init?.method === 'POST') {
          return jsonResponse({
            user: {
              id: 'u2',
              name: 'Krish Kumar',
              email: 'krish@eventbook.com',
              role: 'USER',
              createdAt: new Date().toISOString(),
            },
            token: 'jwt-user-token',
          });
        }
        return jsonResponse({ error: 'Not found' }, 404);
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /fill demo user/i }));
    expect(screen.getByLabelText(/^email/i)).toHaveValue('krish@eventbook.com');

    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(localStorage.getItem('eventpass_token')).toBe('jwt-user-token');
      expect(screen.getByText(/krish kumar/i)).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /admin panel/i })).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /log out/i }));
    expect(localStorage.getItem('eventpass_token')).toBeNull();
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
  });

  it('hydrates active session from stored JWT and clears invalid token on 401', async () => {
    localStorage.setItem('eventpass_token', 'stale-token');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith('/api/auth/me')) {
          return jsonResponse({ error: 'Unauthorized' }, 401);
        }
        return jsonResponse({ events: [] });
      }),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(localStorage.getItem('eventpass_token')).toBeNull();
    });
  });
});
