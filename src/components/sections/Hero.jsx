/* ==========================================================================
   HERO — burnt orange, groovy lettering, the sun, the starburst and you.

   Motion:
   • Load: the sun rises once and then stays put. Letters pop up, the star
     spins in, and your portrait builds itself out of ASCII characters
     before settling into the real photo.
   • Scroll down: the photo turns into ASCII and the characters crumble
     downward. Scroll up and they fly back and reassemble into the photo.
   ========================================================================== */
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import WarpText from '../ui/WarpText';
import Starburst from '../ui/Starburst';
import { navLinks, profile } from '../../data/content';
import portrait from '../../assets/images/hero-portrait.webp';
import './Hero.css';

const PORTRAIT_W = 665;
const PORTRAIT_H = 1006;

/* ---- ASCII settings ------------------------------------------------------ */
const ASCII = {
  // Light to dense. Dense characters go where the photo has strong contrast.
  ramp: ' .,:;-=+*cxoO#%@',
  inkDark: [16, 16, 16],      // soft black
  inkLight: [230, 213, 189],  // warm ivory
  tones: 10,                  // color steps (fewer = faster drawing)
  fade: [0.02, 0.09],         // scroll range where photo → ASCII
  crumble: [0.09, 0.9],       // scroll range where characters fall apart
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, t) => Math.round(a + (b - a) * t);

/* Reads the photo into a grid of characters ("particles"). */
function buildParticles(image, cssW, cssH) {
  const fontSize = cssW < 420 ? 6.5 : cssW < 700 ? 8 : 9;
  const cellW = fontSize * 0.62;
  const cellH = fontSize * 1.02;
  const cols = Math.max(1, Math.floor(cssW / cellW));
  const rows = Math.max(1, Math.floor(cssH / cellH));

  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(image, 0, 0, cols, rows);
  const { data } = sctx.getImageData(0, 0, cols, rows);

  const buckets = Array.from({ length: ASCII.tones }, () => []);
  const last = ASCII.ramp.length - 1;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = (r * cols + c) * 4;
      const alpha = data[i + 3] / 255;
      if (alpha < 0.35) continue;

      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      // Strong blacks and strong whites get dense characters; mid-greys get light ones.
      const strength = clamp01(Math.abs(lum - 0.5) * 2 * 0.75 + alpha * 0.35);
      const char = ASCII.ramp[Math.max(2, Math.round(strength * last))];
      const tone = Math.min(ASCII.tones - 1, Math.floor(lum * ASCII.tones));

      const homeY = r * cellH + cellH * 0.8;
      buckets[tone].push({
        char,
        hx: c * cellW,
        hy: homeY,
        // Each character gets its own way of falling.
        driftX: (Math.random() * 2 - 1) * 0.45,
        fall: 0.55 + Math.random() * 0.9,
        spin: (Math.random() * 2 - 1) * 2.4,
        // Lower characters let go first, so the figure crumbles from the feet up.
        delay: Math.random() * 0.32 + (1 - homeY / cssH) * 0.28,
      });
    }
  }

  const colors = buckets.map((_, t) => {
    const k = (t + 0.5) / ASCII.tones;
    return `rgb(${mix(ASCII.inkDark[0], ASCII.inkLight[0], k)} ${mix(ASCII.inkDark[1], ASCII.inkLight[1], k)} ${mix(ASCII.inkDark[2], ASCII.inkLight[2], k)})`;
  });

  return { buckets, colors, fontSize };
}

/* Draws the characters. scatter: 0 = assembled photo, 1 = fully fallen apart. */
function drawParticles(ctx, field, cssW, cssH, dpr, scatter, visibility) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (!field || visibility <= 0.001) return;

  ctx.font = `700 ${field.fontSize}px 'Space Mono', ui-monospace, monospace`;
  ctx.textBaseline = 'alphabetic';

  const fallTime = 0.4; // how long each character takes to fall once released

  for (let b = 0; b < field.buckets.length; b += 1) {
    const bucket = field.buckets[b];
    if (!bucket.length) continue;
    ctx.fillStyle = field.colors[b];

    for (let i = 0; i < bucket.length; i += 1) {
      const p = bucket[i];
      const t = clamp01((scatter - p.delay) / fallTime);

      if (t === 0) {
        ctx.globalAlpha = visibility;
        ctx.setTransform(dpr, 0, 0, dpr, p.hx * dpr, p.hy * dpr);
        ctx.fillText(p.char, 0, 0);
        continue;
      }

      const e = t * t; // accelerates, like gravity
      const alpha = visibility * (1 - e);
      if (alpha < 0.02) continue;

      const x = p.hx + p.driftX * e * cssW;
      const y = p.hy + p.fall * e * cssH * 0.85;
      const a = p.spin * e;
      const cos = Math.cos(a) * dpr;
      const sin = Math.sin(a) * dpr;

      ctx.globalAlpha = alpha;
      ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
      ctx.fillText(p.char, 0, 0);
    }
  }
  ctx.globalAlpha = 1;
}

