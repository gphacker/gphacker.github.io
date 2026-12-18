import { describe, expect, it } from 'vitest';
import { CLUSTERS, centreFade, clusterCentre, labelY, layoutPoints, nearest, queryLabel, seeded } from '../../src/hero/space-math';

describe('embedding-space geometry', () => {
  it('has the eight clusters from the mockup', () => {
    expect(CLUSTERS.map((c) => c.label)).toEqual(['RAG', 'LLMs', 'MCP', 'Java', 'Kafka', 'Python', 'embeddings', 'vector search']);
  });

  it('places cluster centres in the space below the nav', () => {
    const c = clusterCentre({ label: 'x', color: '#000000', x: 0.5, y: 0 }, { w: 1000, h: 800 }, 100);
    expect(c).toEqual({ x: 500, y: 100 });
    expect(clusterCentre({ label: 'x', color: '#000000', x: 0.25, y: 1 }, { w: 1000, h: 800 }, 100)).toEqual({ x: 250, y: 800 });
  });

  it('layoutPoints keeps every point inside the canvas below the nav for any size', () => {
    for (const size of [{ w: 320, h: 640 }, { w: 390, h: 844 }, { w: 1024, h: 768 }, { w: 1920, h: 1080 }, { w: 1280, h: 500 }]) {
      const points = layoutPoints(size, 104);
      expect(points).toHaveLength(CLUSTERS.length * 34);
      for (const p of points) {
        expect(p.hx).toBeGreaterThanOrEqual(0);
        expect(p.hx).toBeLessThanOrEqual(size.w);
        expect(p.hy).toBeGreaterThanOrEqual(104);
        expect(p.hy).toBeLessThanOrEqual(size.h);
      }
    }
  });

  it('layoutPoints is identical for the same seed', () => {
    expect(layoutPoints({ w: 800, h: 600 }, 100)).toEqual(layoutPoints({ w: 800, h: 600 }, 100));
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('centreFade is 0 at the centre and 1 at the corners', () => {
    const size = { w: 1280, h: 800 };
    expect(centreFade({ x: 640, y: 800 * 0.52 }, size)).toBe(0);
    expect(centreFade({ x: 0, y: 0 }, size)).toBe(1);
    expect(centreFade({ x: 1280, y: 800 }, size)).toBe(1);
  });

  it('labelY moves a label below its cluster when above would reach the nav', () => {
    expect(labelY(130, 60, 104)).toBe(200);
    expect(labelY(400, 60, 104)).toBe(340);
  });

  it('nearest returns the five closest indices in order', () => {
    const points = [0, 10, 3, 7, 1, 20, 5].map((x) => ({ x, y: 0 }));
    expect(nearest(points, { x: 0, y: 0 })).toEqual([0, 4, 2, 6, 3]);
  });

  it('queryLabel flips left near the right edge', () => {
    expect(queryLabel({ x: 1270, y: 300 }, 240, { w: 1280, h: 800 }, 104)).toEqual({ align: 'right', x: 1258, y: 290 });
    expect(queryLabel({ x: 300, y: 300 }, 240, { w: 1280, h: 800 }, 104)).toEqual({ align: 'left', x: 312, y: 290 });
  });

  it('queryLabel drops below near the top', () => {
    expect(queryLabel({ x: 300, y: 110 }, 240, { w: 1280, h: 800 }, 104).y).toBe(130);
  });
});
