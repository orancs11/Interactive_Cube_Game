import { EventEmitter } from './EventEmitter.js';
import { GameLoop } from './GameLoop.js';
import { clamp, randRange } from './math.js';
import { Cube } from './cube/Cube.js';
import { applyHit } from './cube/CubeDamage.js';
import { drawCube } from './cube/CubeRenderer.js';
import { DebrisSystem } from './effects/DebrisSystem.js';
import { RingEffect } from './effects/RingEffect.js';
import { StarField } from './effects/StarField.js';
import { TrailEffect } from './effects/TrailEffect.js';
import { PhysicsWorld } from './physics/PhysicsWorld.js';
import { CanvasRenderer } from './render/CanvasRenderer.js';

export const EngineState = Object.freeze({ IDLE: 'idle', BUILDING: 'building', PLAYING: 'playing' });

const STATS_INTERVAL_SECONDS = 0.1;
const MIN_COLLISION_STRENGTH = 0.08;

/**
 * The whole game simulation and drawing, with no knowledge of React.
 * The UI talks to it through a handful of methods (resize, start, reset, push) and listens for events:
 *   'stats'     {state, mode, buildFraction, alive, total}  ~10 times a second
 *   'built'     all cubes finished building
 *   'collision' {strength}  two cubes hit (collision mode only)
 *   'destroyed' {id}        a cube was consumed
 */
export class GameEngine {
  #sinceStats = 0;

  /** @param config the backend's `GET /api/config` payload */
  constructor(canvas, config) {
    this.config = config;
    this.renderer = new CanvasRenderer(canvas);
    this.physics = new PhysicsWorld(config.physics);
    this.debris = new DebrisSystem();
    this.rings = new RingEffect();
    this.trail = new TrailEffect();
    this.starField = null;
    this.events = new EventEmitter();
    this.loop = new GameLoop((dt) => this.#update(dt), () => this.#render());

    this.state = EngineState.IDLE;
    this.mode = config.modes[0];
    this.cubes = [];
    this.time = 0;
    this.buildTime = 0;
    this.buildSeconds = 1;
    this.buildFraction = 0;
  }

  on(event, listener) {
    return this.events.on(event, listener);
  }

  /** Size the canvas. Call again on window resize. */
  resize(cssWidth, cssHeight, dpr = 1) {
    this.renderer.resize(cssWidth, cssHeight, dpr);
    const { grid } = this.renderer;
    this.starField = new StarField(grid.cols, grid.rows);
    for (const cube of this.cubes) cube.keepInside(grid.width, grid.height);
  }

  /** The playfield size in CSS pixels; send this to the backend when asking for a layout. */
  get fieldSize() {
    const { grid } = this.renderer;
    return { width: grid.width, height: grid.height };
  }

  run() {
    this.loop.start();
  }

  dispose() {
    this.loop.stop();
    this.events.clear();
  }

  /** Begin building the cubes the backend laid out. */
  start(layout) {
    this.reset();
    this.mode = this.config.modes.find((m) => m.id === layout.mode) ?? this.config.modes[0];
    this.physics.setElastic(!this.mode.destructive);
    const { pushResponseMin, pushResponseMax } = this.config.physics;
    this.cubes = layout.cubes.map((placement) => {
      const cube = new Cube(placement, this.config.collisionRadiusFactor);
      cube.pushResponse = randRange(pushResponseMin, pushResponseMax); // every cube is its own individual
      return cube;
    });
    this.buildSeconds = layout.buildSeconds;
    this.state = EngineState.BUILDING;
    this.#emitStats();
  }

  /** Remove everything and go back to idle. */
  reset() {
    this.cubes = [];
    this.debris.clear();
    this.rings.clear();
    this.trail.clear();
    this.physics.reset();
    this.buildTime = 0;
    this.buildFraction = 0;
    this.state = EngineState.IDLE;
    this.#emitStats();
  }

  /** Player drag: pushes every cube by (dx, dy) pixels of pointer movement. Ignored until building is done. */
  push(dx, dy, pointerX, pointerY) {
    if (this.state !== EngineState.PLAYING) return;
    this.physics.push(this.cubes, dx, dy);
    this.trail.add(pointerX, pointerY);
  }

  // ---- internals -------------------------------------------------------------------------------------------

  #update(dt) {
    this.time += dt;
    for (const cube of this.cubes) if (!cube.dead) cube.update(dt);
    if (this.state === EngineState.BUILDING) this.#advanceBuild(dt);
    else if (this.state === EngineState.PLAYING) {
      this.physics.step(this.cubes, dt, this.fieldSize, (hit) => this.#onCollision(hit));
    }
    this.debris.update(dt);
    this.rings.update(dt);
    this.trail.update(dt);

    this.#sinceStats += dt;
    if (this.#sinceStats >= STATS_INTERVAL_SECONDS) this.#emitStats();
  }

  #advanceBuild(dt) {
    this.buildTime += dt;
    let finished = 0;
    let total = 0;
    for (const cube of this.cubes) {
      const p = clamp((this.buildTime - cube.buildDelay) / this.buildSeconds, 0, 1);
      cube.progress = p * p * (3 - 2 * p); // ease in and out so the start and finish are slow
      total += p;
      if (p >= 1) finished++;
    }
    this.buildFraction = total / this.cubes.length;
    if (finished === this.cubes.length) {
      this.state = EngineState.PLAYING;
      this.events.emit('built');
      this.#emitStats();
    }
  }

  #onCollision({ a, b, nx, ny, impact }) {
    // Safe mode: the physics already bounced them apart; nothing is damaged and there are no effects.
    if (!this.mode.destructive) return;
    const { minImpactSpeed, impactRange } = this.config.physics;
    const strength = clamp((impact - minImpactSpeed) / impactRange, MIN_COLLISION_STRENGTH, 1);
    const contactX = (a.x + b.x) / 2;
    const contactY = (a.y + b.y) / 2;
    const spawn = (piece) => this.debris.spawn(piece);

    const destroyedA = applyHit(a, { nx, ny, strength, contactX, contactY }, this.config.physics, spawn);
    const destroyedB = applyHit(b, { nx: -nx, ny: -ny, strength, contactX, contactY }, this.config.physics, spawn);

    this.rings.add({ x: contactX, y: contactY, speed: 260 + 420 * strength });
    this.rings.add({ x: contactX, y: contactY, startRadius: 4, speed: 160 + 260 * strength, life: 0.8 });
    this.events.emit('collision', { strength });
    for (const [cube, destroyed] of [[a, destroyedA], [b, destroyedB]]) {
      if (!destroyed) continue;
      this.rings.add({ x: cube.x, y: cube.y, startRadius: 10, speed: 520 });
      this.events.emit('destroyed', { id: cube.id });
    }
  }

  #emitStats() {
    this.#sinceStats = 0;
    this.events.emit('stats', {
      state: this.state,
      mode: this.mode.id,
      buildFraction: this.buildFraction,
      alive: this.cubes.filter((c) => !c.dead).length,
      total: this.cubes.length,
    });
  }

  #render() {
    const { grid } = this.renderer;
    if (!grid) return;
    grid.clear();
    this.starField.draw(grid, this.time);
    for (const cube of this.cubes) if (!cube.dead) drawCube(cube, grid);
    this.debris.draw(grid);
    this.rings.draw(grid, this.time);
    this.trail.draw(grid);
    this.renderer.present();
  }
}
