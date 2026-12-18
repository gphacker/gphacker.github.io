import { CLUSTERS, centreFade, clusterCentre, labelY, layoutPoints, nearest, queryLabel, type Point, type Size, type SpacePoint } from './space-math';

const MAX_DPR = 2;
const ENTRY_MS = 2600;
const WOBBLE_PX = 6;
const LINK_PX = 46;
const NAV_GAP = 40;
const RESIZE_DEBOUNCE_MS = 150;
const LABEL_FONT = '600 12px "JetBrains Mono", ui-monospace, monospace';
const QUERY_FONT = '600 11px "JetBrains Mono", ui-monospace, monospace';

interface Frame { readonly ctx: CanvasRenderingContext2D; readonly size: Size; readonly top: number; readonly points: readonly SpacePoint[] }

function positions(frame: Frame, now: number, start: number, reduced: boolean): Point[] {
  const t = reduced ? 1 : Math.min(1, (now - start) / ENTRY_MS);
  const ease = 1 - (1 - t) ** 3;
  const wobble = reduced ? 0 : WOBBLE_PX;
  return frame.points.map((p) => ({
    x: p.sx + (p.hx - p.sx) * ease + Math.sin(now / 1400 + p.phase) * wobble,
    y: p.sy + (p.hy - p.sy) * ease + Math.cos(now / 1700 + p.phase) * wobble,
  }));
}

function drawLinks(frame: Frame, at: readonly Point[]): void {
  const { ctx, points, size } = frame;
  ctx.lineWidth = 1;
  for (let i = 0; i < at.length; i++) {
    for (let j = i + 1; j < at.length; j++) {
      if (points[i]!.k !== points[j]!.k) continue;
      const d = Math.hypot(at[i]!.x - at[j]!.x, at[i]!.y - at[j]!.y);
      if (d > LINK_PX) continue;
      ctx.strokeStyle = `rgba(79,70,229,${(1 - d / LINK_PX) * 0.14 * centreFade(at[i]!, size)})`;
      ctx.beginPath();
      ctx.moveTo(at[i]!.x, at[i]!.y);
      ctx.lineTo(at[j]!.x, at[j]!.y);
      ctx.stroke();
    }
  }
}

function drawPoints(frame: Frame, at: readonly Point[]): void {
  const { ctx, points, size } = frame;
  at.forEach((q, i) => {
    const fade = centreFade(q, size);
    if (fade <= 0) return;
    ctx.globalAlpha = 0.6 * fade;
    ctx.fillStyle = CLUSTERS[points[i]!.k]!.color;
    ctx.beginPath();
    ctx.arc(q.x, q.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawLabels(frame: Frame, appear: number): void {
  const { ctx, size, top } = frame;
  const lift = Math.min(size.w, size.h) * 0.1;
  ctx.font = LABEL_FONT;
  ctx.textAlign = 'center';
  for (const cluster of CLUSTERS) {
    const c = clusterCentre(cluster, size, top);
    ctx.fillStyle = `rgba(14,22,48,${0.6 * centreFade(c, size) * appear})`;
    ctx.fillText(cluster.label, c.x, labelY(c.y, lift, top));
  }
}

function drawQuery(frame: Frame, at: readonly Point[], q: Point): void {
  const { ctx, points, size, top } = frame;
  const hits = nearest(at, q);
  for (const i of hits) {
    const color = CLUSTERS[points[i]!.k]!.color;
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.lineTo(at[i]!.x, at[i]!.y);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(at[i]!.x, at[i]!.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0e1630';
  ctx.beginPath();
  ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
  ctx.fill();
  const first = hits[0];
  if (first === undefined) return;
  const tip = `query → top-5 · nearest: ${CLUSTERS[points[first]!.k]!.label}`;
  ctx.font = QUERY_FONT;
  const spot = queryLabel(q, ctx.measureText(tip).width, size, top);
  ctx.textAlign = spot.align;
  ctx.fillText(tip, spot.x, spot.y);
}

/**
 * Draws the embedding space behind the hero. Runs only while visible on screen; the pointer acts
 * as a query vector on devices with a fine pointer. Returns a cleanup.
 */
export function mountSpace(canvas: HTMLCanvasElement, nav: HTMLElement, reduced: boolean): () => void {
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  if (!ctx || !hero) {
    hero?.classList.add('no-canvas');
    return () => undefined;
  }
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const start = performance.now();
  let frame: Frame = { ctx, size: { w: 0, h: 0 }, top: 0, points: [] };
  let query: Point | null = null;
  let onScreen = true;
  let raf = 0;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;

  const layout = (): void => {
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const size = { w: canvas.clientWidth, h: canvas.clientHeight };
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const top = nav.offsetHeight + NAV_GAP;
    frame = { ctx, size, top, points: layoutPoints(size, top) };
  };

  const running = (): boolean => onScreen && document.visibilityState === 'visible';

  const draw = (now: number): void => {
    raf = 0;
    const at = positions(frame, now, start, reduced);
    ctx.clearRect(0, 0, frame.size.w, frame.size.h);
    drawLinks(frame, at);
    drawPoints(frame, at);
    drawLabels(frame, reduced ? 1 : Math.min(1, (now - start) / ENTRY_MS));
    if (query) drawQuery(frame, at, query);
    if (running() && (!reduced || query)) raf = requestAnimationFrame(draw);
  };
  const wake = (): void => {
    if (!raf && running()) raf = requestAnimationFrame(draw);
  };

  const onResize = (): void => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      layout();
      wake();
    }, RESIZE_DEBOUNCE_MS);
  };
  const onMove = (e: PointerEvent): void => {
    const r = canvas.getBoundingClientRect();
    query = { x: e.clientX - r.left, y: e.clientY - r.top };
    wake();
  };
  const onLeave = (): void => {
    query = null;
    wake();
  };

  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    wake();
  });
  observer?.observe(canvas);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', wake);
  if (finePointer) {
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
  }
  layout();
  wake();

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    observer?.disconnect();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', wake);
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
  };
}
