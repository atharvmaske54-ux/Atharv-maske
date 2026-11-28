/* ==========================================================================
   MAGNETIC BUTTONS
   When the cursor comes near an element it leans toward the cursor
   (about 12px at most), and its inner text leans a little further for
   depth. When the cursor moves away it springs back with elastic.out.

   Usage: add `data-magnetic` to an element, and `data-magnetic-inner` to
   the span holding its text. Then call useMagnetic(ref) in the component;
   it handles every [data-magnetic] inside ref (and ref itself).

   Desktop with a mouse only. Skipped on touch screens and for reduced
   motion. Transforms only, so focus rings and click areas stay intact.
   ========================================================================== */
import { gsap, useGSAP } from '../lib/gsap';
import { isMotionOff } from '../lib/motion';

const MOUSE = '(hover: hover) and (pointer: fine)';

export function useMagnetic(ref, { strength = 12, innerBoost = 0.6, reach = 40 } = {}) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(isMotionOff() ? 'not all' : MOUSE, () => {
        const root = ref.current;
        if (!root) return undefined;

        const els = [
          ...(root.matches('[data-magnetic]') ? [root] : []),
          ...root.querySelectorAll('[data-magnetic]'),
        ].filter((el) => !el.dataset.magneticBound); // one hook per element
        els.forEach((el) => {
          el.dataset.magneticBound = 'true';
        });

        const items = els.map((el) => ({
          el,
          inner: el.querySelector('[data-magnetic-inner]'),
          active: false,
          to: null,
        }));

        const follow = (item) => {
          const make = (target, prop) => gsap.quickTo(target, prop, { duration: 0.45, ease: 'power3.out' });
          return {
            x: make(item.el, 'x'),
            y: make(item.el, 'y'),
            ix: item.inner ? make(item.inner, 'x') : null,
            iy: item.inner ? make(item.inner, 'y') : null,
          };
        };

        const release = (item) => {
          item.active = false;
          item.to = null;
          const targets = item.inner ? [item.el, item.inner] : item.el;
          gsap.to(targets, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
        };

        const onMove = (event) => {
          items.forEach((item) => {
            const box = item.el.getBoundingClientRect();
            if (!box.width) return; // hidden (e.g. the mobile menu on desktop)
            // Measure from the element's resting spot, not where it has leaned to.
            const cx = box.left + box.width / 2 - gsap.getProperty(item.el, 'x');
            const cy = box.top + box.height / 2 - gsap.getProperty(item.el, 'y');
            const dx = event.clientX - cx;
            const dy = event.clientY - cy;
            const zoneX = box.width / 2 + reach;
            const zoneY = box.height / 2 + reach;
            const near = Math.abs(dx) < zoneX && Math.abs(dy) < zoneY;

            if (!near) {
              if (item.active) release(item);
              return;
            }

            if (!item.active) {
              // Stop any spring-back still running, then follow the cursor.
              gsap.killTweensOf(item.inner ? [item.el, item.inner] : item.el, 'x,y');
              item.to = follow(item);
              item.active = true;
            }

            const px = gsap.utils.clamp(-1, 1, dx / zoneX);
            const py = gsap.utils.clamp(-1, 1, dy / zoneY);
            item.to.x(px * strength);
            item.to.y(py * strength);
            item.to.ix?.(px * strength * innerBoost);
            item.to.iy?.(py * strength * innerBoost);
          });
        };

        const onLeaveWindow = () => items.forEach((item) => item.active && release(item));

        window.addEventListener('pointermove', onMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeaveWindow);

        return () => {
          window.removeEventListener('pointermove', onMove);
          document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
          els.forEach((el) => {
            delete el.dataset.magneticBound;
          });
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );
}
