import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Starburst from './Starburst';

describe('Starburst', () => {
  it('renders a decorative svg with a 24-point polygon (12 spikes)', () => {
    const { container } = render(<Starburst className="star" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveClass('star');

    const points = container.querySelector('polygon').getAttribute('points').trim().split(/\s+/);
    expect(points).toHaveLength(24);
  });

  it('alternates outer and inner corners inside the 100x100 box', () => {
    const { container } = render(<Starburst />);
    const coords = container
      .querySelector('polygon')
      .getAttribute('points')
      .trim()
      .split(/\s+/)
      .map((p) => p.split(',').map(Number));
    const radius = ([x, y]) => Math.round(Math.hypot(x - 50, y - 50));
    expect(radius(coords[0])).toBe(50); // spike tip
    expect(radius(coords[1])).toBe(21); // notch
    expect(coords[0]).toEqual([50, 0]); // first spike points straight up
    coords.flat().forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    });
  });
});
