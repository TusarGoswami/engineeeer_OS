import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Reusable accessible dialog focus hook:
 * - Moves initial focus inside the open container
 * - Traps Tab / Shift+Tab navigation cleanly inside open dialogs/drawers
 * - Handles Escape dismissal and body scroll locking
 * - Restores focus back to the opener control on close
 */
export function useFocusTrap({
  isOpen,
  containerRef,
  onClose,
  initialFocusRef = null,
  lockScroll = true,
  restoreFocus = true,
}) {
  const previousFocusedRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusedRef.current =
      typeof document !== 'undefined' ? document.activeElement : null;

    let previousOverflow = '';
    if (lockScroll && typeof document !== 'undefined') {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }

    const focusTimer = window.setTimeout(() => {
      const root = containerRef?.current;
      if (!root) return;

      if (initialFocusRef?.current) {
        initialFocusRef.current.focus?.();
        return;
      }

      if (root.contains(document.activeElement)) return;

      const focusables = root.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus?.();
      } else {
        root.focus?.();
      }
    }, 0);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.();
        return;
      }

      if (e.key !== 'Tab') return;
      const root = containerRef?.current;
      if (!root) return;

      const focusables = Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getAttribute('aria-hidden') !== 'true'
      );

      if (focusables.length === 0) {
        e.preventDefault();
        root.focus?.();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !root.contains(active)) {
          e.preventDefault();
          last.focus?.();
        }
      } else if (active === last || !root.contains(active)) {
        e.preventDefault();
        first.focus?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (lockScroll && typeof document !== 'undefined') {
        document.body.style.overflow = previousOverflow;
      }
      if (
        restoreFocus &&
        previousFocusedRef.current &&
        typeof document !== 'undefined' &&
        document.contains(previousFocusedRef.current)
      ) {
        previousFocusedRef.current.focus?.();
      }
    };
  }, [isOpen, containerRef, initialFocusRef, lockScroll, restoreFocus]);
}

export default useFocusTrap;

