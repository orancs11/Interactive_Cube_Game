/** Hand-made 5x7 pixel font for the title, so every letter stays crisp and clearly separate. */
export const GLYPH_WIDTH = 5;
export const GLYPH_HEIGHT = 7;
const LETTER_GAP = 1;
const SPACE_WIDTH = 3;

export const FONT_5X7 = Object.freeze({
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
});

/** Width of `text` in font pixels (no trailing gap). */
export function textWidth(text) {
  let width = 0;
  for (const ch of text) width += ch === ' ' ? SPACE_WIDTH : GLYPH_WIDTH + LETTER_GAP;
  return width - LETTER_GAP;
}

/**
 * Turns text into a list of filled [col, row] cells. Each font pixel becomes `scaleX` x `scaleY` cells
 * (a character cell is about twice as tall as wide, so 2x1 gives square pixels).
 */
export function layoutText(text, scaleX, scaleY) {
  const cells = [];
  let x = 0;
  for (const ch of text) {
    if (ch === ' ') {
      x += SPACE_WIDTH;
      continue;
    }
    const glyph = FONT_5X7[ch];
    if (!glyph) throw new Error(`No pixel glyph for "${ch}"`);
    for (let row = 0; row < GLYPH_HEIGHT; row++) {
      for (let col = 0; col < GLYPH_WIDTH; col++) {
        if (glyph[row][col] !== '1') continue;
        for (let dy = 0; dy < scaleY; dy++) {
          for (let dx = 0; dx < scaleX; dx++) cells.push([(x + col) * scaleX + dx, row * scaleY + dy]);
        }
      }
    }
    x += GLYPH_WIDTH + LETTER_GAP;
  }
  return cells;
}