export default function Hero() {
  const root = useRef(null);
  const photoRef = useRef(null);
  const canvasRef = useRef(null);
  // Shared animation state, read by the canvas on every frame.
  const ascii = useRef({ field: null, intro: 0, scroll: 0, ready: false, draw: () => {} });
  const { scrollTo } = useSmoothScroll();

  /* ---- ASCII engine: load photo, build the grid, redraw on resize -------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const photo = photoRef.current;
    if (!canvas || !photo) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.display = 'none';
      photo.style.opacity = '1'; // reduced motion: just the photo, no effect
      return undefined;
    }

    const ctx = canvas.getContext('2d');
    const state = ascii.current;
    const source = new Image();
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let frame = 0;
    let cancelled = false;

    const render = () => {
      frame = 0;
      const { intro, scroll } = state;
      // While intro or scroll is active, ASCII shows and the photo hides.
      const fadeIn = clamp01((scroll - ASCII.fade[0]) / (ASCII.fade[1] - ASCII.fade[0]));
      const visibility = Math.max(fadeIn, intro > 0 ? 1 : 0);
      const crumble = clamp01((scroll - ASCII.crumble[0]) / (ASCII.crumble[1] - ASCII.crumble[0]));
      const scatter = Math.max(crumble, intro);

      photo.style.opacity = String(1 - visibility);
      drawParticles(ctx, state.field, cssW, cssH, dpr, scatter, visibility);
    };

    state.draw = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const rebuild = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !source.complete) return;
      // Skip if the size hasn't really changed (avoids pointless rebuilds).
      if (state.field && Math.abs(rect.width - cssW) < 1) return;
      cssW = rect.width;
      cssH = rect.width * (PORTRAIT_H / PORTRAIT_W);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      state.field = buildParticles(source, cssW, cssH);
      state.ready = true;
      state.draw();
    };

    const observer = new ResizeObserver(rebuild);

    source.src = portrait;
    Promise.all([source.decode(), document.fonts?.ready]).then(() => {
      if (cancelled) return;
      rebuild();
      observer.observe(canvas);
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      state.draw = () => {};
    };
  }, []);

  /* ---- GSAP: entrance + scroll ------------------------------------------- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const state = ascii.current;

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Portrait starts scattered so it can assemble on load.
        state.intro = 1;
        state.draw();

        const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });
        intro
          // The sun rises once into place. After this it never moves again.
          .fromTo(
            '.hero__sun',
            { yPercent: 70, scale: 0.55, opacity: 0 },
            { yPercent: 0, scale: 1, opacity: 1, duration: 1.8, ease: 'power4.out', transformOrigin: '50% 100%' },
          )
          .from('.hero__line--lead .warp__inner', { yPercent: 110, duration: 1.1, stagger: 0.035 }, 0.3)
          .from('.hero__line--main .warp__inner', { yPercent: 115, duration: 1.3, stagger: 0.045 }, 0.45)
          // ASCII characters fly up from below and lock into your portrait.
          .to(state, { intro: 0, duration: 1.9, ease: 'power3.out', onUpdate: () => state.draw() }, 0.55)
          .from('.hero__star', { rotate: -220, scale: 0, duration: 1.6, ease: 'back.out(1.6)' }, 0.8)
          .from('.hero__bar > *, .hero__tag, .hero__intro, .hero__cue', { opacity: 0, y: 14, duration: 0.9, stagger: 0.06 }, 1.1);

        // Scroll position drives the ASCII crumble directly. Lenis makes it smooth,
        // and because it follows the scroll exactly, scrolling up rebuilds the photo.
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (self) => {
            state.scroll = self.progress;
            state.draw();
          },
        });

        // The star keeps turning; the lettering drifts up slightly for depth.
        // The sun has no scroll animation, so it stays fixed in place.
        const scroll = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.hero__star-spin', { rotate: 200, ease: 'none', scrollTrigger: scroll });
        gsap.to('.hero__title', { yPercent: -14, ease: 'none', scrollTrigger: scroll });

        return () => {
          state.intro = 0;
          state.scroll = 0;
          state.draw();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const onNav = (event, href) => {
    event.preventDefault();
    scrollTo(href);
  };

  return (
    <section ref={root} className="hero" id="top" aria-labelledby="hero-title">
      <header className="hero__bar container">
        <a href="#top" className="hero__brand" onClick={(e) => onNav(e, 0)}>
          {profile.firstName}
        </a>
        <nav aria-label="Main">
          <ul className="hero__nav">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={(e) => onNav(e, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="hero__stage">
        <div className="hero__sun" aria-hidden="true" />

        <h1 id="hero-title" className="hero__title">
          <span className="visually-hidden">
            Beyond the interface. {profile.name}, {profile.role}.
          </span>
          <WarpText text="Beyond The" shape="rise" className="hero__line hero__line--lead" />
          <WarpText text="Interface." shape="swell" className="hero__line hero__line--main" />
        </h1>

        <div className="hero__star" aria-hidden="true">
          <Starburst className="hero__star-spin" />
        </div>

        {/* The real photo. It fades out while the ASCII version is showing. */}
        <img
          ref={photoRef}
          className="hero__portrait"
          src={portrait}
          alt=""
          width={PORTRAIT_W}
          height={PORTRAIT_H}
          fetchpriority="high"
          decoding="async"
          style={{ opacity: 0 }}
        />
        {/* The ASCII version: same size and position as the photo. */}
        <canvas
          ref={canvasRef}
          className="hero__portrait"
          width={PORTRAIT_W}
          height={PORTRAIT_H}
          aria-hidden="true"
          // Locked shape: changing the canvas resolution must never change its size.
          style={{ filter: 'none', aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}` }}
        />

        <p className="hero__tag">
          Design.
          <br />
          Build.
          <br />
          Innovate.
        </p>

        <div className="hero__intro">
          <p>{profile.intro}</p>
          <p className="hero__role">{profile.name}, {profile.location}</p>
        </div>

        <a href="#about" className="hero__cue" onClick={(e) => onNav(e, '#about')}>
          Scroll
          <span className="hero__cue-line" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
