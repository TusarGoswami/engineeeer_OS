import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './useRevealOnScroll.js';

/**
 * Updates `--p` (`0..1`) CSS custom property on the referenced element using a passive rAF loop
 * strictly on desktop/tablet viewports (`>= 768px`) when reduced motion is not enabled.
 */
export function useScrollParallax(minWidthPx = 768) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined' || prefersReducedMotion()) {
      if (node) node.style.setProperty('--p', '0');
      return undefined;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      if (window.innerWidth < minWidthPx) {
        node.style.setProperty('--p', '0');
        return;
      }

      const rect = node.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      const raw = (viewportH - rect.top) / (viewportH + rect.height);
      const clamped = Math.max(0, Math.min(1, raw));
      node.style.setProperty('--p', clamped.toFixed(4));
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [minWidthPx]);

  return ref;
}

export default useScrollParallax;

