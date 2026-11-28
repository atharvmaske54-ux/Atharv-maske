import { useSyncExternalStore } from 'react';
import { isMotionOff, subscribeMotion } from '../lib/motion';

/**
 * True when animations are off: either the device asks for reduced motion
 * (and the visitor hasn't chosen otherwise) or the footer toggle is off.
 * Updates live when either changes. See src/lib/motion.js.
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, isMotionOff, () => false);
}
