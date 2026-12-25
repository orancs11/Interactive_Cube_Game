import { describe, expect, it } from 'vitest';
import { PhysicsWorld } from '../src/engine/physics/PhysicsWorld.js';
import { makeCube, PHYSICS } from './helpers.js';

const bounds = { width: 1000, height: 600 };

describe('PhysicsWorld', () => {
  it('push never takes a cube beyond the maximum speed', () => {
    const world = new PhysicsWorld(PHYSICS);
    const cubes = [makeCube({ id: 0 }), makeCube({ id: 1, x: 600 })];
    world.push(cubes, 100000, 0);
    for (const c of cubes) expect(Math.hypot(c.vx, c.vy)).toBeCloseTo(PHYSICS.maxSpeed);
  });

  it('push moves every cube roughly the way you dragged', () => {
    const world = new PhysicsWorld(PHYSICS);
    const cubes = [makeCube({ id: 0 }), makeCube({ id: 1, x: 600 }), makeCube({ id: 2, x: 900 })];
    world.push(cubes, 20, 0);
    for (const c of cubes) expect(c.vx).toBeGreaterThan(0);
  });

  it('push gives each cube its own velocity, so they do not fly as one rigid group', () => {
    const world = new PhysicsWorld(PHYSICS);
    const cubes = [makeCube({ id: 0 }), makeCube({ id: 1, x: 600 }), makeCube({ id: 2, x: 900 })];
    cubes.forEach((c, i) => { c.pushResponse = [0.6, 1.0, 1.4][i]; });
    for (let i = 0; i < 10; i++) world.push(cubes, 12, 4);
    const speeds = cubes.map((c) => Math.hypot(c.vx, c.vy));
    expect(new Set(cubes.map((c) => c.vx.toFixed(1))).size).toBe(3);
    expect(Math.max(...speeds) - Math.min(...speeds)).toBeGreaterThan(20);
  });

  it('bounces harder (loses less energy) in safe mode', () => {
    const bounceOut = (elastic) => {
      const world = new PhysicsWorld(PHYSICS);
      world.setElastic(elastic);
      const a = makeCube({ id: 0, x: 400, y: 300 });
      const b = makeCube({ id: 1, x: 500, y: 300 });
      a.vx = 500;
      world.step([a, b], 1 / 60, bounds, () => {});
      return Math.abs(b.vx - a.vx);
    };
    expect(bounceOut(true)).toBeGreaterThan(bounceOut(false));
  });

  it('slows cubes down over time', () => {
    const world = new PhysicsWorld(PHYSICS);
    const cube = makeCube();
    cube.vx = 400;
    world.step([cube], 0.1, bounds, () => {});
    expect(cube.vx).toBeLessThan(400);
    expect(cube.vx).toBeGreaterThan(0);
  });

  it('reports a collision once per cooldown window, not every frame', () => {
    const world = new PhysicsWorld(PHYSICS);
    const a = makeCube({ id: 0, x: 400, y: 300 });
    const b = makeCube({ id: 1, x: 400 + 100, y: 300 });
    a.vx = 500;
    const hits = [];
    world.step([a, b], 1 / 60, bounds, (hit) => hits.push(hit));
    expect(hits).toHaveLength(1);
    expect(hits[0].impact).toBeGreaterThan(0);

    // touching again immediately is inside the cooldown
    a.x = 400; b.x = 500; a.vx = 500; b.vx = 0;
    world.step([a, b], 1 / 60, bounds, (hit) => hits.push(hit));
    expect(hits).toHaveLength(1);
  });
});
