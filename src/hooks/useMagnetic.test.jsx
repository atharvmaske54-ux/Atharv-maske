import { render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gsap, recorded } from '../test/gsapMock';
import { setMedia } from '../test/media';
import { useMagnetic } from './useMagnetic';

function Buttons() {
  const ref = useRef(null);
  useMagnetic(ref);
  return (
    <div ref={ref}>
      <button type="button" data-magnetic>
        <span data-magnetic-inner>Send</span>
      </button>
      <button type="button" data-magnetic>
        No inner span
      </button>
      <button type="button">Not magnetic</button>
    </div>
  );
}

// jsdom has no layout, so give elements a size and position.
const place = (el, { left, top, width = 100, height = 40 }) => {
  el.getBoundingClientRect = () => ({ left, top, width, height, right: left + width, bottom: top + height });
};
const move = (x, y) => window.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y }));

afterEach(() => vi.restoreAllMocks());

describe('useMagnetic', () => {
  it('does nothing on touch devices', () => {
    setMedia({ fine: false });
    const listen = vi.spyOn(window, 'addEventListener');
    const { container } = render(<Buttons />);
    expect(listen.mock.calls.some(([type]) => type === 'pointermove')).toBe(false);
    expect(container.querySelector('[data-magnetic-bound]')).toBeNull();
  });

  it('does nothing for reduced motion', () => {
    setMedia({ reduce: true });
    const listen = vi.spyOn(window, 'addEventListener');
    render(<Buttons />);
    expect(listen.mock.calls.some(([type]) => type === 'pointermove')).toBe(false);
  });

  it('does nothing when the animations toggle is off', () => {
    // Saved choice, as the footer toggle leaves it (cleared after each test).
    window.localStorage.setItem('animations', 'off');
    const listen = vi.spyOn(window, 'addEventListener');
    render(<Buttons />);
    expect(listen.mock.calls.some(([type]) => type === 'pointermove')).toBe(false);
  });

  it('leans toward a nearby cursor (max 12px), text leans further, then springs back', () => {
    const { container } = render(<Buttons />);
    const [button] = container.querySelectorAll('[data-magnetic]');
    const inner = button.querySelector('[data-magnetic-inner]');
    place(button, { left: 100, top: 100 }); // centre (150, 120)

    move(200, 120); // right edge of the reach zone's inner part
    const follow = (target, prop) => recorded.quick.find((q) => q.target === target && q.prop === prop).fn;
    const bx = follow(button, 'x').mock.calls.at(-1)[0];
    const ix = follow(inner, 'x').mock.calls.at(-1)[0];
    expect(bx).toBeGreaterThan(0);
    expect(bx).toBeLessThanOrEqual(12);
    expect(ix).toBeGreaterThan(0);
    expect(ix).toBeCloseTo(bx * 0.6); // inner offset on top of the button's own move

    move(150 + 500, 120); // far away
    expect(gsap.to).toHaveBeenCalledWith([button, inner], expect.objectContaining({ x: 0, y: 0, ease: 'elastic.out(1, 0.35)' }));
  });

  it('caps the lean at 12px even when the cursor is at the edge of the zone', () => {
    const { container } = render(<Buttons />);
    const [button] = container.querySelectorAll('[data-magnetic]');
    place(button, { left: 100, top: 100 });
    move(100 + 100 + 39, 100 + 40 + 39); // just inside the 40px reach, bottom-right
    const x = recorded.quick.find((q) => q.target === button && q.prop === 'x').fn.mock.calls.at(-1)[0];
    const y = recorded.quick.find((q) => q.target === button && q.prop === 'y').fn.mock.calls.at(-1)[0];
    expect(Math.abs(x)).toBeLessThanOrEqual(12);
    expect(Math.abs(y)).toBeLessThanOrEqual(12);
  });

  it('keeps following the cursor while it stays near (no restart)', () => {
    const { container } = render(<Buttons />);
    const [button] = container.querySelectorAll('[data-magnetic]');
    place(button, { left: 100, top: 100 });
    move(160, 120);
    move(190, 125);
    expect(gsap.killTweensOf).toHaveBeenCalledTimes(1); // only on the way in
    const x = recorded.quick.find((q) => q.target === button && q.prop === 'x').fn;
    expect(x).toHaveBeenCalledTimes(2);
    expect(x.mock.calls[1][0]).toBeGreaterThan(x.mock.calls[0][0]); // leans further as the cursor moves right
  });

  it('does not spring back a button that was never pulled', () => {
    const { container } = render(<Buttons />);
    const [button] = container.querySelectorAll('[data-magnetic]');
    place(button, { left: 100, top: 100 });
    move(900, 900);
    expect(gsap.to).not.toHaveBeenCalled();
  });

  it('works on elements without an inner span', () => {
    const { container } = render(<Buttons />);
    const [, plain] = container.querySelectorAll('[data-magnetic]');
    place(plain, { left: 400, top: 100 });
    move(450, 120);
    expect(recorded.quick.some((q) => q.target === plain)).toBe(true);
    move(2000, 2000);
    expect(gsap.to).toHaveBeenCalledWith(plain, expect.objectContaining({ x: 0, y: 0 }));
  });

  it('ignores hidden elements (zero size) and elements without data-magnetic', () => {
    const { container } = render(<Buttons />);
    move(0, 0); // every element is 0x0 in jsdom by default
    expect(recorded.quick).toHaveLength(0);
    expect(container.querySelectorAll('[data-magnetic-bound]')).toHaveLength(2);
  });

  it('springs everything back when the cursor leaves the window', () => {
    const { container } = render(<Buttons />);
    const [button] = container.querySelectorAll('[data-magnetic]');
    place(button, { left: 100, top: 100 });
    move(150, 120);
    document.documentElement.dispatchEvent(new MouseEvent('pointerleave'));
    expect(gsap.to).toHaveBeenCalledWith(expect.arrayContaining([button]), expect.objectContaining({ x: 0 }));
  });

  it('binds each element only once and cleans up on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { container, unmount } = render(<Buttons />);
    expect(container.querySelectorAll('[data-magnetic-bound]')).toHaveLength(2);
    unmount();
    expect(remove.mock.calls.some(([type]) => type === 'pointermove')).toBe(true);
  });
});
