import { CHAR_CODES, colorIndex, Ramp } from '../constants.js';
import { randInt, randRange } from '../math.js';

const MAX_PIECES = 5000;
const DAMPING = 0.8;
const PULL = 220; // inward acceleration toward the collision point
const SWIRL = 260; // sideways acceleration that makes pieces spiral in like a black hole
const SWALLOW_RADIUS = 10;

/** Broken-off pieces that spiral into the collision point and fade out. */
export class DebrisSystem {
  #pieces = [];

  get count() {
    return this.#pieces.length;
  }

  clear() {
    this.#pieces.length = 0;
  }

  /** @param p {x, y, z, vx, vy, pullX, pullY, color} */
  spawn(p) {
    if (this.#pieces.length >= MAX_PIECES) return;
    const angle = Math.random() * Math.PI * 2;
    const speed = randRange(20, 140);
    const life = randRange(2.5, 5);
    this.#pieces.push({
      x: p.x, y: p.y, z: p.z,
      vx: p.vx * 0.5 + Math.cos(angle) * speed,
      vy: p.vy * 0.5 + Math.sin(angle) * speed,
      pullX: p.pullX, pullY: p.pullY,
      color: p.color, life, maxLife: life,
      code: CHAR_CODES[randInt(CHAR_CODES.length)],
    });
  }

  update(dt) {
    const damp = Math.exp(-DAMPING * dt);
    const pieces = this.#pieces;
    for (let i = pieces.length - 1; i >= 0; i--) {
      const d = pieces[i];
      const dx = d.pullX - d.x;
      const dy = d.pullY - d.y;
      const dist = Math.hypot(dx, dy) + 1;
      d.vx = (d.vx + ((dx / dist) * PULL - (dy / dist) * SWIRL) * dt) * damp;
      d.vy = (d.vy + ((dy / dist) * PULL + (dx / dist) * SWIRL) * dt) * damp;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt * (dist < SWALLOW_RADIUS ? 4 : 1);
      if (Math.random() < 0.1) d.code = CHAR_CODES[randInt(CHAR_CODES.length)];
      if (d.life <= 0) {
        pieces[i] = pieces[pieces.length - 1];
        pieces.pop();
      }
    }
  }

  draw(grid) {
    for (const d of this.#pieces) {
      const f = d.life / d.maxLife;
      const color = f > 0.6 ? colorIndex(d.color, 4) : colorIndex(Ramp.HOT, 1 + (((f / 0.6) * 3.99) | 0));
      grid.put(d.x, d.y, d.z - 5, d.code, color);
    }
  }
}
