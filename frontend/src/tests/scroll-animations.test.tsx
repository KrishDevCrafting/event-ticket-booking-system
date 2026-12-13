import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const fixtureEvents = [
  {
    id: 'evt-scroll-1',
    eventCode: 'MUS-99',
    name: 'Scroll Symphony Night',
    description: 'Live concert hall showcase',
    venue: 'NCPA Mumbai',
    category: 'Music',
    eventDate: futureIso,
    totalSeats: 100,
    availableSeats: 50,
    ticketPrice: 1200,
    createdAt: futureIso,
    updatedAt: futureIso,
  },
];

describe('Scroll-Driven & IntersectionObserver Animations', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;
  const originalCssSupports = globalThis.CSS?.supports;

  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ events: fixtureEvents })),
    );
  });

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
    if (globalThis.CSS && originalCssSupports) {
      globalThis.CSS.supports = originalCssSupports;
    }
  });

  function mockMatchMedia(noPreference: boolean) {
    window.matchMedia = vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion: no-preference') ? noPreference : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  }

  it('reveals event cards via IntersectionObserver and unobserves after intersecting', async () => {
    mockMatchMedia(true);

    if (globalThis.CSS) {
      vi.spyOn(globalThis.CSS, 'supports').mockReturnValue(false);
    }

    let observerCallback: IntersectionObserverCallback | null = null;
    const observeMock = vi.fn();
    const unobserveMock = vi.fn();
    const disconnectMock = vi.fn();

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds = [];
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe = observeMock;
      unobserve = unobserveMock;
      disconnect = disconnectMock;
      takeRecords = () => [];
    }

    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver;

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('article', { name: /scroll symphony night/i });
    expect(card.className).toContain('scroll-reveal-card');
    expect(card).toHaveAttribute('data-scroll-reveal', 'pending');
    expect(observeMock).toHaveBeenCalledWith(card);

    act(() => {
      observerCallback?.(
        [
          {
            target: card,
            isIntersecting: true,
            intersectionRatio: 0.4,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    expect(card).toHaveAttribute('data-scroll-reveal', 'visible');
    expect(unobserveMock).toHaveBeenCalledWith(card);
  });

  it('keeps cards immediately visible without hiding when reduced motion is preferred', async () => {
    mockMatchMedia(false);

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('article', { name: /scroll symphony night/i });
    expect(card).not.toHaveAttribute('data-scroll-reveal', 'pending');
  });

  it('elevates sticky navbar and updates scroll progress bar fallback on scroll', async () => {
    mockMatchMedia(true);
    if (globalThis.CSS) {
      vi.spyOn(globalThis.CSS, 'supports').mockReturnValue(false);
    }

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: 2000,
      configurable: true,
    });
    Object.defineProperty(window, 'innerHeight', {
      value: 1000,
      configurable: true,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const header = screen.getByRole('banner');
    await screen.findByRole('article', { name: /scroll symphony night/i });
    const progressBar = screen.getByTestId('scroll-progress-bar');
    expect(progressBar).toHaveAttribute('aria-hidden', 'true');
    expect(header).toHaveAttribute('data-scrolled', 'false');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 500, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header).toHaveAttribute('data-scrolled', 'true');
    expect(progressBar.style.transform).toBe('scaleX(0.5)');
  });
});
