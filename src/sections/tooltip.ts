const EDGE_PX = 8;

/** How far to slide a bubble of `width` centred at `centre` so it stays `EDGE_PX` inside the viewport. */
export function proofShift(centre: number, width: number, viewport: number): number {
  const left = centre - width / 2;
  const right = centre + width / 2;
  if (left < EDGE_PX) return Math.round(EDGE_PX - left);
  if (right > viewport - EDGE_PX) return Math.round(viewport - EDGE_PX - right);
  return 0;
}

/**
 * Sets the bubble's shift before it shows, from the tile's centre and the bubble's set width, so an
 * unshifted bubble never widens the page (a phone would zoom out to fit it).
 */
function keepOnScreen(tile: HTMLElement): void {
  const proof = tile.querySelector<HTMLElement>('.proof');
  if (!proof) return;
  const box = tile.getBoundingClientRect();
  const width = parseFloat(getComputedStyle(proof).width) || 0;
  const shift = proofShift(box.left + box.width / 2, width, document.documentElement.clientWidth);
  proof.style.setProperty('--shift', `${shift}px`);
}

/**
 * Skill proof bubbles: hover (CSS), focus and tap open one at a time; Escape or a tap elsewhere
 * closes it. Returns a cleanup.
 */
export function attachTooltips(root: HTMLElement): () => void {
  const tiles = (): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('.ico')];
  const close = (): void => tiles().forEach((t) => t.classList.remove('open'));
  const open = (tile: HTMLElement): void => {
    keepOnScreen(tile);
    tiles().forEach((t) => t.classList.toggle('open', t === tile));
  };

  // A mouse or touch press focuses the tile before its click; only keyboard focus opens on focus,
  // so the click that follows can toggle cleanly.
  let pressing = false;
  // A press outside closes at once: iOS sends no click for taps on plain text or backgrounds.
  const onPointerDown = (e: Event): void => {
    pressing = true;
    if (!root.contains(e.target as Node | null)) close();
  };
  // A press that never becomes a click (a drag, a scroll) must not block keyboard focus later.
  const onPointerUp = (): void => {
    setTimeout(() => {
      pressing = false;
    }, 0);
  };
  const onClick = (e: MouseEvent): void => {
    pressing = false;
    const tile = (e.target as Element | null)?.closest<HTMLElement>('.ico');
    if (!tile || !root.contains(tile)) {
      close();
      return;
    }
    if (tile.classList.contains('open')) tile.classList.remove('open');
    else open(tile);
  };
  const onFocus = (e: FocusEvent): void => {
    const tile = (e.target as Element | null)?.closest<HTMLElement>('.ico');
    if (tile && !pressing) open(tile);
  };
  const onFocusOut = (e: FocusEvent): void => {
    if (!root.contains(e.relatedTarget as Node | null)) close();
  };
  // Hover opens by CSS alone; nudge the bubble on screen as the pointer arrives.
  const onOver = (e: PointerEvent): void => {
    const tile = (e.target as Element | null)?.closest<HTMLElement>('.ico');
    if (tile && e.pointerType === 'mouse') keepOnScreen(tile);
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') close();
  };

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('pointerup', onPointerUp, true);
  document.addEventListener('click', onClick);
  root.addEventListener('focusin', onFocus);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('pointerover', onOver);
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('pointerup', onPointerUp, true);
    document.removeEventListener('click', onClick);
    root.removeEventListener('focusin', onFocus);
    root.removeEventListener('focusout', onFocusOut);
    root.removeEventListener('pointerover', onOver);
    document.removeEventListener('keydown', onKey);
  };
}
