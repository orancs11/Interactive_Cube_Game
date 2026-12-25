import { FONT_CSS_PX } from './fontSettings.js';

/** Size of one character cell, in device pixels and in CSS pixels. */
export function measureCell(dpr = 1) {
  const fontPx = Math.round(FONT_CSS_PX * dpr);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${fontPx}px monospace`;
  const glyphW = Math.ceil(ctx.measureText('M').width);
  const glyphH = Math.round(fontPx * 1.2);
  return { fontPx, glyphW, glyphH, cellW: glyphW / dpr, cellH: glyphH / dpr };
}

/** How many whole cells fit in a canvas of the given device-pixel size. */
export function gridSizeFor(metrics, pixelWidth, pixelHeight) {
  return {
    cols: Math.floor(pixelWidth / metrics.glyphW),
    rows: Math.floor(pixelHeight / metrics.glyphH),
  };
}
