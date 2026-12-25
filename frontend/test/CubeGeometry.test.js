import { describe, expect, it } from 'vitest';
import { CubeGeometry, samplesPerEdge } from '../src/engine/cube/CubeGeometry.js';

describe('CubeGeometry', () => {
  const geometry = new CubeGeometry(100);
  const n = samplesPerEdge(100);

  it('has edge points plus interior face points', () => {
    expect(geometry.count).toBe(12 * (n + 1) + 6 * (n - 1) * (n - 1));
  });

  it('keeps every point on the cube surface, within -1..1', () => {
    for (let i = 0; i < geometry.count; i++) {
      const coords = [geometry.x[i], geometry.y[i], geometry.z[i]];
      expect(Math.max(...coords.map(Math.abs))).toBeCloseTo(1);
    }
  });

  it('builds edges before faces and finishes exactly at progress 1', () => {
    const edgePoints = 12 * (n + 1);
    const lastEdge = Math.max(...geometry.threshold.slice(0, edgePoints));
    const firstFace = Math.min(...geometry.threshold.slice(edgePoints));
    expect(lastEdge).toBeLessThan(firstFace);
    expect(Math.max(...geometry.threshold)).toBeLessThanOrEqual(1.0001);
  });

  it('uses fewer samples for small cubes and caps big ones', () => {
    expect(samplesPerEdge(5)).toBe(6);
    expect(samplesPerEdge(10000)).toBe(40);
  });
});
