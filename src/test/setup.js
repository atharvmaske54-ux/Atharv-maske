/* ==========================================================================
   TEST SETUP — runs before every test file.
   jsdom is a browser without a screen: it lacks matchMedia, observers,
   canvas drawing, the clipboard and smooth scrolling, so they're mocked
   here. GSAP (src/lib/gsap.js) and Lenis are replaced by light stand-ins
   so tests check our own logic, not the animation libraries.
   ========================================================================== */
import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { matchMedia, resetMedia } from './media';
import { resetRecorded } from './gsapMock';

vi.mock('../lib/gsap', () => import('./gsapMock'));

vi.mock('lenis', () => {
  const instances = [];
  const Lenis = vi.fn(function createLenis(options) {
    this.options = options;
    this.on = vi.fn();
    this.raf = vi.fn();
    this.stop = vi.fn();
    this.start = vi.fn();
    this.scrollTo = vi.fn();
    this.destroy = vi.fn();
    instances.push(this);
  });
  Lenis.instances = instances;
  return { default: Lenis };
});

/* ---- Browser APIs jsdom doesn't have ------------------------------------ */
window.matchMedia = matchMedia;

class ObserverMock {
  constructor(callback) {
    this.callback = callback;
    ObserverMock.instances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
ObserverMock.instances = [];
window.IntersectionObserver = ObserverMock;
window.ResizeObserver = class extends ObserverMock {};

window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
window.cancelAnimationFrame = (id) => clearTimeout(id);

// A 2D context whose drawing calls are recorded; getImageData returns an
// all-transparent image unless a test supplies its own.
function createContext(canvas) {
  return {
    canvas,
    globalAlpha: 1,
    font: '',
    fillStyle: '',
    textBaseline: '',
    textAlign: '',
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillText: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    getImageData: vi.fn((x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })),
  };
}
HTMLCanvasElement.prototype.getContext = vi.fn(function getContext() {
  return createContext(this);
});

window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
document.execCommand = vi.fn(() => true);

function installClipboard() {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    writable: true,
    value: { writeText: vi.fn(() => Promise.resolve()) },
  });
}
installClipboard();

/* ---- Fresh state for every test ----------------------------------------- */
afterEach(async () => {
  cleanup();
  resetMedia();
  resetRecorded();
  vi.clearAllMocks();
  vi.useRealTimers();
  const { default: Lenis } = await import('lenis');
  Lenis.instances.length = 0;
  ObserverMock.instances.length = 0;
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.documentElement.className = '';
  document.body.innerHTML = '';
  installClipboard();
  document.execCommand = vi.fn(() => true);
});
