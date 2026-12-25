import { colorIndex, Ramp } from '../constants.js';

const DOTS = Array.from(".,'`:-", (c) => c.charCodeAt(0));
const DENSITY = 0.035;

/** Sparse, softly twinkling dots behind everything. */
export class StarField {
  #stars = [];

  constructor(cols, rows) {
    const count = Math.floor(cols * rows * DENSITY);
    for (let i = 0; i < count; i++) {
      this.#stars.push({
        col: (Math.random() * cols) | 0,
        row: (Math.random() * rows) | 0,
        phase: Math.random() * Math.PI * 2,
        code: DOTS[(Math.random() * DOTS.length) | 0],
      });
    }
  }

  draw(grid, time) {
    for (const s of this.#stars) {
      const v = Math.sin(time * 1.4 + s.phase);
      if (v > 0.2) grid.set(s.col, s.row, s.code, colorIndex(Ramp.UI, v > 0.85 ? 1 : 0));
    }
  }
}
