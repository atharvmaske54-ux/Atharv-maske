/* ==========================================================================
   STARBURST MAKER — sliders for points and spikiness, palette swatches and
   a Randomize button. The star always has the same number of corners under
   the hood (extra ones sit on top of each other), so any shape can morph
   smoothly into any other. It turns slowly while on screen.
   Reduced motion: no spin, changes apply instantly.
   ========================================================================== */
import { useEffect, useId, useRef, useState } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { useInView } from '../../hooks/useInView';
import { labSection } from '../../data/content';

const copy = labSection.experiments.starburst;
const MIN_POINTS = 3;
const MAX_POINTS = 24;
const SLOTS = MAX_POINTS * 2;   // corners used for every shape
const OUTER = 46;               // in the 100 x 100 viewBox

/* Corner positions for a star, spread over a fixed number of slots. */
function starCorners(points, spikiness) {
  const inner = OUTER * (1 - spikiness);
  const real = points * 2;
  const coords = [];
  for (let s = 0; s < SLOTS; s += 1) {
    const i = Math.floor((s * real) / SLOTS);
    const r = i % 2 === 0 ? OUTER : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    coords.push(50 + r * Math.cos(a), 50 + r * Math.sin(a));
  }
  return coords;
}

const toPoints = (coords) => {
  let out = '';
  for (let i = 0; i < coords.length; i += 2) out += `${coords[i].toFixed(2)},${coords[i + 1].toFixed(2)} `;
  return out;
};

const randomBetween = (min, max) => min + Math.random() * (max - min);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function StarburstMaker() {
  const root = useRef(null);
  const polygon = useRef(null);
  const current = useRef(starCorners(12, 0.58));
  const spin = useRef(null);
  const inView = useInView(root);
  const id = useId();

  const [points, setPoints] = useState(12);
  const [spikiness, setSpikiness] = useState(0.58);
  const [color, setColor] = useState(copy.colors[0].value);

  // Slow spin, only while on screen and only with motion allowed.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        spin.current = gsap.to('.maker__spin', {
          rotate: 360,
          duration: 30,
          ease: 'none',
          repeat: -1,
          transformOrigin: '50% 50%',
          paused: true,
        });
        return () => {
          spin.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  useEffect(() => {
    spin.current?.paused(!inView);
  }, [inView]);

  // Morph to the new shape whenever a value changes.
  useGSAP(
    () => {
      const target = starCorners(points, spikiness);
      const draw = () => polygon.current?.setAttribute('points', toPoints(current.current));
      if (reduced()) {
        current.current = target;
        draw();
        return;
      }
      gsap.to(current.current, {
        endArray: target,
        duration: 0.9,
        ease: 'expo.out',
        overwrite: true,
        onUpdate: draw,
      });
    },
    { scope: root, dependencies: [points, spikiness], revertOnUpdate: false },
  );

  const randomize = () => {
    setPoints(Math.round(randomBetween(MIN_POINTS + 2, MAX_POINTS)));
    setSpikiness(Math.round(randomBetween(0.2, 0.85) * 100) / 100);
    setColor(copy.colors[Math.floor(Math.random() * copy.colors.length)].value);
  };

  return (
    <div ref={root} className="maker">
      <div className="lab__stage maker__stage">
        <svg className="maker__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <g className="maker__spin">
            <polygon
              ref={polygon}
              points={toPoints(current.current)}
              style={{ fill: color, transition: 'fill var(--dur-base) var(--ease-out)' }}
            />
          </g>
        </svg>
      </div>

      <div className="maker__controls">
        <div className="maker__range">
          <label htmlFor={`${id}-points`}>{copy.pointsLabel}</label>
          <input
            id={`${id}-points`}
            type="range"
            min={MIN_POINTS}
            max={MAX_POINTS}
            step={1}
            value={points}
            onChange={(e) => setPoints(Number(e.target.value))}
          />
          <output htmlFor={`${id}-points`}>{points}</output>
        </div>

        <div className="maker__range">
          <label htmlFor={`${id}-spiky`}>{copy.spikinessLabel}</label>
          <input
            id={`${id}-spiky`}
            type="range"
            min={0.05}
            max={0.9}
            step={0.01}
            value={spikiness}
            onChange={(e) => setSpikiness(Number(e.target.value))}
          />
          <output htmlFor={`${id}-spiky`}>{Math.round(spikiness * 100)}%</output>
        </div>

        <div className="maker__row">
          <fieldset className="maker__swatches">
            <legend className="visually-hidden">{copy.colorLabel}</legend>
            {copy.colors.map((c) => (
              <button
                key={c.value}
                type="button"
                className="maker__swatch"
                style={{ background: c.value }}
                aria-label={c.name}
                aria-pressed={color === c.value}
                onClick={() => setColor(c.value)}
              />
            ))}
          </fieldset>
          <button type="button" className="lab__button" onClick={randomize}>
            {copy.randomize}
          </button>
        </div>
      </div>
    </div>
  );
}
