export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Calls cb once, the first time the element is at least `threshold` visible. */
export function onVisible(target: Element, cb: () => void, threshold = 0.4): void {
  if (typeof IntersectionObserver === 'undefined') {
    cb();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        cb();
      }
    },
    { threshold },
  );
  observer.observe(target);
}
