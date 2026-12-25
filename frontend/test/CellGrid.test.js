import { describe, expect, it } from 'vitest';
import { CellGrid } from '../src/engine/render/CellGrid.js';
import { EventEmitter } from '../src/engine/EventEmitter.js';

describe('CellGrid', () => {
  it('reports its size in pixels', () => {
    const grid = new CellGrid(10, 5, 8, 16);
    expect([grid.width, grid.height]).toEqual([80, 80]);
  });

  it('lets the nearer point win a cell', () => {
    const grid = new CellGrid(10, 5, 8, 16);
    grid.clear();
    grid.put(12, 20, 5, 65, 1); // far
    grid.put(13, 21, 1, 66, 2); // near, same cell (col 1, row 1)
    grid.put(14, 22, 9, 67, 3); // farther: ignored
    const i = 1 * 10 + 1;
    expect(grid.glyph[i]).toBe(66 - 31);
    expect(grid.color[i]).toBe(2);
  });

  it('ignores points outside the grid and always draws overlay cells on top', () => {
    const grid = new CellGrid(4, 4, 8, 16);
    grid.clear();
    grid.put(-5, 0, 0, 65, 1);
    grid.put(999, 0, 0, 65, 1);
    expect(grid.glyph.every((g) => g === 0)).toBe(true);
    grid.put(1, 1, -100, 65, 1);
    grid.set(0, 0, 66, 4);
    grid.set(0, 0, 67, 5);
    expect(grid.glyph[0]).toBe(67 - 31);
  });
});

describe('EventEmitter', () => {
  it('delivers events and stops after unsubscribe', () => {
    const emitter = new EventEmitter();
    const seen = [];
    const off = emitter.on('x', (v) => seen.push(v));
    emitter.emit('x', 1);
    off();
    emitter.emit('x', 2);
    expect(seen).toEqual([1]);
  });
});
