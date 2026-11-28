/* ==========================================================================
   Stand-in for src/lib/gsap.js in tests. It records what our code asks GSAP
   to do instead of animating, so tests check our logic, not GSAP's.
   • gsap.matchMedia() runs a block only when its query matches (via the
     window.matchMedia mock), and revert() runs the block's cleanup.
   • gsap.to(..., { onComplete }) calls onComplete right away (final state).
   • Timelines record their vars and .call() callbacks so tests can run them.
   ========================================================================== */
import { useLayoutEffect } from 'react';
import { vi } from 'vitest';

export const recorded = { timelines: [], triggers: [], quick: [] };

const tween = (targets, vars = {}) => ({
  targets,
  vars,
  kill: vi.fn(),
  paused: vi.fn(),
  play: vi.fn(),
  isActive: () => false,
  timeScale: vi.fn(),
  totalTime: vi.fn(),
  duration: () => 1,
});

function timeline(vars = {}) {
  const tl = { ...tween(null, vars), steps: [], calls: [] };
  const step = (kind) => (...args) => {
    tl.steps.push({ kind, args });
    return tl;
  };
  tl.to = step('to');
  tl.from = step('from');
  tl.fromTo = step('fromTo');
  tl.set = step('set');
  tl.call = (fn, params, position) => {
    tl.calls.push({ fn, position });
    return tl;
  };
  tl.play = vi.fn(() => tl);
  recorded.timelines.push(tl);
  return tl;
}

function toArray(value, scope) {
  if (value == null) return [];
  if (typeof value === 'string') return [...(scope || document).querySelectorAll(value)];
  if (Array.isArray(value)) return value.flatMap((v) => toArray(v, scope));
  if (value instanceof NodeList) return [...value];
  return [value];
}

function matchMedia() {
  const cleanups = [];
  return {
    add(condition, fn) {
      let result;
      if (typeof condition === 'string') {
        if (!window.matchMedia(condition).matches) return;
        result = fn({ conditions: {} });
      } else {
        const conditions = {};
        Object.entries(condition).forEach(([key, query]) => {
          conditions[key] = window.matchMedia(query).matches;
        });
        result = fn({ conditions });
      }
      if (typeof result === 'function') cleanups.push(result);
    },
    revert() {
      cleanups.splice(0).forEach((fn) => fn());
    },
  };
}

const store = new WeakMap(); // element -> { x, y, ... } set by quickTo / set

export const gsap = {
  registerPlugin: vi.fn(),
  defaults: vi.fn(),
  matchMedia: vi.fn(matchMedia),
  timeline: vi.fn(timeline),
  to: vi.fn((targets, vars = {}) => {
    vars.onComplete?.();
    return tween(targets, vars);
  }),
  from: vi.fn((targets, vars) => tween(targets, vars)),
  fromTo: vi.fn((targets, fromVars, toVars) => tween(targets, toVars)),
  set: vi.fn((targets, vars) => tween(targets, vars)),
  quickTo: vi.fn((target, prop) => {
    const fn = vi.fn((value) => {
      const values = store.get(target) || {};
      values[prop] = value;
      store.set(target, values);
    });
    recorded.quick.push({ target, prop, fn });
    return fn;
  }),
  quickSetter: vi.fn(() => vi.fn()),
  killTweensOf: vi.fn(),
  getProperty: vi.fn((target, prop) => store.get(target)?.[prop] ?? 0),
  getTweensOf: vi.fn(() => []),
  context: vi.fn(() => ({ revert: vi.fn(), add: vi.fn() })),
  ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  utils: {
    toArray,
    clamp: (min, max, v) => Math.min(max, Math.max(min, v)),
  },
};

export const ScrollTrigger = {
  create: vi.fn((config) => {
    const trigger = { ...config, kill: vi.fn(), isActive: false };
    recorded.triggers.push(trigger);
    return trigger;
  }),
  refresh: vi.fn(),
  update: vi.fn(),
  getAll: vi.fn(() => []),
};

export const SplitText = { create: vi.fn(() => ({ revert: vi.fn() })) };
export const Flip = { getState: vi.fn(), from: vi.fn(), to: vi.fn() };

/* useGSAP: runs the callback as a layout effect with the given dependencies
   and runs its returned cleanup, like the real hook. */
export function useGSAP(callbackOrConfig, maybeConfig) {
  const callback = typeof callbackOrConfig === 'function' ? callbackOrConfig : null;
  const config = (callback ? maybeConfig : callbackOrConfig) || {};
  const deps = Array.isArray(config) ? config : config.dependencies || [];
  useLayoutEffect(() => {
    if (!callback) return undefined;
    const cleanup = callback();
    return typeof cleanup === 'function' ? cleanup : undefined;
  }, deps);
  return { contextSafe: (fn) => fn, context: {} };
}

export function resetRecorded() {
  recorded.timelines.length = 0;
  recorded.triggers.length = 0;
  recorded.quick.length = 0;
}
