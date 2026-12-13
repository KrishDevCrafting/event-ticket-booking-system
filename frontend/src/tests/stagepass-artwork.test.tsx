import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategoryArtwork } from '../components/CategoryArtwork';

describe('StagePass Visual CategoryArtwork', () => {
  it('renders bespoke event WebP photography for seeded event codes including hero spot prefix', () => {
    render(<CategoryArtwork category="Music" eventCode="spot-MUS-WKND-26" priority />);

    const img = screen.getByRole('img', { name: /music stage artwork/i });
    expect(img).toHaveAttribute('src', '/images/concert-wknd.webp');
    expect(img).toHaveAttribute('width', '800');
    expect(img).toHaveAttribute('height', '450');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });

  it('uses lazy async loading without fetchpriority on standard grid cards', () => {
    render(<CategoryArtwork category="Comedy" eventCode="COM-NEW-01" />);

    const img = screen.getByRole('img', { name: /comedy stage artwork/i });
    expect(img).toHaveAttribute('src', '/images/comedy-club.webp');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(img).not.toHaveAttribute('fetchpriority');
  });

  it('falls back to gradient SVG cleanly if an image fails to load', () => {
    render(<CategoryArtwork category="Sports" eventCode="SPT-F1-26" />);

    const img = screen.getByRole('img', { name: /sports stage artwork/i });
    expect(img).toHaveAttribute('src', '/images/motorsport-sim.webp');

    fireEvent.error(img);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('assigns 12 unique WebP photographs across all 12 seeded event codes with zero repetition', () => {
    const seededEvents: Array<{ code: string; category: string }> = [
      { code: 'MUS-WKND-26', category: 'Music' },
      { code: 'TECH-PG-26', category: 'Conference' },
      { code: 'COM-MUM-26', category: 'Comedy' },
      { code: 'SPT-F1-26', category: 'Sports' },
      { code: 'THR-BOM-26', category: 'Theatre' },
      { code: 'SPO-DEL-26', category: 'Sports' },
      { code: 'CON-MAA-26', category: 'Music' },
      { code: 'COM-JAI-26', category: 'Comedy' },
      { code: 'CONF-HYD-26', category: 'Conference' },
      { code: 'TECH-CCU-26', category: 'Workshop' },
      { code: 'MUS-SOLD-26', category: 'Music' },
      { code: 'TECH-PAST-26', category: 'Workshop' },
    ];

    const mappedSrcs: Record<string, string> = {};
    for (const { code, category } of seededEvents) {
      const { container, unmount } = render(
        <CategoryArtwork category={category} eventCode={code} />,
      );
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      const src = img?.getAttribute('src') ?? '';
      expect(src).toMatch(/^\/images\/[a-z0-9-]+\.webp$/);
      mappedSrcs[code] = src;
      unmount();
    }

    expect(new Set(Object.values(mappedSrcs)).size).toBe(12);
    expect(mappedSrcs['THR-BOM-26']).toBe('/images/theatre-drama.webp');
    expect(mappedSrcs['SPO-DEL-26']).toBe('/images/stadium-athletics.webp');
    expect(mappedSrcs['CON-MAA-26']).toBe('/images/indie-concert.webp');
    expect(mappedSrcs['COM-JAI-26']).toBe('/images/jaipur-courtyard.webp');
    expect(mappedSrcs['CONF-HYD-26']).toBe('/images/hyd-tech-hall.webp');
    expect(mappedSrcs['TECH-CCU-26']).toBe('/images/kolkata-dev-meetup.webp');
  });
});
