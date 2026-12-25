import { COLOR_COUNT, FIRST_GLYPH, GLYPH_COUNT, RAMP_COLORS, SHADES } from '../constants.js';

const SHADE_FACTORS = [0.14, 0.3, 0.5, 0.7, 0.9];
const WHITEN = 0.65;

function shadeColor([r, g, b], shade) {
  if (shade < SHADES - 1) {
    const f = SHADE_FACTORS[shade];
    return `rgb(${(r * f) | 0},${(g * f) | 0},${(b * f) | 0})`;
  }
  return `rgb(${(r + (255 - r) * WHITEN) | 0},${(g + (255 - g) * WHITEN) | 0},${(b + (255 - b) * WHITEN) | 0})`;
}

/**
 * Every glyph in every colour, pre-drawn once, so a frame is just a lot of cheap drawImage calls.
 * Atlas layout: one column per glyph, one row per colour.
 */
export class GlyphAtlas {
  constructor({ fontPx, glyphW, glyphH }) {
    this.glyphW = glyphW;
    this.glyphH = glyphH;
    this.canvas = document.createElement('canvas');
    this.canvas.width = GLYPH_COUNT * glyphW;
    this.canvas.height = COLOR_COUNT * glyphH;
    const ctx = this.canvas.getContext('2d');
    ctx.font = `${fontPx}px monospace`;
    ctx.textBaseline = 'alphabetic';
    RAMP_COLORS.forEach((rgb, ramp) => {
      for (let shade = 0; shade < SHADES; shade++) {
        ctx.fillStyle = shadeColor(rgb, shade);
        const y = (ramp * SHADES + shade) * glyphH + Math.round(glyphH * 0.78);
        for (let g = 0; g < GLYPH_COUNT; g++) {
          ctx.fillText(String.fromCharCode(FIRST_GLYPH + g), g * glyphW, y);
        }
      }
    });
  }

  draw(ctx, glyphIndex, color, destX, destY) {
    const { glyphW, glyphH } = this;
    ctx.drawImage(this.canvas, glyphIndex * glyphW, color * glyphH, glyphW, glyphH, destX, destY, glyphW, glyphH);
  }
}
