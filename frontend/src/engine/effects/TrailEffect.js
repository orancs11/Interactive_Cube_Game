import { CHAR_CODES, colorIndex, Ramp } from '../constants.js';
import { clamp, randInt } from '../math.js';

const LIFETIME = 0.7;

/** A fading streak of characters following the pointer while the player drags. */
export class TrailEffect {
  #marks = [];

  clear() {
    this.#marks.length = 0;
  }

  add(x, y) {
    this.#marks.push({ x, y, life: LIFETIME, code: CHAR_CODES[randInt(CHAR_CODES.length)] });
  }

  update(dt) {
    for (let i = this.#marks.length - 1; i >= 0; i--) {
      this.#marks[i].life -= dt;
      if (this.#marks[i].life <= 0) this.#marks.splice(i, 1);
    }
  }

  draw(grid) {
    for (const m of this.#marks) {
      grid.put(m.x, m.y, -600, m.code, colorIndex(Ramp.UI, 1 + ((clamp(m.life / LIFETIME, 0, 1) * 4) | 0)));
    }
  }
}
