// Shared constants for the character-art look of the game.

/** Characters cubes are made of; which one shows changes as a cube turns. */
export const CHARSET = "-.,:;'`~^*+=<>?!$#%&@/\\|_()[]{}";
export const CHAR_CODES = Array.from(CHARSET, (c) => c.charCodeAt(0));

/** Flashy characters that appear while a cube is still being built. */
export const FRESH_CODES = Array.from('?!$#%&', (c) => c.charCodeAt(0));

/** Heavy characters used for the title so letters stay readable. */
export const TITLE_CODES = Array.from('#@$%&', (c) => c.charCodeAt(0));

/** Colour ramps. 0-3 are cube colours (the backend picks one per cube). */
export const Ramp = Object.freeze({ GREEN: 0, CYAN: 1, MAGENTA: 2, AMBER: 3, UI: 4, HOT: 5 });
export const RAMP_COLORS = [
  [45, 255, 143],
  [51, 214, 255],
  [255, 79, 216],
  [255, 176, 46],
  [207, 232, 255],
  [255, 90, 54],
];

/** Each ramp has six brightness steps; the last one is nearly white. */
export const SHADES = 6;
export const BRIGHTEST = SHADES - 1;
export const COLOR_COUNT = RAMP_COLORS.length * SHADES;
export const colorIndex = (ramp, shade) => ramp * SHADES + shade;

export const BACKGROUND_COLOR = '#02060a';

/** Printable ASCII range the glyph atlas contains. */
export const FIRST_GLYPH = 32;
export const GLYPH_COUNT = 95;
