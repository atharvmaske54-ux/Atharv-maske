import { render, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { setMedia } from '../test/media';
import { SmoothScrollProvider, useSmoothScroll } from './SmoothScrollProvider';

// Renders the provider and hands back whatever useSmoothScroll() returns.
function setup() {
  const api = {};
  function Probe() {
    Object.assign(api, useSmoothScroll());
    return null;
  }
  const view = render(
    <SmoothScrollProvider>
      <section id="work">work</section>
      <Probe />
    </SmoothScrollProvider>,
  );
  return { api, ...view };
}

describe('SmoothScrollProvider', () => {
  it('creates Lenis and drives it from the GSAP ticker when motion is allowed', () => {
    const { api } = setup();
    expect(Lenis).toHaveBeenCalledTimes(1);
    const lenis = Lenis.instances[0];
    expect(api.lenis).toBe(lenis);
    expect(lenis.on).toHaveBeenCalledWith('scroll', ScrollTrigger.update);
    expect(gsap.ticker.add).toHaveBeenCalledTimes(1);

    // The ticker callback converts GSAP seconds to Lenis milliseconds.
    const tick = gsap.ticker.add.mock.calls[0][0];
    tick(2);
    expect(lenis.raf).toHaveBeenCalledWith(2000);
  });

  it('does not create Lenis for reduced motion', () => {
    setMedia({ reduce: true });
    const { api } = setup();
    expect(Lenis).not.toHaveBeenCalled();
    expect(api.lenis).toBeNull();
  });

  it('scrollTo() uses Lenis with the house easing when Lenis exists', () => {
    const { api } = setup();
    const lenis = Lenis.instances[0];
    api.scrollTo('#work', { duration: 2 });
    expect(lenis.scrollTo).toHaveBeenCalledWith('#work', expect.objectContaining({ duration: 2 }));
    const { easing } = lenis.scrollTo.mock.calls[0][1];
    expect(easing(0)).toBe(0);
    expect(easing(1)).toBe(1);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  describe('scrollTo() without Lenis (reduced motion)', () => {
    it('jumps to a number with window.scrollTo', () => {
      setMedia({ reduce: true });
      const { api } = setup();
      api.scrollTo(250);
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 250 });
    });

    it('finds a selector string and scrolls it into view', () => {
      setMedia({ reduce: true });
      const { api } = setup();
      api.scrollTo('#work');
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
      expect(Element.prototype.scrollIntoView.mock.contexts[0]).toBe(document.getElementById('work'));
    });

    it('scrolls an element into view', () => {
      setMedia({ reduce: true });
      const { api } = setup();
      const el = document.getElementById('work');
      api.scrollTo(el);
      expect(Element.prototype.scrollIntoView.mock.contexts[0]).toBe(el);
    });

    it('does nothing for a selector that matches nothing', () => {
      setMedia({ reduce: true });
      const { api } = setup();
      expect(() => api.scrollTo('#missing')).not.toThrow();
      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
  });

  it('stop() and start() pause and resume Lenis, and are safe without it', () => {
    const { api } = setup();
    api.stop();
    api.start();
    expect(Lenis.instances[0].stop).toHaveBeenCalledTimes(1);
    expect(Lenis.instances[0].start).toHaveBeenCalledTimes(1);

    setMedia({ reduce: true });
    const still = setup().api;
    expect(() => {
      still.stop();
      still.start();
    }).not.toThrow();
  });

  it('destroys Lenis and unhooks the ticker on unmount', () => {
    const { unmount } = setup();
    const lenis = Lenis.instances[0];
    unmount();
    expect(lenis.destroy).toHaveBeenCalledTimes(1);
    expect(gsap.ticker.remove).toHaveBeenCalledTimes(1);
  });

  it('destroys Lenis when reduced motion is switched on while open', () => {
    const { api } = setup();
    const lenis = Lenis.instances[0];
    act(() => setMedia({ reduce: true }));
    expect(lenis.destroy).toHaveBeenCalled();
    expect(api.lenis).toBeNull();
  });

  it('re-measures scroll positions once fonts have loaded', async () => {
    let resolveFonts;
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: new Promise((r) => (resolveFonts = r)) },
    });
    setup();
    await act(async () => resolveFonts());
    expect(ScrollTrigger.refresh).toHaveBeenCalled();
    delete document.fonts;
  });

  it('gives safe defaults outside the provider', () => {
    const api = {};
    function Probe() {
      Object.assign(api, useSmoothScroll());
      return null;
    }
    render(<Probe />);
    expect(api.lenis).toBeNull();
    expect(() => {
      api.scrollTo(0);
      api.stop();
      api.start();
    }).not.toThrow();
    vi.clearAllMocks();
  });
});
