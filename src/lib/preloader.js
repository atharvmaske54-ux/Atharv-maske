/* ==========================================================================
   PRELOADER SIGNAL
   Decides once per page load whether the preloader runs, and lets other
   components (the hero intro) wait for it to finish.
   ========================================================================== */

import { isMotionOff } from './motion';

export const PRELOADER_DONE = 'preloader:done';
const SEEN_KEY = 'preloader-seen';

let shouldShow = null; // decided once, so React StrictMode remounts agree
let done = false;

function readSeen() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/** True on the first visit in this browser session, unless reduced motion is on. */
export function shouldShowPreloader() {
  if (shouldShow === null) {
    shouldShow = !isMotionOff() && !readSeen();
    if (!shouldShow) done = true;
  }
  // Once it has run, a remount (e.g. toggling animations) never shows it again.
  return shouldShow && !done;
}

/** Called by the preloader when the overlay starts leaving (or on failure). */
export function markPreloaderDone() {
  if (done) return;
  done = true;
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* storage blocked: the preloader simply shows again next time */
  }
  window.dispatchEvent(new Event(PRELOADER_DONE));
}

/** Runs callback now if the preloader is skipped or finished, otherwise when it finishes. */
export function onPreloaderDone(callback) {
  shouldShowPreloader();
  if (done) {
    callback();
    return () => {};
  }
  const handler = () => callback();
  window.addEventListener(PRELOADER_DONE, handler, { once: true });
  return () => window.removeEventListener(PRELOADER_DONE, handler);
}
