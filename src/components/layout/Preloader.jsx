/* ==========================================================================
   PRELOADER — soft black screen, a counter from 0 to 100 and a little
   burnt orange star. When the count lands, the star bursts open and the
   overlay slides up to reveal the hero, which starts its own intro.

   Shown once per browser session, never for reduced motion. A 5 second
   safety timer removes it if anything goes wrong.
   ========================================================================== */
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import { markPreloaderDone, shouldShowPreloader } from '../../lib/preloader';
import { motionQuery } from '../../lib/motion';
import { preloader } from '../../data/content';
import Starburst from '../ui/Starburst';
import './Preloader.css';

const SAFETY_TIMEOUT = 5000;

export default function Preloader() {
  const [visible, setVisible] = useState(() => shouldShowPreloader());
  const root = useRef(null);
  const countRef = useRef(null);
  const { stop, start } = useSmoothScroll();

  const finish = useCallback(() => {
    markPreloaderDone();
    setVisible(false);
  }, []);

  // Freeze scrolling while the overlay is up; release it when it's gone.
  useEffect(() => {
    if (!visible) {
      start();
      return undefined;
    }
    stop();
    return undefined;
  }, [visible, stop, start]);

  // Safety net: never leave the page stuck behind the overlay.
  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(finish, SAFETY_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [visible, finish]);

  useGSAP(
    () => {
      if (!visible) return undefined;
      const mm = gsap.matchMedia();

      mm.add(motionQuery(), () => {
        const counter = { value: 0 };
        const tl = gsap.timeline({ onComplete: finish });

        tl
          // Count up, slowing down as it nears 100.
          .to(counter, {
            value: 100,
            duration: 1.3,
            ease: 'power3.out',
            onUpdate: () => {
              if (countRef.current) countRef.current.textContent = String(Math.round(counter.value));
            },
          }, 0)
          // The star spins and grows a little along with the count.
          .fromTo(
            '.preloader__star',
            { rotate: 0, scale: 0.45 },
            { rotate: 270, scale: 0.8, duration: 1.3, ease: 'power3.out' },
            0,
          )
          // Burst: the star scales up fast and floods the screen with orange.
          .to('.preloader__star', { scale: 14, rotate: 360, duration: 0.6, ease: 'power3.in' }, 1.35)
          // Hand over to the hero as the overlay starts to leave.
          .call(markPreloaderDone, null, 1.55)
          .to(root.current, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, 1.55);
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [visible] },
  );

  if (!visible) return null;

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <p className="preloader__label preloader__label--left">{preloader.left}</p>
      <p className="preloader__label preloader__label--right">{preloader.right}</p>
      <div className="preloader__star">
        <Starburst className="preloader__star-svg" />
      </div>
      <p className="preloader__count">
        <span ref={countRef}>0</span>
      </p>
    </div>
  );
}
