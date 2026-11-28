import { describe, expect, it, vi } from 'vitest';
import { buildParticles, clamp01, drawParticles, mix } from './Hero';

describe('Hero ASCII helpers: clamp01', () => {
  it.each([
    [-5, 0],
    [-0.0001, 0],
    [0, 0],
    [0.42, 0.42],
    [1, 1],
    [1.0001, 1],
    [7, 1],
  ])('clamp01(%s) = %s', (input, expected) => {
    expect(clamp01(input)).toBe(expected);
  });
});

describe('Hero ASCII helpers: mix', () => {
  it('returns the start at t = 0 and the end at t = 1', () => {
    expect(mix(16, 230, 0)).toBe(16);
    expect(mix(16, 230, 1)).toBe(230);
  });

  it('blends and rounds in between', () => {
    expect(mix(0, 10, 0.5)).toBe(5);
    expect(mix(0, 10, 0.26)).toBe(3); // 2.6 rounds up
    expect(mix(230, 16, 0.5)).toBe(123); // works downward too
  });

  it('extrapolates outside 0..1 (callers clamp first)', () => {
    expect(mix(0, 10, -1)).toBe(-10);
    expect(mix(0, 10, 2)).toBe(20);
  });
});

/* A fake photo: buildParticles samples it through a canvas, so we control
   the pixels that canvas reports. */
function withPixels(pixels) {
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function ctx() {
    return {
      drawImage: vi.fn(),
      getImageData: (x, y, w, h) => {
        const data = new Uint8ClampedArray(w * h * 4);
        pixels.forEach((rgba, i) => data.set(rgba, i * 4));
        return { data };
      },
    };
  });
  return getContext;
}

const allParticles = (field) => field.buckets.flat();

// Narrow canvases (under 420px) use 6.5px characters: one cell is CELL_W x CELL_H.
const FS = 6.5;
const CELL_W = FS * 0.62;
const CELL_H = FS * 1.02;
const size = (cols, rows = 1) => [cols * CELL_W + 0.1, rows * CELL_H + 0.1];

