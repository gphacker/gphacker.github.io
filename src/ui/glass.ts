import { prefersReducedMotion } from './motion';

const TILT_DEGREES = 6;

function canHover(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches;
}

/** Moves the specular highlight on every .glass panel to follow the cursor. */
function attachCursorLight(root: ParentNode): void {
  let frame = 0;
  let lastEvent: PointerEvent | null = null;
  document.addEventListener('pointermove', (event) => {
    lastEvent = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!lastEvent) return;
      const { clientX, clientY } = lastEvent;
      root.querySelectorAll<HTMLElement>('.glass').forEach((panel) => {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', `${clientX - r.left}px`);
        panel.style.setProperty('--my', `${clientY - r.top}px`);
      });
    });
  });
}

/**
 * Tilts `target` toward the pointer while it moves over `area` (x, y in −0.5…0.5 across the area).
 * Off on touch-only devices and under reduced motion.
 */
export function attachTilt(area: HTMLElement, apply: (x: number, y: number) => string, reset = '', target: HTMLElement = area): void {
  if (!canHover() || prefersReducedMotion()) return;
  area.addEventListener('pointermove', (event) => {
    const r = area.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    target.style.transform = apply(x, y);
  });
  area.addEventListener('pointerleave', () => {
    target.style.transform = reset;
  });
}

/** Cursor light on all glass; gentle tilt on .tilt cards (pointer devices, motion allowed). */
export function attachGlass(root: ParentNode): void {
  if (!canHover()) return;
  attachCursorLight(root);
  root.querySelectorAll<HTMLElement>('.tilt').forEach((card) =>
    attachTilt(card, (x, y) => `perspective(900px) rotateY(${x * TILT_DEGREES}deg) rotateX(${-y * TILT_DEGREES}deg)`),
  );
}
