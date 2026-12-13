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

const eventsFixture = [
  {
    id: 'evt-1',
    eventCode: 'MUS-01',
    name: 'Midnight Brass Ensemble',
    description: 'Live jazz and brass showcase',
    venue: 'The Fillmore',
    category: 'Music',
    eventDate: futureIso,
    totalSeats: 100,
    availableSeats: 24,
    ticketPrice: 1500,
    createdAt: futureIso,
    updatedAt: futureIso,
  },
  {
    id: 'evt-2',
    eventCode: 'TECH-01',
    name: 'Systems Summit 2027',
    description: 'Architecture talks',
    venue: 'Convention Center',
    category: 'Technology',
    eventDate: futureIso,
    totalSeats: 80,
    availableSeats: 40,
    ticketPrice: 900,
    createdAt: futureIso,
    updatedAt: futureIso,
  },
];

describe('StagePass Dual-Theme UI and Interactive Controls', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('toggles between light and dark themes and persists preference in localStorage', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ events: eventsFixture })),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('StagePass')).toBeInTheDocument();
    const toggleBtn = screen.getByRole('button', { name: /switch to dark mode/i });
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    await user.click(toggleBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('stagepass-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it('filters events using quick category chips and displays live event count', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/events/search') && url.includes('category=Music')) {
        return jsonResponse({ events: [eventsFixture[0]] });
      }
      return jsonResponse({ events: eventsFixture });
    });
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/showing 2 events/i)).toBeInTheDocument();

    const chipGroup = screen.getByRole('group', { name: /filter by category/i });
    const musicChip = within(chipGroup).getByRole('button', { name: /^music$/i });
    await user.click(musicChip);

    await waitFor(() => {
      expect(musicChip).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText(/showing 1 event$/i)).toBeInTheDocument();
    });
  });

  it('supports plus and minus ticket stepper buttons inside the booking modal', async () => {
    localStorage.setItem('eventpass_token', 'user-jwt');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return jsonResponse({
            user: {
              id: 'u1',
              name: 'Krish Kumar',
              email: 'krish@eventbook.com',
              role: 'USER',
              createdAt: futureIso,
            },
          });
        }
        return jsonResponse({ events: [eventsFixture[0]] });
      }),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('article', { name: /midnight brass ensemble/i });
    await user.click(within(card).getByRole('button', { name: /book tickets/i }));

    const plusBtn = await screen.findByRole('button', { name: /increase tickets/i });
    const minusBtn = screen.getByRole('button', { name: /decrease tickets/i });
    const seatsInput = screen.getByLabelText(/number of seats/i);

    await user.click(plusBtn);
    expect(seatsInput).toHaveValue(2);
    expect(screen.getByText(/3,000/)).toBeInTheDocument();

    await user.click(minusBtn);
    expect(seatsInput).toHaveValue(1);
    expect(screen.getAllByText(/1,500/).length).toBeGreaterThanOrEqual(1);
  });

  it('applies accessible entrance and hover motion classes and live featured indicator', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ events: eventsFixture })),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('article', { name: /midnight brass ensemble/i });
    expect(card.className).toContain('animate-stage-enter');
    expect(card.className).toContain('group');
    expect(screen.getByTestId('featured-pulse-dot')).toBeInTheDocument();

    const venueInput = screen.getByLabelText(/^venue$/i);
    const datalistId = venueInput.getAttribute('list');
    expect(datalistId).toBeTruthy();
    const datalist = document.getElementById(String(datalistId));
    expect(datalist?.querySelectorAll('option').length).toBeGreaterThanOrEqual(2);
  });

  it('spotlights flagship MUS-WKND-26 concert even when earlier club events precede it chronologically', async () => {
    const earlierIso = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const laterIso = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({
          events: [
            {
              id: 'evt-com',
              eventCode: 'COM-MUM-26',
              name: 'Late Night Standup',
              description: 'Comedy set',
              venue: 'The Habitat, Mumbai',
              category: 'Comedy',
              eventDate: earlierIso,
              totalSeats: 80,
              availableSeats: 40,
              ticketPrice: 799,
              createdAt: earlierIso,
              updatedAt: earlierIso,
            },
            {
              id: 'evt-wknd',
              eventCode: 'MUS-WKND-26',
              name: 'After Hours Til Dawn Tour',
              description: 'Stadium concert experience',
              venue: 'DY Patil Stadium, Mumbai',
              category: 'Music',
              eventDate: laterIso,
              totalSeats: 200,
              availableSeats: 120,
              ticketPrice: 4999,
              createdAt: laterIso,
              updatedAt: laterIso,
            },
          ],
        }),
      ),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/MUS-WKND-26 · DY Patil Stadium, Mumbai/)).toBeInTheDocument();
    expect(screen.queryByText(/COM-MUM-26 · The Habitat, Mumbai/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: /music stage artwork/i })[0]).toHaveAttribute(
      'src',
      '/images/concert-wknd.webp',
    );
  });
});
