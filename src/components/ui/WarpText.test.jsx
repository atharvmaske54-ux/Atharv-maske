import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WarpText from './WarpText';

// Each letter is an outer span with --scale / --lift and an inner span with the character.
const letters = (container) =>
  [...container.querySelector('.warp').children].map((el) => ({
    char: el.textContent,
    scale: el.style.getPropertyValue('--scale'),
    lift: el.style.getPropertyValue('--lift'),
  }));

describe('WarpText', () => {
  it('renders one span per character and hides itself from screen readers', () => {
    const { container } = render(<WarpText text="Beyond" />);
    const warp = container.querySelector('.warp');
    expect(warp).toHaveAttribute('aria-hidden', 'true');
    expect(letters(container).map((l) => l.char).join('')).toBe('Beyond');
  });

  it('turns spaces into non-breaking spaces so they keep their width', () => {
    const { container } = render(<WarpText text="A B" />);
    expect(letters(container).map((l) => l.char)).toEqual(['A', ' ', 'B']);
  });

  it('passes extra class names through', () => {
    const { container } = render(<WarpText text="Hi" className="hero__line" />);
    expect(container.querySelector('.warp')).toHaveClass('hero__line');
  });

  it('"swell" (the default) is smallest at the ends and biggest in the middle', () => {
    // 5 letters -> t = 0, 0.25, 0.5, 0.75, 1
    const result = letters(render(<WarpText text="ABCDE" />).container);
    const first = result[0];
    const middle = result[2];
    const last = result[4];
    expect(first.scale).toBe('0.780'); // 0.78 + 0.5 * sin(0)
    expect(first.lift).toBe('0.000em'); // no lift at the edge
    expect(middle.scale).toBe('1.280'); // 0.78 + 0.5 * sin(pi/2)
    expect(middle.lift).toBe('-0.100em'); // lifted 0.1em (negative = up)
    expect(last.scale).toBe('0.780');
    expect(last.lift).toMatch(/^-?0\.000em$/); // sin(pi) is a hair above 0
  });

  it('"rise" grows and climbs from the first letter to the last', () => {
    const result = letters(render(<WarpText text="ABCDE" shape="rise" />).container);
    expect(result[0]).toMatchObject({ scale: '0.860', lift: '0.000em' }); // t = 0
    expect(result[2]).toMatchObject({ scale: '1.010', lift: '-0.060em' }); // t = 0.5
    expect(result[4]).toMatchObject({ scale: '1.160', lift: '-0.120em' }); // t = 1
  });

  it('handles a single letter (no division by zero)', () => {
    const [only] = letters(render(<WarpText text="X" shape="rise" />).container);
    expect(only).toMatchObject({ char: 'X', scale: '0.860', lift: '0.000em' });
  });
});
