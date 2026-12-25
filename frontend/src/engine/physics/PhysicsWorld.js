import { randRange } from '../math.js';
import { bounce, reflectOffWalls, separateIfOverlapping } from './collision.js';

const SUBSTEPS = 2;

/** Moves cubes, bounces them off the borders, and reports cube-on-cube hits. */
export class PhysicsWorld {
  #time = 0;
  #lastHit = new Map();
  #elastic = false;

  /** @param settings the `physics` block of the backend config */
  constructor(settings) {
    this.settings = settings;
  }

  reset() {
    this.#time = 0;
    this.#lastHit.clear();
  }

  /** Safe mode: cubes bounce off each other almost without losing energy. */
  setElastic(elastic) {
    this.#elastic = elastic;
  }

  get #restitution() {
    return this.#elastic ? this.settings.safeRestitution : this.settings.restitution;
  }

  /**
   * @param bounds {width, height} of the playfield
   * @param onCollision ({a, b, nx, ny, impact}) => void, called at most once per pair per cooldown
   */
  step(cubes, dt, bounds, onCollision) {
    this.#time += dt;
    const h = dt / SUBSTEPS;
    const drag = Math.exp(-this.settings.drag * h);
    for (let s = 0; s < SUBSTEPS; s++) {
      for (const cube of cubes) {
        if (cube.dead) continue;
        cube.vx *= drag;
        cube.vy *= drag;
        cube.x += cube.vx * h;
        cube.y += cube.vy * h;
        reflectOffWalls(cube, bounds.width, bounds.height);
      }
      this.#collidePairs(cubes, onCollision);
    }
  }

  /**
   * Pushes every cube, but each one in its own way: its own responsiveness, plus a little random turn and
   * strength on every movement. Without this they would all get identical velocities and fly as one rigid
   * group. Speed is capped at the maximum.
   */
  push(cubes, dx, dy) {
    const { pushStrength, maxSpeed, pushSpread } = this.settings;
    for (const cube of cubes) {
      if (cube.dead) continue;
      const turn = randRange(-pushSpread, pushSpread);
      const force = pushStrength * (cube.pushResponse ?? 1) * randRange(0.8, 1.2);
      cube.vx += (dx * Math.cos(turn) - dy * Math.sin(turn)) * force;
      cube.vy += (dx * Math.sin(turn) + dy * Math.cos(turn)) * force;
      const speed = Math.hypot(cube.vx, cube.vy);
      if (speed > maxSpeed) {
        cube.vx *= maxSpeed / speed;
        cube.vy *= maxSpeed / speed;
      }
    }
  }

  #collidePairs(cubes, onCollision) {
    for (let i = 0; i < cubes.length; i++) {
      for (let j = i + 1; j < cubes.length; j++) {
        const a = cubes[i];
        const b = cubes[j];
        if (a.dead || b.dead) continue;
        const contact = separateIfOverlapping(a, b);
        if (!contact) continue;
        const impact = bounce(a, b, contact.nx, contact.ny, this.#restitution);
        if (impact > 0 && this.#offCooldown(a, b)) {
          onCollision({ a, b, nx: contact.nx, ny: contact.ny, impact });
        }
      }
    }
  }

  #offCooldown(a, b) {
    const key = a.id * 1024 + b.id;
    if (this.#time - (this.#lastHit.get(key) ?? -Infinity) <= this.settings.collisionCooldownSeconds) return false;
    this.#lastHit.set(key, this.#time);
    return true;
  }
}
