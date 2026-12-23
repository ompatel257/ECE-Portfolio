import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';

export const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TACTILE_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Tracks pointer coordinates inside an element using a cached DOMRect and writes
 * `--mx-px` / `--my-px` pixel offsets inside `requestAnimationFrame` — zero
 * React state updates and zero synchronous layout reads on `pointermove`.
 */
export function usePointerSheen<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const isHoveredRef = useRef(false);
  const coordsRef = useRef<{ x: number; y: number }>({ x: -420, y: -420 });

  const flush = useCallback(() => {
    rafRef.current = null;
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--mx-px', `${coordsRef.current.x.toFixed(1)}px`);
    el.style.setProperty('--my-px', `${coordsRef.current.y.toFixed(1)}px`);
  }, []);

  const invalidateRect = useCallback(() => {
    rectRef.current = null;
  }, []);

  const onPointerEnter = useCallback((e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    isHoveredRef.current = true;
    const rect = el.getBoundingClientRect();
    rectRef.current = rect;
    coordsRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(flush);
    }
  }, [flush]);

  const onPointerMove = useCallback(
    (e: PointerEvent<T>) => {
      const el = ref.current;
      if (!el) return;
      isHoveredRef.current = true;
      let rect = rectRef.current;
      if (!rect) {
        rect = el.getBoundingClientRect();
        rectRef.current = rect;
      }
      if (rect.width <= 0 || rect.height <= 0) return;
      coordsRef.current = {
        x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
        y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
      };
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flush);
      }
    },
    [flush]
  );

  const onPointerLeave = useCallback(() => {
    isHoveredRef.current = false;
    rectRef.current = null;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = ref.current;
    if (el) {
      el.style.removeProperty('--mx-px');
      el.style.removeProperty('--my-px');
    }
  }, []);

  useEffect(() => {
    const onScrollOrResize = () => {
      if (isHoveredRef.current || rectRef.current !== null) {
        invalidateRect();
      }
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [invalidateRect]);

  return { ref, onPointerEnter, onPointerMove, onPointerLeave };
}

/**
 * Returns `true` only when the target element intersects the viewport,
 * the document tab is visible, and the user has not requested reduced motion.
 */
export function useVisibilityGate<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T | null>,
  rootMargin = '80px'
): boolean {
  const [isVisible, setIsVisible] = useState(false);
  const [isTabActive, setIsTabActive] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const onVisibility = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq?.addEventListener?.('change', onMotionChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mq?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(Boolean(entry?.isIntersecting));
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return isVisible && isTabActive && !reduced;
}

/**
 * Smoothly counts from 0 to `target` via `requestAnimationFrame` with cubic ease-out.
 * Jumps straight to `target` when `prefers-reduced-motion` is enabled.
 */
export function useCountUp(target: number, durationMs = 700): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion() || durationMs <= 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}
