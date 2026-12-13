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
});
