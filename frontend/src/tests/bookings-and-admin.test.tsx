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

const futureIso = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

describe('My Bookings and Admin UI Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('displays snapshot prices on My Bookings and cancels an upcoming booking via confirmation dialog', async () => {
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
        if (url.endsWith('/api/bookings/me')) {
          return jsonResponse({
            bookings: [
              {
                id: 'bk-upcoming',
                userId: 'u1',
                eventId: 'evt-1',
                seatsBooked: 2,
                ticketPrice: 500,
                totalAmount: 1000,
                status: 'CONFIRMED',
                cancelledAt: null,
                createdAt: futureIso,
                updatedAt: futureIso,
                event: {
                  id: 'evt-1',
                  eventCode: 'JAZZ-01',
                  name: 'Jazz Night Live',
                  description: null,
                  venue: 'Blue Note Club',
                  category: 'Music',
                  eventDate: futureIso,
                  totalSeats: 50,
                  availableSeats: 48,
                  ticketPrice: 900,
                  createdAt: futureIso,
                  updatedAt: futureIso,
                },
              },
              {
                id: 'bk-past',
                userId: 'u1',
                eventId: 'evt-2',
                seatsBooked: 1,
                ticketPrice: 400,
                totalAmount: 400,
                status: 'CONFIRMED',
                cancelledAt: null,
                createdAt: pastIso,
                updatedAt: pastIso,
                event: {
                  id: 'evt-2',
                  eventCode: 'PAST-01',
                  name: 'Past Summit',
                  description: null,
                  venue: 'Pune',
                  category: 'Technology',
                  eventDate: pastIso,
                  totalSeats: 30,
                  availableSeats: 10,
                  ticketPrice: 400,
                  createdAt: pastIso,
                  updatedAt: pastIso,
                },
              },
            ],
          });
        }
        if (url.endsWith('/api/bookings/bk-upcoming/cancel') && init?.method === 'POST') {
          return jsonResponse({
            booking: {
              id: 'bk-upcoming',
              userId: 'u1',
              eventId: 'evt-1',
              seatsBooked: 2,
              ticketPrice: 500,
              totalAmount: 1000,
              status: 'CANCELLED',
              cancelledAt: new Date().toISOString(),
              createdAt: futureIso,
              updatedAt: new Date().toISOString(),
            },
          });
        }
        return jsonResponse({ error: 'Not found' }, 404);
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/bookings']}>
        <App />
      </MemoryRouter>,
    );

    const upcomingCard = await screen.findByRole('article', { name: /jazz night live/i });
    expect(within(upcomingCard).getByText(/1,000/)).toBeInTheDocument();
    expect(within(upcomingCard).getByText(/500/)).toBeInTheDocument();

    const pastCard = screen.getByRole('article', { name: /past summit/i });
    expect(within(pastCard).queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();

    await user.click(within(upcomingCard).getByRole('button', { name: /cancel booking/i }));
    await user.click(await screen.findByRole('button', { name: /confirm cancellation/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/booking cancelled/i);
    expect(within(upcomingCard).getByText('CANCELLED')).toBeInTheDocument();
  });

  it('allows ADMIN to create events, add seats, and delete events on /admin', async () => {
    localStorage.setItem('eventpass_token', 'admin-jwt');
    let eventsList = [
      {
        id: 'evt-1',
        eventCode: 'TECH-01',
        name: 'TypeScript Conf',
        description: 'Annual conf',
        venue: 'Bengaluru',
        category: 'Technology',
        eventDate: futureIso,
        totalSeats: 50,
        availableSeats: 40,
        ticketPrice: 800,
        createdAt: futureIso,
        updatedAt: futureIso,
      },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return jsonResponse({
            user: {
              id: 'a1',
              name: 'Event Admin',
              email: 'admin@eventbook.com',
              role: 'ADMIN',
              createdAt: futureIso,
            },
          });
        }
        if (url.endsWith('/api/events') && (!init?.method || init.method === 'GET')) {
          return jsonResponse({ events: eventsList });
        }
        if (url.endsWith('/api/events') && init?.method === 'POST') {
          const payload = JSON.parse(String(init.body));
          const created = {
            ...payload,
            id: 'evt-2',
            description: payload.description ?? null,
            availableSeats: payload.totalSeats,
            createdAt: futureIso,
            updatedAt: futureIso,
          };
          eventsList = [...eventsList, created];
          return jsonResponse({ event: created }, 201);
        }
        if (url.endsWith('/api/events/evt-1/add-seats') && init?.method === 'POST') {
          const { seats } = JSON.parse(String(init.body));
          const updated = {
            ...eventsList[0],
            totalSeats: eventsList[0].totalSeats + seats,
            availableSeats: eventsList[0].availableSeats + seats,
          };
          eventsList = [updated, ...eventsList.slice(1)];
          return jsonResponse({ event: updated });
        }
        if (url.endsWith('/api/events/evt-1') && init?.method === 'DELETE') {
          eventsList = eventsList.filter((e) => e.id !== 'evt-1');
          return jsonResponse({ message: 'Event deleted successfully' });
        }
        return jsonResponse({ error: 'Not found' }, 404);
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('TypeScript Conf')).toBeInTheDocument();

    // Add seats to existing event
    const row = screen.getByRole('article', { name: /typescript conf/i });
    await user.click(within(row).getByRole('button', { name: /add seats/i }));
    const addInput = await screen.findByLabelText(/additional seats/i);
    await user.clear(addInput);
    await user.type(addInput, '20');
    await user.click(screen.getByRole('button', { name: /save seats/i }));

    await waitFor(() => {
      expect(within(row).getByText(/60 \/ 70 seats left/i)).toBeInTheDocument();
    });

    // Create a new event
    await user.click(screen.getByRole('button', { name: /create event/i }));
    await user.type(screen.getByLabelText(/event code/i), 'MUS-99');
    await user.type(screen.getByLabelText(/event name/i), 'Synthwave Night');
    await user.type(screen.getByLabelText(/venue/i), 'Mumbai');
    await user.type(screen.getByLabelText(/category/i), 'Music');
    await user.type(screen.getByLabelText(/event date/i), '2027-02-15T19:00');
    await user.clear(screen.getByLabelText(/total seats/i));
    await user.type(screen.getByLabelText(/total seats/i), '120');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '1500');
    await user.click(screen.getByRole('button', { name: /save event/i }));

    expect(await screen.findByText('Synthwave Night')).toBeInTheDocument();

    // Delete first event
    await user.click(within(row).getByRole('button', { name: /delete/i }));
    await user.click(await screen.findByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.queryByText('TypeScript Conf')).not.toBeInTheDocument();
    });
  });
});
