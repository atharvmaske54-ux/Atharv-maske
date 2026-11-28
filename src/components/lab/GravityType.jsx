/* ==========================================================================
   GRAVITY TYPE — tap or click to drop letters. They fall, bounce on the
   floor, knock into each other and pile up. Simple hand-written physics on
   a canvas: gravity, bouncy floor and walls, and round letters that push
   each other apart. The loop runs only while the card is on screen.
   Reduced motion: each drop lands instantly in its resting spot, and the
   card starts with a small, still pile as a preview.
   ========================================================================== */
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { useInView } from '../../hooks/useInView';
import { labSection } from '../../data/content';

const copy = labSection.experiments.gravity;
const MAX_LETTERS = 140;
const STEP = 1 / 120;        // fixed physics step (seconds)
const BOUNCE = 0.42;         // how much speed survives a floor bounce
const FRICTION = 0.86;       // sideways slowdown on each floor touch
const PREVIEW_COUNT = 16;    // still pile for reduced motion

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createWorld() {
  return { letters: [], w: 0, h: 0, dpr: 1, colors: ['', ''] }; // filled from the CSS color tokens on mount
}

function addLetter(world, x, y) {
  const size = Math.max(22, world.w * (0.09 + Math.random() * 0.06));
  world.letters.push({
    char: copy.chars[Math.floor(Math.random() * copy.chars.length)],
    size,
    r: size * 0.42,
    x,
    y,
    vx: (Math.random() * 2 - 1) * world.w * 0.4,
    vy: -world.h * 0.15,
    a: (Math.random() * 2 - 1) * 0.6,
    va: (Math.random() * 2 - 1) * 6,
    color: world.colors[Math.random() < 0.7 ? 0 : 1],
  });
  if (world.letters.length > MAX_LETTERS) world.letters.shift();
}

function step(world, dt) {
  const { letters, w, h } = world;
  const gravity = h * 3.2;

  for (const p of letters) {
    p.vy += gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a += p.va * dt;

    if (p.y + p.r > h) {
      p.y = h - p.r;
      p.vy = Math.abs(p.vy) < 40 ? 0 : -p.vy * BOUNCE;
      p.vx *= FRICTION;
      p.va *= 0.7;
    }
    if (p.x - p.r < 0) {
      p.x = p.r;
      p.vx = Math.abs(p.vx) * BOUNCE;
    } else if (p.x + p.r > w) {
      p.x = w - p.r;
      p.vx = -Math.abs(p.vx) * BOUNCE;
    }
  }

  // Letters are treated as circles that push each other apart.
  for (let i = 0; i < letters.length; i += 1) {
    const a = letters[i];
    for (let j = i + 1; j < letters.length; j += 1) {
      const b = letters[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = a.r + b.r;
      const distSq = dx * dx + dy * dy;
      if (distSq >= min * min || distSq === 0) continue;

      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;

      // Soak up speed along the hit, so piles settle instead of jittering.
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const impulse = rel * 0.6;
        a.vx += impulse * nx;
        a.vy += impulse * ny;
        b.vx -= impulse * nx;
        b.vy -= impulse * ny;
        a.va *= 0.9;
        b.va *= 0.9;
      }
    }
  }

  for (const p of letters) {
    p.vx *= 0.999;
    p.va *= 0.995;
  }
}

function draw(ctx, world) {
  const { letters, w, h, dpr } = world;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of letters) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.font = `400 ${p.size}px Shrikhand, Georgia, serif`;
    ctx.fillStyle = p.color;
    ctx.fillText(p.char, 0, p.size * 0.06);
    ctx.restore();
  }
}

/* Runs the physics until everything has (nearly) stopped. */
function settle(world, steps = 600) {
  for (let i = 0; i < steps; i += 1) step(world, STEP);
  for (const p of world.letters) {
    p.vx = 0;
    p.vy = 0;
    p.va = 0;
  }
}

export default function GravityType() {
  const root = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const world = useRef(createWorld());
  const [count, setCount] = useState(0);
  const inView = useInView(root);

  const redraw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) draw(ctx, world.current);
  }, []);

  // Size the canvas to its box, sharp on retina screens.
  useEffect(() => {
    const canvas = canvasRef.current;
    const state = world.current;
    const styles = getComputedStyle(canvas);
    state.colors = [styles.getPropertyValue('--c-ivory').trim(), styles.getPropertyValue('--c-orange').trim()];

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      state.w = box.width;
      state.h = box.height;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * state.dpr);
      canvas.height = Math.round(box.height * state.dpr);
      if (reducedMotion()) settle(state, 200);
      redraw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // Reduced motion preview: a small pile that's already settled.
    document.fonts?.load('400 32px Shrikhand').finally(() => {
      resize();
      if (reducedMotion() && state.letters.length === 0 && state.w) {
        for (let i = 0; i < PREVIEW_COUNT; i += 1) {
          addLetter(state, state.w * (0.1 + Math.random() * 0.8), state.h * (Math.random() * 0.5));
        }
        settle(state);
        setCount(state.letters.length);
        redraw();
      }
    });

    return () => observer.disconnect();
  }, [redraw]);

  // Physics loop: only while on screen and motion is allowed.
  useEffect(() => {
    if (!inView || reducedMotion()) return undefined;
    let carry = 0;
    const tick = (_time, deltaMs) => {
      carry = Math.min(carry + deltaMs / 1000, 0.1); // never try to catch up too much
      while (carry >= STEP) {
        step(world.current, STEP);
        carry -= STEP;
      }
      redraw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [inView, redraw]);

  const drop = (x, y) => {
    const state = world.current;
    if (!state.w) return;
    addLetter(state, x, y);
    if (reducedMotion()) {
      settle(state);
      redraw();
    }
    setCount(state.letters.length);
  };

  const onPointerDown = (event) => {
    const box = stageRef.current.getBoundingClientRect();
    drop(event.clientX - box.left, Math.min(event.clientY - box.top, box.height * 0.6));
  };

  const onKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    const state = world.current;
    drop(state.w * (0.15 + Math.random() * 0.7), state.h * 0.1);
  };

  const clear = () => {
    world.current.letters = [];
    setCount(0);
    redraw();
  };

  return (
    <div ref={root} className="gravity">
      <div
        ref={stageRef}
        className="lab__stage gravity__stage"
        role="button"
        tabIndex={0}
        aria-label={copy.hint}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      >
        <canvas ref={canvasRef} className="gravity__canvas" aria-hidden="true" />
        {count === 0 && (
          <p className="gravity__hint" aria-hidden="true">
            {copy.hint}
          </p>
        )}
      </div>
      <div className="gravity__controls">
        <button type="button" className="lab__button" onClick={clear} disabled={count === 0}>
          {copy.clear}
        </button>
      </div>
    </div>
  );
}
