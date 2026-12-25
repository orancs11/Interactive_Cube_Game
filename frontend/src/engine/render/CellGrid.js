const FAR = 1e9;
const OVERLAY = -1e9;

/**
 * A screen made of character cells. Each cell holds one glyph, a colour and a depth,
 * so nearer things win when several land on the same cell.
 * Glyphs are stored as (char code - 31); 0 means "empty".
 */
export class CellGrid {
  constructor(cols, rows, cellW, cellH) {
    this.cols = cols;
    this.rows = rows;
    this.cellW = cellW;
    this.cellH = cellH;
    this.depth = new Float32Array(cols * rows);
    this.glyph = new Uint8Array(cols * rows);
    this.color = new Uint8Array(cols * rows);
  }

  /** Playfield size in CSS pixels (whole cells only). */
  get width() {
    return this.cols * this.cellW;
  }

  get height() {
    return this.rows * this.cellH;
  }

  clear() {
    this.depth.fill(FAR);
    this.glyph.fill(0);
  }

  /** Draws in a cell regardless of depth. */
  set(col, row, code, color) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
    const i = row * this.cols + col;
    this.depth[i] = OVERLAY;
    this.glyph[i] = code - 31;
    this.color[i] = color;
  }

  /** Draws at a pixel position; only wins if nearer (smaller z) than what is already there. */
  put(x, y, z, code, color) {
    if (x < 0 || y < 0) return;
    const col = (x / this.cellW) | 0;
    const row = (y / this.cellH) | 0;
    if (col >= this.cols || row >= this.rows) return;
    const i = row * this.cols + col;
    if (z < this.depth[i]) {
      this.depth[i] = z;
      this.glyph[i] = code - 31;
      this.color[i] = color;
    }
  }
}

