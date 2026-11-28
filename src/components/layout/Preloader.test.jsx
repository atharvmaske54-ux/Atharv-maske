import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setMedia } from '../../test/media';

/* preloader.js decides once per page load whether to show, so every test
   loads a fresh copy of the modules (like a fresh page). */
let Preloader;
let lib;
let SmoothScrollProvider;
let Lenis;
let recorded;

beforeEach(async () => {
  vi.resetModules();
  ({ default: Preloader } = await import('./Preloader'));
  lib = await import('../../lib/preloader');
  ({ SmoothScrollProvider } = await import('../../context/SmoothScrollProvider'));
  ({ default: Lenis } = await import('lenis'));
  // The mocked lib/gsap is the copy the app actually uses.
  ({ recorded } = await import('../../lib/gsap'));
});
afterEach(() => vi.restoreAllMocks());

const renderPreloader = () =>
  render(
    <SmoothScrollProvider>
      <Preloader />
    </SmoothScrollProvider>,
  );
const overlay = () => document.querySelector('.preloader');
// The preloader's timeline: .call(markPreloaderDone) and onComplete: finish.
const timeline = () => recorded.timelines.at(-1);

describe('Preloader component', () => {
  it('shows on the first visit, hidden from screen readers, and freezes scrolling', () => {
    renderPreloader();
    expect(overlay()).toBeInTheDocument();
    expect(overlay()).toHaveAttribute('aria-hidden', 'true');
    expect(overlay()).toHaveTextContent('Beyond the interface');
    expect(overlay()).toHaveTextContent('Atharv Maske');
    expect(overlay().querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0); // nothing to focus
    expect(Lenis.instances[0].stop).toHaveBeenCalled();
  });

  it('counts up from 0 to 100', () => {
    renderPreloader();
    const count = overlay().querySelector('.preloader__count span');
    expect(count).toHaveTextContent('0');
    const countStep = timeline().steps.find((s) => s.args[1]?.onUpdate);
    countStep.args[0].value = 57.6;
    countStep.args[1].onUpdate();
    expect(count).toHaveTextContent('58');
  });

  it('ignores a late counter update after it has been removed', () => {
    const view = renderPreloader();
    const countStep = timeline().steps.find((s) => s.args[1]?.onUpdate);
    view.unmount();
    expect(() => countStep.args[1].onUpdate()).not.toThrow();
  });

  it('fires "preloader:done" as the overlay starts to leave, then removes itself', () => {
    const onDone = vi.fn();
    window.addEventListener('preloader:done', onDone);
    renderPreloader();

    const done = timeline().calls[0];
    expect(done.fn).toBe(lib.markPreloaderDone);
    act(() => done.fn());
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem('preloader-seen')).toBe('1');
    expect(overlay()).toBeInTheDocument(); // still sliding away

    act(() => timeline().vars.onComplete());
    expect(overlay()).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1); // not fired twice
    expect(Lenis.instances[0].start).toHaveBeenCalled();
    window.removeEventListener('preloader:done', onDone);
  });

  it('is removed by the 5-second safety timeout if the animation never finishes', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    window.addEventListener('preloader:done', onDone);
    renderPreloader();
    act(() => vi.advanceTimersByTime(4999));
    expect(overlay()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(overlay()).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
    window.removeEventListener('preloader:done', onDone);
  });

  it('is skipped when sessionStorage says it already played', () => {
    window.sessionStorage.setItem('preloader-seen', '1');
    renderPreloader();
    expect(overlay()).toBeNull();
  });

  it('is skipped for reduced motion', () => {
    setMedia({ reduce: true });
    renderPreloader();
    expect(overlay()).toBeNull();
  });

  it('is skipped when the animations toggle is off', () => {
    window.localStorage.setItem('animations', 'off');
    renderPreloader();
    expect(overlay()).toBeNull();
  });

  it('never comes back on a remount after it has played (e.g. toggling animations)', () => {
    const first = renderPreloader();
    act(() => timeline().vars.onComplete());
    first.unmount();
    renderPreloader();
    expect(overlay()).toBeNull();
  });
});

describe('preloader.js signal', () => {
  it('runs a waiting callback when the preloader finishes, once', () => {
    lib.shouldShowPreloader();
    const callback = vi.fn();
    lib.onPreloaderDone(callback);
    expect(callback).not.toHaveBeenCalled();
    lib.markPreloaderDone();
    lib.markPreloaderDone(); // second call is ignored
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('runs the callback right away when the preloader is skipped', () => {
    window.sessionStorage.setItem('preloader-seen', '1');
    const callback = vi.fn();
    const off = lib.onPreloaderDone(callback);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(() => off()).not.toThrow();
  });

  it('lets a waiting callback unsubscribe', () => {
    const callback = vi.fn();
    const off = lib.onPreloaderDone(callback);
    off();
    lib.markPreloaderDone();
    expect(callback).not.toHaveBeenCalled();
  });

  it('decides once per page load', () => {
    expect(lib.shouldShowPreloader()).toBe(true);
    window.sessionStorage.setItem('preloader-seen', '1');
    expect(lib.shouldShowPreloader()).toBe(true); // same answer until it has played
  });

  it('shows (and does not crash) when sessionStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(lib.shouldShowPreloader()).toBe(true);
    expect(() => lib.markPreloaderDone()).not.toThrow();
  });
});
