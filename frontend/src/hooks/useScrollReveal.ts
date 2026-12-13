import { useEffect, useState, type RefObject } from 'react';

const REDUCED_MOTION_ALLOW_QUERY = '(prefers-reduced-motion: no-preference)';

/** Checks whether the user allows non-essential motion animations. */
export function allowsMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_ALLOW_QUERY).matches;
}

/** Checks native CSS scroll-driven animation support safely. */
export function supportsCssTimeline(kind: 'view' | 'scroll'): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  if (kind === 'view') {
    return CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  }
  return CSS.supports('animation-timeline', 'scroll()');
}

/**
 * Progressive on-scroll reveal hook. Uses native CSS `view()` timelines where
 * supported and falls back to a one-shot IntersectionObserver when motion is
 * permitted, ensuring elements remain visible if reduced motion is active or
 * observer support is unavailable.
 */
export function useScrollReveal<T extends HTMLElement>(ref: RefObject<T | null>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (!allowsMotion() || supportsCssTimeline('view') || typeof IntersectionObserver === 'undefined') {
      element.removeAttribute('data-scroll-reveal');
      return;
    }

    element.setAttribute('data-scroll-reveal', 'pending');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            element.setAttribute('data-scroll-reveal', 'visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -24px 0px',
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}

/**
 * Tracks scrolled header elevation and drives the progress bar transform in
 * browsers that do not support CSS `animation-timeline: scroll()`.
 */
export function useScrollProgress(barRef: RefObject<HTMLDivElement | null>): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const useJsProgress = allowsMotion() && !supportsCssTimeline('scroll');

    function updateOnScroll() {
      setIsScrolled(window.scrollY > 12);

      const bar = barRef.current;
      if (!bar || !useJsProgress) return;

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    }

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateOnScroll);
  }, [barRef]);

  return isScrolled;
}
