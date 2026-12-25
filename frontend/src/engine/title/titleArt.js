import { TITLE_CODES } from '../constants.js';
import { GLYPH_HEIGHT, layoutText, textWidth } from './PixelFont.js';

/** Biggest pixel scale (1-3) at which the text still fits in `cols` character columns. */
export function pickScale(text, cols) {
  const width = textWidth(text);
  if (cols >= width * 3 + 4) return { x: 3, y: 2 };
  if (cols >= width * 2 + 4) return { x: 2, y: 1 };
  return { x: 1, y: 1 };
}

/** Title as a grid description: its size in cells and which cells are filled. */
export function buildTitle(text, cols) {
  const scale = pickScale(text, cols);
  return {
    width: textWidth(text) * scale.x,
    height: GLYPH_HEIGHT * scale.y,
    cells: layoutText(text, scale.x, scale.y),
  };
}

/** One frame of the title as lines of text; the heavy characters slowly shimmer with `tick`. */
export function renderTitleLines(title, tick) {
  const lines = Array.from({ length: title.height }, () => Array(title.width).fill(' '));
  for (const [col, row] of title.cells) {
    const i = (col * 7 + row * 13 + tick + (col >> 2)) % TITLE_CODES.length;
    lines[row][col] = String.fromCharCode(TITLE_CODES[i]);
  }
  return lines.map((line) => line.join(''));
}
