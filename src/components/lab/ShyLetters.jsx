/* ==========================================================================
   SHY LETTERS — big letters that back away from the cursor (or finger) and
   spring back home when it leaves. Each letter is pushed by how close the
   pointer is. A gentle idle float plays only while the card is on screen.
   Reduced motion: the letters stay still.
   ========================================================================== */
import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { useInView } from '../../hooks/useInView';
import { labSection } from '../../data/content';

const { word } = labSection.experiments.shy;
const RADIUS = 0.42;   // reach of the push, as a share of the stage width
const MAX_PUSH = 0.16; // biggest push, as a share of the stage width

export default function ShyLetters() {
  const root = useRef(null);
  const float = useRef(null);
  const inView = useInView(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const stage = root.current;
        const letters = gsap.utils.toArray('.shy__letter', stage);

        // Idle float on the inner spans so it never fights the push.
        float.current = gsap.to('.shy__float', {
          y: -8,
          duration: 1.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          stagger: { each: 0.18, from: 'start' },
          paused: true,
        });

        const onMove = (event) => {
          const box = stage.getBoundingClientRect();
          const px = event.clientX - box.left;
          const py = event.clientY - box.top;
          const reach = box.width * RADIUS;

          letters.forEach((letter) => {
            // offsetLeft/Top ignore transforms, so this is the letter's home.
            const cx = letter.offsetLeft + letter.offsetWidth / 2;
            const cy = letter.offsetTop + letter.offsetHeight / 2;
            const dx = cx - px;
            const dy = cy - py;
            const dist = Math.hypot(dx, dy) || 1;
            const force = Math.max(0, 1 - dist / reach) ** 2;
            const push = force * box.width * MAX_PUSH;

            gsap.to(letter, {
              x: (dx / dist) * push,
              y: (dy / dist) * push,
              rotate: (dx / dist) * force * 25,
              duration: 0.5,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          });
        };

        const onLeave = () => {
          gsap.to(letters, {
            x: 0,
            y: 0,
            rotate: 0,
            duration: 1.4,
            ease: 'elastic.out(1, 0.45)',
            stagger: 0.03,
            overwrite: 'auto',
          });
        };

        stage.addEventListener('pointermove', onMove);
        stage.addEventListener('pointerdown', onMove);
        stage.addEventListener('pointerleave', onLeave);
        stage.addEventListener('pointerup', onLeave);
        stage.addEventListener('pointercancel', onLeave);

        return () => {
          stage.removeEventListener('pointermove', onMove);
          stage.removeEventListener('pointerdown', onMove);
          stage.removeEventListener('pointerleave', onLeave);
          stage.removeEventListener('pointerup', onLeave);
          stage.removeEventListener('pointercancel', onLeave);
          float.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Only float while on screen.
  useEffect(() => {
    float.current?.paused(!inView);
  }, [inView]);

  return (
    <div ref={root} className="lab__stage shy">
      <p className="shy__word" aria-label={word}>
        {Array.from(word).map((char, i) => (
          <span key={i} className="shy__letter" aria-hidden="true">
            <span className="shy__float">{char}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
