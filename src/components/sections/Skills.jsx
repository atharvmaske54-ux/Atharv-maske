/* ==========================================================================
   SKILLS — two rows of skills sliding sideways in opposite directions.
   As the section arrives the page melts from ivory to soft black (and back
   when you scroll up). Scroll fast and the rows race, flipping direction
   with your scroll, then ease back to their normal pace. Hovering a row
   slows it down. Reduced motion: a still, wrapped list.
   ========================================================================== */
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { motionQuery } from '../../lib/motion';
import Starburst from '../ui/Starburst';
import { skills, skillsSection as copy } from '../../data/content';
import './Skills.css';

// Real color values (GSAP can't tween from var()).
const IVORY = '#e6d5bd';
const BLACK = '#101010';

// Each row repeats its list this many times so the loop fills wide screens.
// Only the first copy is read by screen readers.
const COPIES = 3;
const LOOP_SECONDS = 40;     // time for one full list to pass at normal speed
const HOVER_SPEED = 0.45;    // speed while the mouse is over a row
const MAX_BOOST = 5;         // fastest extra speed from scrolling (x normal)

const half = Math.ceil(skills.length / 2);
const rows = [skills.slice(0, half), skills.slice(half)];

export default function Skills() {
  const root = useRef(null);

  useGSAP(
    () => {
      // ---- Page color: ivory -> soft black. Runs for everyone. ----------
      // immediateRender: false so it doesn't repaint the page before About.
      // Melts while the strip enters (its top from 100% to 75% down the
      // screen), early enough to be fully black even when this strip is
      // the last thing on the page on a phone.
      gsap.fromTo(
        document.documentElement,
        { '--bg': IVORY, '--fg': BLACK },
        {
          '--bg': BLACK,
          '--fg': IVORY,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 75%', scrub: true },
        },
      );

      const mm = gsap.matchMedia();
      mm.add(motionQuery(), () => {
        const speed = { dir: 1, boost: 0 };

        const loops = gsap.utils.toArray('.skills__row').map((row) => {
          const tween = gsap.fromTo(
            row.querySelector('.skills__track'),
            { xPercent: 0 },
            { xPercent: -100 / COPIES, duration: LOOP_SECONDS, ease: 'none', repeat: -1 },
          );
          // Start far into the loop so it can also play backwards forever.
          tween.totalTime(tween.duration() * 1000);

          const loop = { row, tween, base: Number(row.dataset.dir), hover: 1 };
          loop.enter = (e) => {
            if (e.pointerType === 'mouse') gsap.to(loop, { hover: HOVER_SPEED, duration: 0.6, overwrite: true });
          };
          loop.leave = () => gsap.to(loop, { hover: 1, duration: 0.6, overwrite: true });
          row.addEventListener('pointerenter', loop.enter);
          row.addEventListener('pointerleave', loop.leave);
          return loop;
        });

        // Scroll speed and direction drive the rows; the boost eases off after.
        const trigger = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            speed.dir = self.direction;
            const boost = Math.min(Math.abs(self.getVelocity()) / 400, MAX_BOOST);
            if (boost > speed.boost) speed.boost = boost;
            gsap.to(speed, { boost: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
          },
          // Rest while off screen.
          onToggle: (self) => loops.forEach((l) => l.tween.paused(!self.isActive)),
        });
        loops.forEach((l) => l.tween.paused(!trigger.isActive));

        const apply = () => {
          loops.forEach((l) => l.tween.timeScale(l.base * speed.dir * l.hover * (1 + speed.boost)));
        };
        gsap.ticker.add(apply);

        return () => {
          gsap.ticker.remove(apply);
          loops.forEach((l) => {
            l.row.removeEventListener('pointerenter', l.enter);
            l.row.removeEventListener('pointerleave', l.leave);
          });
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" className="skills" aria-labelledby="skills-title">
      <h2 id="skills-title" className="visually-hidden">
        {copy.title}
      </h2>

      {rows.map((list, r) => (
        // Rows move in opposite directions.
        <div key={r} className="skills__row" data-dir={r % 2 === 0 ? 1 : -1}>
          <div className="skills__track">
            {Array.from({ length: COPIES }, (_, c) => (
              <ul
                key={c}
                className={`skills__group${c > 0 ? ' skills__group--copy' : ''}`}
                role="list"
                aria-hidden={c > 0 ? 'true' : undefined}
              >
                {list.map((skill) => (
                  <li key={skill} className="skills__item">
                    {skill}
                    <Starburst className="skills__star" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
