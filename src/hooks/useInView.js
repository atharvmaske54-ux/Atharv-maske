import { useEffect, useState } from 'react';

/**
 * True while the element is on screen (with a little margin).
 * Used by the lab experiments to pause their animations off screen.
 */
export function useInView(ref, rootMargin = '100px') {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
