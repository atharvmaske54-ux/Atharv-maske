/* ==========================================================================
   MOTION SETTING — one place that decides whether the site animates.

   • Default: follows the device's "reduce motion" setting.
   • The footer "Animations: on / off" button overrides it, remembered in
     localStorage.
   • When motion is off, <html> gets the class "motion-off". CSS uses that
     class (instead of the prefers-reduced-motion media query), and GSAP
     uses MOTION_QUERY below, so both always agree.

   An inline script in index.html sets the class before the first paint, so
   there's no flash of animation for people who turned it off.
   ========================================================================== */

const STORAGE_KEY = 'animations'; // 'on' | 'off' | missing (follow the device)
const REDUCE = '(prefers-reduced-motion: reduce)';
const listeners = new Set();
let memory = null; // used when localStorage is blocked

function readStored() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'on' || value === 'off' ? value : memory;
  } catch {
    return memory;
  }
}

/** True when animations should be off. */
export function isMotionOff() {
  const stored = readStored();
  if (stored) return stored === 'off';
  return window.matchMedia(REDUCE).matches;
}

/**
 * Media query for gsap.matchMedia(): matches only when motion is allowed.
 * 'all' always matches and 'not all' never does. Read it when the effect
 * runs; the app remounts when the setting changes, so it's re-read then.
 */
export function motionQuery() {
  return isMotionOff() ? 'not all' : 'all';
}

function applyClass() {
  document.documentElement.classList.toggle('motion-off', isMotionOff());
}

function notify() {
  applyClass();
  listeners.forEach((fn) => fn());
}

/** Turns animations on or off and remembers the choice. */
export function setMotionEnabled(enabled) {
  memory = enabled ? 'on' : 'off';
  try {
    window.localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    /* storage blocked: the choice lasts until the page is reloaded */
  }
  notify();
}

/** Subscribe to changes (toggle or device setting). Returns unsubscribe. */
export function subscribeMotion(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

// Follow the device setting live while the visitor hasn't chosen.
if (typeof window !== 'undefined') {
  window.matchMedia(REDUCE).addEventListener('change', () => {
    if (!readStored()) notify();
  });
  applyClass();
}
