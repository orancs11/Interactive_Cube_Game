import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameEngine } from '../src/engine/GameEngine.js';
import { PHYSICS } from './helpers.js';

const CONFIG = {
  collisionRadiusFactor: 1.5,
  physics: PHYSICS,
  modes: [
    { id: 'COLLISION', label: 'Collision', maxCubes: 12, destructive: true },
    { id: 'SAFE', label: 'Safe', maxCubes: 6, destructive: false },
  ],
};

// six cubes packed close together so they keep hitting each other
const layout = (mode) => ({
  mode,
  buildSeconds: 1,
  cubes: Array.from({ length: 6 }, (_, i) => ({
    id: i, x: 300 + (i % 3) * 230, y: 250 + Math.floor(i / 3) * 230, half: 70, color: i % 4, buildDelaySeconds: 0,
  })),
});

let frame;
let seed;
const realRandom = Math.random;

beforeEach(() => {
  // a tiny fake browser: enough canvas, rAF and random for the engine to run in node
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 8.4 }) : t[k] ?? (() => {})), set: (t, k, v) => ((t[k] = v), true) });
  const fakeCanvas = () => ({ width: 0, height: 0, getContext: () => ctx });
  vi.stubGlobal('document', { createElement: fakeCanvas });
  vi.stubGlobal('requestAnimationFrame', (fn) => { frame = fn; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(performance, 'now').mockReturnValue(0);
  seed = 12345;
  // seeded and NOT a vi.spyOn: a spy would record millions of calls and exhaust memory
  Math.random = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
});

afterEach(() => {
  Math.random = realRandom;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Builds the cubes, then drags the pointer back and forth hard for several seconds. */
function playHard(mode) {
  const engine = new GameEngine(fakeCanvasForEngine(), CONFIG);
  engine.resize(1280, 800, 1);
  engine.run();
  engine.start(layout(mode));
  let t = 0;
  const tick = () => frame((t += 1000 / 60));
  for (let i = 0; i < 120 && engine.state !== 'playing'; i++) tick();
  expect(engine.state).toBe('playing');

  let collisions = 0;
  engine.on('collision', () => collisions++);
  for (let i = 0; i < 900; i++) {
    const dir = Math.floor(i / 30) % 2 ? -1 : 1;
    engine.push(dir * 40, ((i % 7) - 3) * 8, 600, 400);
    tick();
  }
  return { engine, collisions };
}

const fakeCanvasForEngine = () => document.createElement('canvas');

describe('game modes', () => {
  it('safe mode: cubes bounce but nothing is ever damaged, broken or destroyed', () => {
    const { engine, collisions } = playHard('SAFE');
    expect(collisions).toBe(0); // no collision effects/sounds in safe mode
    expect(engine.debris.count).toBe(0);
    for (const cube of engine.cubes) {
      expect(cube.dead).toBe(false);
      expect(cube.points.aliveCount).toBe(cube.points.count);
      expect(cube.points.dentX.every((d) => d === 0)).toBe(true);
    }
  });

  it('safe mode: cubes still bounce off each other and the walls (they do not pass through)', () => {
    const { engine } = playHard('SAFE');
    const { width, height } = engine.fieldSize;
    for (const a of engine.cubes) {
      expect(a.x).toBeGreaterThanOrEqual(a.radius - 1e-6);
      expect(a.x).toBeLessThanOrEqual(width - a.radius + 1e-6);
      expect(a.y).toBeGreaterThanOrEqual(a.radius - 1e-6);
      expect(a.y).toBeLessThanOrEqual(height - a.radius + 1e-6);
      for (const b of engine.cubes) {
        if (a.id < b.id) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.radius + b.radius) * 0.9);
      }
    }
  });

  it('collision mode: the same violent play does dent and break cubes', () => {
    const { engine, collisions } = playHard('COLLISION');
    expect(collisions).toBeGreaterThan(0);
    const damaged = engine.cubes.filter((c) => c.dead || c.points.aliveCount < c.points.count);
    expect(damaged.length).toBeGreaterThan(0);
  });
});
