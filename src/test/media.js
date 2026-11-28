/* ==========================================================================
   window.matchMedia mock with a controllable device state.
   Tests call setMedia({ reduce: true }) etc.; listeners fire like the real
   thing when a query's result changes.
   ========================================================================== */

const DEFAULTS = { reduce: false, fine: true, mobile: false };
export const media = { ...DEFAULTS };
const lists = new Set();

function evaluatePart(part) {
  const p = part.trim();
  if (p === 'all') return true;
  if (p === 'not all') return false;
  if (p === '(prefers-reduced-motion: reduce)') return media.reduce;
  if (p === '(prefers-reduced-motion: no-preference)') return !media.reduce;
  if (p === '(hover: hover)' || p === '(pointer: fine)') return media.fine;
  if (p.startsWith('(max-width')) return media.mobile;
  if (p.startsWith('(min-width')) return !media.mobile;
  return false;
}

export function evaluate(query) {
  return query.split(/\s+and\s+/).every(evaluatePart);
}

export function matchMedia(query) {
  const listeners = new Set();
  const list = {
    media: query,
    get matches() {
      return evaluate(query);
    },
    last: evaluate(query),
    onchange: null,
    addEventListener: (_type, cb) => listeners.add(cb),
    removeEventListener: (_type, cb) => listeners.delete(cb),
    addListener: (cb) => listeners.add(cb),
    removeListener: (cb) => listeners.delete(cb),
    dispatchEvent: () => true,
    listeners,
  };
  lists.add(list);
  return list;
}

/** Change the simulated device and fire change listeners whose result changed. */
export function setMedia(patch) {
  Object.assign(media, patch);
  lists.forEach((list) => {
    const now = evaluate(list.media);
    if (now !== list.last) {
      list.last = now;
      list.listeners.forEach((cb) => cb({ matches: now, media: list.media }));
    }
  });
}

export function resetMedia() {
  Object.assign(media, DEFAULTS);
  lists.forEach((list) => {
    list.last = evaluate(list.media);
  });
}