describe('Hero ASCII helpers: buildParticles', () => {
  it('picks the font size from the width (phone / tablet / desktop)', () => {
    withPixels([]);
    expect(buildParticles({}, 300, 400).fontSize).toBe(6.5);
    expect(buildParticles({}, 419, 400).fontSize).toBe(6.5);
    expect(buildParticles({}, 420, 400).fontSize).toBe(8);
    expect(buildParticles({}, 699, 400).fontSize).toBe(8);
    expect(buildParticles({}, 700, 400).fontSize).toBe(9);
  });

  it('always makes at least a 1x1 grid, even for a tiny canvas', () => {
    const getContext = withPixels([[0, 0, 0, 255]]);
    const field = buildParticles({}, 1, 1);
    expect(allParticles(field)).toHaveLength(1);
    const canvas = getContext.mock.contexts[0];
    expect(canvas.width).toBe(1);
    expect(canvas.height).toBe(1);
  });

  it('skips see-through pixels (alpha below 0.35)', () => {
    withPixels([[0, 0, 0, 0], [0, 0, 0, 89], [0, 0, 0, 90]]); // 0, 0.349, 0.353 alpha
    const field = buildParticles({}, ...size(3)); // 3 cols x 1 row
    expect(allParticles(field)).toHaveLength(1);
  });

  it('puts black pixels in the darkest tone and white pixels in the lightest', () => {
    withPixels([[0, 0, 0, 255], [255, 255, 255, 255]]);
    const field = buildParticles({}, ...size(2));
    expect(field.buckets).toHaveLength(10);
    expect(field.buckets[0]).toHaveLength(1); // black
    expect(field.buckets[9]).toHaveLength(1); // white (clamped into the last tone)
    expect(field.colors).toHaveLength(10);
    expect(field.colors[0]).toMatch(/^rgb\(/);
  });

  it('uses dense characters for strong blacks/whites and lighter ones for mid-grey', () => {
    withPixels([[0, 0, 0, 255], [128, 128, 128, 255]]);
    const field = buildParticles({}, ...size(2));
    const [black, grey] = allParticles(field).sort((a, b) => a.hx - b.hx);
    const ramp = ' .,:;-=+*cxoO#%@';
    expect(ramp.indexOf(black.char)).toBeGreaterThan(ramp.indexOf(grey.char));
    expect(ramp.indexOf(grey.char)).toBeGreaterThanOrEqual(2); // never the blank or the dot
  });

  it('gives each particle a home position and its own way of falling', () => {
    withPixels([[0, 0, 0, 255]]);
    const [p] = allParticles(buildParticles({}, ...size(1)));
    expect(p.hx).toBe(0);
    expect(p.hy).toBeCloseTo(CELL_H * 0.8); // baseline near the bottom of its cell
    expect(p.fall).toBeGreaterThanOrEqual(0.55);
    expect(p.fall).toBeLessThan(1.45);
    expect(Math.abs(p.driftX)).toBeLessThanOrEqual(0.45);
    expect(p.delay).toBeGreaterThanOrEqual(0);
  });
});

/* drawParticles: scatter 0 = assembled photo, 1 = fallen apart;
   visibility fades the whole thing. */
function fakeCtx() {
  return {
    canvas: { width: 200, height: 200 },
    globalAlpha: 1,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillText: vi.fn(),
  };
}
const field = (particles) => ({
  fontSize: 9,
  colors: ['rgb(0 0 0)', 'rgb(1 1 1)'],
  buckets: [particles, []], // second bucket empty on purpose
});
const particle = (extra) => ({ char: '@', hx: 10, hy: 20, driftX: 0.2, fall: 1, spin: 1, delay: 0, ...extra });

describe('Hero ASCII helpers: drawParticles', () => {
  it('only clears when there is no field', () => {
    const ctx = fakeCtx();
    drawParticles(ctx, null, 100, 100, 1, 0, 1);
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 200, 200);
    expect(ctx.fillText).not.toHaveBeenCalled();
  });

  it('only clears when it is invisible (visibility 0 or just above)', () => {
    const ctx = fakeCtx();
    drawParticles(ctx, field([particle()]), 100, 100, 1, 0, 0);
    drawParticles(ctx, field([particle()]), 100, 100, 1, 0, 0.001);
    expect(ctx.fillText).not.toHaveBeenCalled();
  });

  it('draws every character at home when scatter is 0', () => {
    const ctx = fakeCtx();
    drawParticles(ctx, field([particle(), particle({ hx: 30 })]), 100, 100, 2, 0, 0.8);
    expect(ctx.fillText).toHaveBeenCalledTimes(2);
    expect(ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 20, 40); // home x/y times dpr
    expect(ctx.globalAlpha).toBe(1); // reset after drawing
  });

  it('keeps characters home until their own delay has passed', () => {
    const ctx = fakeCtx();
    drawParticles(ctx, field([particle({ delay: 0.5 })]), 100, 100, 1, 0.4, 1);
    expect(ctx.setTransform).toHaveBeenLastCalledWith(1, 0, 0, 1, 10, 20);
  });

  it('moves, spins and fades a falling character part-way through', () => {
    const ctx = fakeCtx();
    // t = (0.2 - 0) / 0.4 = 0.5, eased e = 0.25 -> alpha 0.75
    drawParticles(ctx, field([particle()]), 100, 100, 1, 0.2, 1);
    expect(ctx.fillText).toHaveBeenCalledTimes(1);
    const [a, b, c, d, x, y] = ctx.setTransform.mock.calls.at(-1);
    expect(x).toBeCloseTo(10 + 0.2 * 0.25 * 100); // drifted sideways
    expect(y).toBeCloseTo(20 + 1 * 0.25 * 100 * 0.85); // fell
    expect(a).toBeCloseTo(Math.cos(0.25));
    expect(b).toBeCloseTo(Math.sin(0.25));
    expect(c).toBeCloseTo(-Math.sin(0.25));
    expect(d).toBeCloseTo(Math.cos(0.25));
  });

  it('stops drawing a character once it has faded out (scatter 1)', () => {
    const ctx = fakeCtx();
    drawParticles(ctx, field([particle()]), 100, 100, 1, 1, 1);
    expect(ctx.fillText).not.toHaveBeenCalled();
  });

  it('treats scatter beyond 0..1 like the ends', () => {
    const below = fakeCtx();
    drawParticles(below, field([particle()]), 100, 100, 1, -1, 1);
    expect(below.fillText).toHaveBeenCalledTimes(1); // all home
    const above = fakeCtx();
    drawParticles(above, field([particle()]), 100, 100, 1, 5, 1);
    expect(above.fillText).not.toHaveBeenCalled(); // all gone
  });
});
