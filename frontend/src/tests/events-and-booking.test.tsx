import { render, screen, waitFor, within } from '@testing-library/react';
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

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents = [
  {
    id: 'evt-1',
    eventCode: 'MUS-01',
    name: 'After Hours Live',
    description: 'Stadium synth-pop tour',
    venue: 'DY Patil Stadium, Mumbai',
    category: 'Music',
    eventDate: futureIso,
    totalSeats: 100,
    availableSeats: 15,
    ticketPrice: 1500,
    createdAt: futureIso,
    updatedAt: futureIso,
  },
  {
    id: 'evt-sold',
    eventCode: 'MUS-02',
    name: 'Sold Out Acoustic',
    description: 'Intimate session',
    venue: 'Mumbai Loft',
    category: 'Music',
    eventDate: futureIso,
    totalSeats: 20,
    availableSeats: 0,
    ticketPrice: 900,
    createdAt: futureIso,
    updatedAt: futureIso,
  },
  {
    id: 'evt-past',
    eventCode: 'TECH-00',
    name: 'Past Tech Workshop',
    description: 'Already finished',
    venue: 'Pune Hub',
    category: 'Technology',
    eventDate: pastIso,
    totalSeats: 50,
    availableSeats: 10,
    ticketPrice: 500,
    createdAt: pastIso,
    updatedAt: pastIso,
  },
];

describe('Events Dashboard, Search Filters, and Booking Flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders events and disables booking actions for sold-out and past events', async () => {
    localStorage.setItem('eventpass_token', 'user-jwt');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return jsonResponse({
            user: {
              id: 'u1',
              name: 'Krish',
              email: 'krish@eventbook.com',
              role: 'USER',
              createdAt: futureIso,
            },
          });
        }
        if (url.endsWith('/api/events')) {
          return jsonResponse({ events: sampleEvents });
        }
        return jsonResponse({ error: 'Not found' }, 404);
      }),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'After Hours Live' })).toBeInTheDocument();

    const availableCard = screen.getByRole('article', { name: /after hours live/i });
    expect(within(availableCard).getByRole('button', { name: /book tickets/i })).toBeEnabled();

    const soldOutCard = screen.getByRole('article', { name: /sold out acoustic/i });
    expect(within(soldOutCard).getByRole('button', { name: /sold out/i })).toBeDisabled();

    const pastCard = screen.getByRole('article', { name: /past tech workshop/i });
    expect(within(pastCard).getByRole('button', { name: /event ended/i })).toBeDisabled();
  });

  it('submits search filters to /api/events/search and updates displayed events', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/events/search')) {
        return jsonResponse({ events: [sampleEvents[0]] });
      }
      if (url.endsWith('/api/events')) {
        return jsonResponse({ events: sampleEvents });
      }
      return jsonResponse({ error: 'Not found' }, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Sold Out Acoustic')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/event name/i), 'After Hours');
    await user.type(screen.getByLabelText(/venue/i), 'Mumbai');
    await user.type(screen.getByLabelText(/category/i), 'Music');
    await user.type(screen.getByLabelText(/min price/i), '1000');
    await user.type(screen.getByLabelText(/max price/i), '2000');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(screen.getByText('After Hours Live')).toBeInTheDocument();
      expect(screen.queryByText('Sold Out Acoustic')).not.toBeInTheDocument();
    });

    const searchCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes('/api/events/search'),
    );
    expect(String(searchCall?.[0])).toContain('name=After+Hours');
    expect(String(searchCall?.[0])).toContain('venue=Mumbai');
    expect(String(searchCall?.[0])).toContain('category=Music');
    expect(String(searchCall?.[0])).toContain('minPrice=1000');
    expect(String(searchCall?.[0])).toContain('maxPrice=2000');
  });

  it('opens booking modal, previews live total, submits booking, and decrements remaining seats', async () => {
    localStorage.setItem('eventpass_token', 'user-jwt');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return jsonResponse({
            user: {
              id: 'u1',
              name: 'Krish',
              email: 'krish@eventbook.com',
              role: 'USER',
              createdAt: futureIso,
            },
          });
        }
        if (url.endsWith('/api/events')) {
          return jsonResponse({ events: [sampleEvents[0]] });
        }
        if (url.endsWith('/api/events/evt-1/book') && init?.method === 'POST') {
          expect(JSON.parse(String(init.body))).toEqual({ tickets: 2 });
          return jsonResponse(
            {
              booking: {
                id: 'bk-1',
                userId: 'u1',
                eventId: 'evt-1',
                seatsBooked: 2,
                ticketPrice: 1500,
                totalAmount: 3000,
                status: 'CONFIRMED',
                cancelledAt: null,
                createdAt: futureIso,
                updatedAt: futureIso,
              },
            },
            201,
          );
        }
        return jsonResponse({ error: 'Not found' }, 404);
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('article', { name: /after hours live/i });
    await user.click(within(card).getByRole('button', { name: /book tickets/i }));

    const seatsInput = await screen.findByLabelText(/number of seats/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '2');
    expect(screen.getByText(/3,000/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/booking confirmed/i);
    expect(within(card).getByText(/13 \/ 100 seats left/i)).toBeInTheDocument();
  });
});
