/** Pure geometry for the hero's "embedding space" canvas (spec §6.2). */
export interface Size { readonly w: number; readonly h: number }
export interface Point { readonly x: number; readonly y: number }
export interface Cluster { readonly label: string; readonly color: string; readonly x: number; readonly y: number }

/** Home position (hx, hy), scattered start (sx, sy) and a wobble phase, for one point of cluster k. */
export interface SpacePoint { readonly k: number; readonly hx: number; readonly hy: number; readonly sx: number; readonly sy: number; readonly phase: number }

/** x is a fraction of the width; y is a fraction of the space below the nav. */
export const CLUSTERS: readonly Cluster[] = [
  { label: 'RAG', color: '#4f46e5', x: 0.13, y: 0.2 },
  { label: 'LLMs', color: '#7c3aed', x: 0.08, y: 0.8 },
  { label: 'MCP', color: '#0891b2', x: 0.24, y: 0.9 },
  { label: 'Java', color: '#f97316', x: 0.87, y: 0.2 },
  { label: 'Kafka', color: '#334155', x: 0.93, y: 0.8 },
  { label: 'Python', color: '#2563eb', x: 0.77, y: 0.9 },
  { label: 'embeddings', color: '#10b981', x: 0.68, y: 0.06 },
  { label: 'vector search', color: '#f43f5e', x: 0.32, y: 0.06 },
];

const MODULUS = 2147483647;
const CLUSTER_RADIUS = 0.09;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Park–Miller generator: the same seed always gives the same layout. */
export function seeded(seed: number): () => number {
  let s = seed % MODULUS || 1;
  return () => {
    s = (s * 16807) % MODULUS;
    return s / MODULUS;
  };
}

export function clusterCentre(c: Cluster, size: Size, top: number): Point {
  return { x: c.x * size.w, y: top + c.y * (size.h - top) };
}

export function layoutPoints(size: Size, top: number, perCluster = 34, seed = 7): SpacePoint[] {
  const rnd = seeded(seed);
  const spread = Math.min(size.w, size.h) * CLUSTER_RADIUS;
  return CLUSTERS.flatMap((cluster, k) => {
    const centre = clusterCentre(cluster, size, top);
    return Array.from({ length: perCluster }, (): SpacePoint => {
      const angle = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * spread;
      return {
        k,
        hx: clamp(centre.x + Math.cos(angle) * r, 0, size.w),
        hy: clamp(centre.y + Math.sin(angle) * r, top, size.h),
        sx: rnd() * size.w,
        sy: rnd() * size.h,
        phase: rnd() * Math.PI * 2,
      };
    });
  });
}

/** 0 near the portrait and name, rising to 1 toward the edges, so points never sit on the text. */
export function centreFade(p: Point, size: Size): number {
  const dx = (p.x - size.w / 2) / (size.w * 0.36);
  const dy = (p.y - size.h * 0.52) / (size.h * 0.3);
  return clamp(Math.hypot(dx, dy) - 0.55, 0, 1);
}

/** A cluster's label sits above it, or below it when above would reach the nav. */
export function labelY(centreY: number, lift: number, top: number): number {
  return centreY - lift < top - 24 ? centreY + lift + 10 : centreY - lift;
}

/** Indices of the k points nearest to q, nearest first. */
export function nearest(points: readonly Point[], q: Point, k = 5): number[] {
  return points
    .map((p, i) => [Math.hypot(p.x - q.x, p.y - q.y), i] as const)
    .sort((a, b) => a[0] - b[0])
    .slice(0, k)
    .map(([, i]) => i);
}

/** Where the "query → top-5" label goes: flipped left near the right edge, dropped below near the top. */
export function queryLabel(q: Point, textWidth: number, size: Size, top: number): { x: number; y: number; align: 'left' | 'right' } {
  const flip = q.x + 12 + textWidth > size.w - 12;
  return { align: flip ? 'right' : 'left', x: flip ? q.x - 12 : q.x + 12, y: q.y - 10 < top ? q.y + 20 : q.y - 10 };
}
