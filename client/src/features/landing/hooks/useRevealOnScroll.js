import { useEffect, useRef, useState } from 'react';

/**
 * Checks whether the visitor prefers reduced motion or runs in a non-browser test environment.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Single-fire IntersectionObserver reveal hook returning `{ ref, isVisible }`.
 * Immediately reveals content when reduced motion is active or IntersectionObserver is unsupported.
 */
export function useRevealOnScroll(options = {}) {
  const { threshold = 0.15, rootMargin = '0px 0px -8% 0px', once = true } = options;
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(
    () =>
      prefersReducedMotion() ||
      typeof window === 'undefined' ||
      typeof window.IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (isVisible && once) return undefined;
    if (prefersReducedMotion() || typeof window.IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }

    const node = ref.current;
    if (!node) return undefined;

    const observer = new window.IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once, isVisible]);

  return { ref, isVisible };
}

export default useRevealOnScroll;

