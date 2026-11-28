import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { setMedia } from '../test/media';
import { setMotionEnabled } from '../lib/motion';
import { useReducedMotion } from './useReducedMotion';

describe('useReducedMotion', () => {
  it('is false when the device allows motion', () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  it('is true when the device asks for reduced motion', () => {
    setMedia({ reduce: true });
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it('updates live when the device setting changes', () => {
    const { result } = renderHook(() => useReducedMotion());
    act(() => setMedia({ reduce: true }));
    expect(result.current).toBe(true);
    act(() => setMedia({ reduce: false }));
    expect(result.current).toBe(false);
  });

  it('updates live when the footer toggle changes', () => {
    const { result } = renderHook(() => useReducedMotion());
    act(() => setMotionEnabled(false));
    expect(result.current).toBe(true);
    act(() => setMotionEnabled(true));
    expect(result.current).toBe(false);
  });

  it('assumes motion is allowed when rendered on a server', () => {
    function Probe() {
      return createElement('span', null, String(useReducedMotion()));
    }
    expect(renderToString(createElement(Probe))).toContain('false');
  });
});
