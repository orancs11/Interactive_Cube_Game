import { BRIGHTEST, CHAR_CODES, colorIndex, Ramp } from '../constants.js';
import { clamp } from '../math.js';

/** Expanding rings of characters: the shockwave of a collision. */
export class RingEffect {
  #rings = [];

  clear() {
    this.#rings.length = 0;
  }

  add({ x, y, startRadius = 8, speed, life = 1 }) {
    this.#rings.push({ x, y, radius: startRadius, speed, life });
  }

  update(dt) {
    for (let i = this.#rings.length - 1; i >= 0; i--) {
      const ring = this.#rings[i];
      ring.radius += ring.speed * dt;
      ring.life -= dt * 1.1;
      if (ring.life <= 0) this.#rings.splice(i, 1);
    }
  }

  draw(grid, time) {
    const spin = Math.floor(time * 12);
    for (const ring of this.#rings) {
      const n = Math.min(160, Math.floor((2 * Math.PI * ring.radius) / (grid.cellW * 1.1)));
      const shade = Math.min(BRIGHTEST, 1 + ((clamp(ring.life, 0, 1) * 4) | 0));
      for (let k = 0; k < n; k++) {
        const angle = (k / n) * Math.PI * 2 + time * 2;
        grid.put(
          ring.x + Math.cos(angle) * ring.radius,
          ring.y + Math.sin(angle) * ring.radius,
          -500,
          CHAR_CODES[(k + spin) % CHAR_CODES.length],
          colorIndex(Ramp.HOT, shade),
        );
      }
    }
  }
}
