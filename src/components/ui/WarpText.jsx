/* ==========================================================================
   WARP TEXT — the groovy 70s lettering.
   Each letter gets its own height and lift, following a curve, so the word
   bends and swells like hand-painted retro type. The outer span holds the
   warp; the inner span is free for GSAP to animate on load.
   ========================================================================== */

// Curves that decide how each letter is shaped. t goes from 0 (first letter) to 1 (last).
const shapes = {
  // Swells in the middle and lifts like a wave: the big word.
  swell: (t) => ({
    scale: 0.78 + 0.5 * Math.sin(Math.PI * t),
    lift: 0.1 * Math.sin(Math.PI * t),
  }),
  // Grows taller and climbs toward the right: the smaller lead-in words.
  rise: (t) => ({
    scale: 0.86 + 0.3 * t,
    lift: 0.12 * t,
  }),
};

export default function WarpText({ text, shape = 'swell', className = '' }) {
  const letters = Array.from(text);
  const curve = shapes[shape];
  const last = Math.max(letters.length - 1, 1);

  return (
    <span className={`warp ${className}`} aria-hidden="true">
      {letters.map((char, i) => {
        const { scale, lift } = curve(i / last);
        return (
          <span
            key={`${char}-${i}`}
            className="warp__char"
            style={{ '--scale': scale.toFixed(3), '--lift': `${(-lift).toFixed(3)}em` }}
          >
            <span className="warp__inner">{char === ' ' ? '\u00A0' : char}</span>
          </span>
        );
      })}
    </span>
  );
}
