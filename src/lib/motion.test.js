import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setMedia } from '../test/media';

// motion.js keeps a small in-memory fallback, so each test gets a fresh copy.
let motion;
beforeEach(async () => {
  vi.resetModules();
  motion = await import('./motion');
});
afterEach(() => vi.restoreAllMocks());

describe('motion setting (animations toggle)', () => {
  it('defaults to the device setting when nothing is saved', () => {
    expect(motion.isMotionOff()).toBe(false);
    expect(motion.motionQuery()).toBe('all');
    setMedia({ reduce: true });
    expect(motion.isMotionOff()).toBe(true);
    expect(motion.motionQuery()).toBe('not all');
  });

  it('saves the choice in localStorage and lets it override the device', () => {
    setMedia({ reduce: true });
    motion.setMotionEnabled(true);
    expect(window.localStorage.getItem('animations')).toBe('on');
    expect(motion.isMotionOff()).toBe(false);

    setMedia({ reduce: false });
    motion.setMotionEnabled(false);
    expect(window.localStorage.getItem('animations')).toBe('off');
    expect(motion.isMotionOff()).toBe(true);
  });

  it('reads a choice saved earlier', () => {
    window.localStorage.setItem('animations', 'off');
    expect(motion.isMotionOff()).toBe(true);
  });

  it('ignores an unknown saved value and follows the device', () => {
    window.localStorage.setItem('animations', 'sideways');
    expect(motion.isMotionOff()).toBe(false);
  });

  it('puts the motion-off class on <html> to match', () => {
    motion.setMotionEnabled(false);
    expect(document.documentElement).toHaveClass('motion-off');
    motion.setMotionEnabled(true);
    expect(document.documentElement).not.toHaveClass('motion-off');
  });

  it('still works when localStorage throws (remembers in memory)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(motion.isMotionOff()).toBe(false); // nothing saved: device setting
    expect(() => motion.setMotionEnabled(false)).not.toThrow();
    expect(motion.isMotionOff()).toBe(true);
    motion.setMotionEnabled(true);
    expect(motion.isMotionOff()).toBe(false);
  });

  it('notifies subscribers on a toggle, and unsubscribes', () => {
    const listener = vi.fn();
    const unsubscribe = motion.subscribeMotion(listener);
    motion.setMotionEnabled(false);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    motion.setMotionEnabled(true);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('notifies subscribers when the device setting changes, only if nothing is saved', () => {
    const listener = vi.fn();
    motion.subscribeMotion(listener);
    setMedia({ reduce: true });
    expect(listener).toHaveBeenCalledTimes(1);

    motion.setMotionEnabled(true); // a saved choice now wins
    listener.mockClear();
    setMedia({ reduce: false });
    expect(listener).not.toHaveBeenCalled();
  });
});
