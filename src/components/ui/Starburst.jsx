/* A sharp 12-point starburst, drawn in code so it stays crisp at any size. */
const POINTS = 12;
const OUTER = 50;
const INNER = 21;

const path = Array.from({ length: POINTS * 2 }, (_, i) => {
  const r = i % 2 === 0 ? OUTER : INNER;
  const a = (Math.PI * i) / POINTS - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

export default function Starburst({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <polygon points={path} fill="currentColor" />
    </svg>
  );
}
