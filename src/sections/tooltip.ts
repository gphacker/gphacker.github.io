const EDGE_PX = 8;

/** Keeps an open proof bubble inside the viewport by shifting it sideways. */
function keepOnScreen(tile: HTMLElement): void {
  const proof = tile.querySelector<HTMLElement>('.proof');
  if (!proof) return;
  proof.style.setProperty('--shift', '0px');
  const box = proof.getBoundingClientRect();
  const right = window.innerWidth - EDGE_PX;
  const shift = box.left < EDGE_PX ? EDGE_PX - box.left : box.right > right ? right - box.right : 0;
  proof.style.setProperty('--shift', `${Math.round(shift)}px`);
}

/**
 * Skill proof bubbles: hover (CSS), focus and tap open one at a time; Escape or a tap elsewhere
 * closes it. Returns a cleanup.
 */
export function attachTooltips(root: HTMLElement): () => void {
  const tiles = (): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('.ico')];
  const close = (): void => tiles().forEach((t) => t.classList.remove('open'));
  const open = (tile: HTMLElement): void => {
    tiles().forEach((t) => t.classList.toggle('open', t === tile));
    keepOnScreen(tile);
  };

  // A mouse or touch press focuses the tile before its click; only keyboard focus opens on focus,
  // so the click that follows can toggle cleanly.
  let pressing = false;
  const onPointerDown = (): void => {
    pressing = true;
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
