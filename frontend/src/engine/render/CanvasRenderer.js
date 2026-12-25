import { BACKGROUND_COLOR } from '../constants.js';
import { CellGrid } from './CellGrid.js';
import { gridSizeFor, measureCell } from './CellMetrics.js';
import { GlyphAtlas } from './GlyphAtlas.js';

/** Owns the canvas: sizes it, keeps the cell grid in step, and paints the grid each frame. */
export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.grid = null;
    this.atlas = null;
    this.metrics = null;
  }

  resize(cssWidth, cssHeight, dpr = 1) {
    this.canvas.width = Math.round(cssWidth * dpr);
    this.canvas.height = Math.round(cssHeight * dpr);
    this.metrics = measureCell(dpr);
    const { cols, rows } = gridSizeFor(this.metrics, this.canvas.width, this.canvas.height);
    this.atlas = new GlyphAtlas(this.metrics);
    this.grid = new CellGrid(cols, rows, this.metrics.cellW, this.metrics.cellH);
  }

  present() {
    const { ctx, canvas, grid, atlas, metrics } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const { glyph, color, cols } = grid;
    for (let i = 0; i < glyph.length; i++) {
      const g = glyph[i];
      if (!g) continue;
      const row = (i / cols) | 0;
      atlas.draw(ctx, g - 1, color[i], (i - row * cols) * metrics.glyphW, row * metrics.glyphH);
    }
  }
}
