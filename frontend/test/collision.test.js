import { describe, expect, it } from 'vitest';
import { bounce, reflectOffWalls, separateIfOverlapping } from '../src/engine/physics/collision.js';
import { makeCube } from './helpers.js';

describe('reflectOffWalls', () => {
  it('flips velocity and keeps the cube inside, without touching its shape', () => {
    const cube = makeCube({ x: 10, y: 395 });
    cube.vx = -100;
    cube.vy = 50;
    const alive = cube.points.aliveCount;
    reflectOffWalls(cube, 400, 400);
    expect(cube.x).toBe(cube.radius);
    expect(cube.vx).toBe(100);
    expect(cube.y).toBe(400 - cube.radius);
    expect(cube.vy).toBe(-50);
    expect(cube.points.aliveCount).toBe(alive);
  });
});

describe('cube-on-cube collision', () => {
  const pair = () => {
    const a = makeCube({ id: 0, x: 100, y: 100 });
    const b = makeCube({ id: 1, x: 100 + 100, y: 100 });
    a.vx = 300;
    return [a, b];
  };

  it('does nothing when cubes are apart', () => {
    const a = makeCube({ x: 0 });
    const b = makeCube({ id: 1, x: 500 });
    expect(separateIfOverlapping(a, b)).toBeNull();
  });

  it('separates overlapping cubes along the line between them', () => {
    const [a, b] = pair();
    const contact = separateIfOverlapping(a, b);
    expect(contact).toEqual({ nx: 1, ny: 0 });
    expect(b.x - a.x).toBeCloseTo(a.radius + b.radius);
  });

  it('conserves momentum and reports the impact speed', () => {
    const [a, b] = pair();
    const before = a.mass * a.vx + b.mass * b.vx;
    const impact = bounce(a, b, 1, 0, 0.55);
    expect(impact).toBeCloseTo(300);
    expect(a.mass * a.vx + b.mass * b.vx).toBeCloseTo(before);
    expect(b.vx).toBeGreaterThan(a.vx);
  });

  it('ignores cubes that are already moving apart', () => {
    const [a, b] = pair();
    a.vx = -50;
    expect(bounce(a, b, 1, 0, 0.55)).toBe(0);
    expect(a.vx).toBe(-50);
  });
});
