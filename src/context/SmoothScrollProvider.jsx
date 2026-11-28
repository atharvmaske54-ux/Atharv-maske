/* ==========================================================================
   SMOOTH SCROLLING 🙏
   Lenis gives the whole site its smooth, weighted scroll. It is driven by
   GSAP's ticker so scroll animations (ScrollTrigger) stay perfectly in sync
   with the scroll position — no jitter, no lag between the two.
   ========================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

const SmoothScrollContext = createContext({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

// Fast start, gentle stop. Used for clicks like "Back to top" and nav links.
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

export function SmoothScrollProvider({ children }) {
  const reducedMotion = useReducedMotion();
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    // Visitors who prefer reduced motion keep normal browser scrolling.
    if (reducedMotion) return undefined;

    const instance = new Lenis({
      lerp: 0.085,           // lower = smoother and heavier, higher = snappier
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      smoothWheel: true,
      anchors: { duration: 1.4, easing: easeOutQuart }, // smooth #section links
      autoRaf: false,         // GSAP's ticker drives Lenis instead (below)
    });

    // Every Lenis scroll step tells ScrollTrigger to update its animations.
    instance.on('scroll', ScrollTrigger.update);

    const onTick = (time) => instance.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    setLenis(instance);

    return () => {
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      setLenis(null);
    };
  }, [reducedMotion]);

  // Fonts change text sizes when they finish loading, which moves sections.
  // Re-measure scroll positions once they are ready.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const scrollTo = useCallback(
    (target, options = {}) => {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.4, easing: easeOutQuart, ...options });
        return;
      }
      // Fallback for reduced motion: jump without animation.
      if (typeof target === 'number') {
        window.scrollTo({ top: target });
      } else {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        el?.scrollIntoView();
      }
    },
    [lenis],
  );

  // Used later to freeze scrolling while the preloader or menu is open.
  const stop = useCallback(() => lenis?.stop(), [lenis]);
  const start = useCallback(() => lenis?.start(), [lenis]);

  const value = useMemo(() => ({ lenis, scrollTo, stop, start }), [lenis, scrollTo, stop, start]);

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
