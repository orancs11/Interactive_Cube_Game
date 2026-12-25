import { describe, expect, it } from 'vitest';
import { applyHit } from '../src/engine/cube/CubeDamage.js';
import { makeCube, PHYSICS } from './helpers.js';

const hit = (strength) => ({ nx: 1, ny: 0, strength, contactX: 300, contactY: 200 });

describe('applyHit', () => {
  it('breaks some points off as debris and dents the cube', () => {
    const cube = makeCube();
    const pieces = [];
    const total = cube.points.aliveCount;
    const destroyed = applyHit(cube, hit(0.8), PHYSICS, (p) => pieces.push(p));

    expect(destroyed).toBe(false);
    expect(cube.points.aliveCount).toBeLessThan(total);
    expect(pieces).toHaveLength(total - cube.points.aliveCount);
    expect(pieces[0]).toMatchObject({ pullX: 300, pullY: 200, color: 0 });
    expect(cube.wobble.active).toBe(true);
    expect(cube.points.dentX.some((d) => d !== 0)).toBe(true);
  });

  it('never lets repeated hits grow the dents without bound', () => {
    const cube = makeCube();
    for (let i = 0; i < 30 && !cube.dead; i++) applyHit(cube, hit(1), { ...PHYSICS, destroyBelowFraction: 0 }, () => {});
    const biggest = Math.max(...cube.points.dentX.map(Math.abs), ...cube.points.dentY.map(Math.abs), ...cube.points.dentZ.map(Math.abs));
    expect(biggest).toBeLessThanOrEqual(0.75);
  });

  it('destroys the cube once too little of it is left (cubes spin, so hits land on different faces)', () => {
    const cube = makeCube();
    const pieces = [];
    let destroyed = false;
    for (let i = 0; i < 200 && !destroyed; i++) {
      cube.spin.update(0.7);
      destroyed = applyHit(cube, hit(1), PHYSICS, (p) => pieces.push(p));
    }
    expect(destroyed).toBe(true);
    expect(cube.dead).toBe(true);
    expect(pieces.length).toBeGreaterThan(0);
  });
});
