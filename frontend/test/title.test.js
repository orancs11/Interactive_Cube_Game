import { describe, expect, it } from 'vitest';
import { FONT_5X7, textWidth } from '../src/engine/title/PixelFont.js';
import { buildTitle, pickScale, renderTitleLines } from '../src/engine/title/titleArt.js';

describe('pixel title', () => {
  it('has a glyph for every letter of CUBE GAME, all 5x7', () => {
    for (const ch of 'CUBEGAM') {
      expect(FONT_5X7[ch]).toHaveLength(7);
      FONT_5X7[ch].forEach((row) => expect(row).toHaveLength(5));
    }
  });

  it('picks the biggest scale that fits the screen', () => {
    const w = textWidth('CUBE GAME');
    expect(pickScale('CUBE GAME', 200)).toEqual({ x: 3, y: 2 });
    expect(pickScale('CUBE GAME', w * 2 + 4)).toEqual({ x: 2, y: 1 });
    expect(pickScale('CUBE GAME', 60)).toEqual({ x: 1, y: 1 });
  });

  it('leaves at least one empty column between neighbouring letters so none run together', () => {
    const title = buildTitle('CUBE GAME', 200);
    const filled = new Set(title.cells.map(([c]) => c));
    const scale = 3;
    // letters start every (5+1)*scale columns; the gap column of each letter must be empty
    for (let letter = 0; letter < 4; letter++) {
      const gapCol = (letter * 6 + 5) * scale;
      for (let dx = 0; dx < scale; dx++) expect(filled.has(gapCol + dx)).toBe(false);
    }
  });

  it('renders lines of the right size using only heavy characters and spaces', () => {
    const title = buildTitle('CUBE GAME', 100);
    const lines = renderTitleLines(title, 0);
    expect(lines).toHaveLength(title.height);
    lines.forEach((l) => {
      expect(l).toHaveLength(title.width);
      expect(l).toMatch(/^[ #@$%&]*$/);
    });
  });
});
