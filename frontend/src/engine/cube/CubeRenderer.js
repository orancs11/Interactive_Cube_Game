import { BRIGHTEST, CHAR_CODES, colorIndex, FRESH_CODES, Ramp } from '../constants.js';
import { clamp, randInt, wrap } from '../math.js';

const PERSPECTIVE = 9; // camera distance in multiples of the cube's half size
const FRESH_WINDOW = 0.035; // how long (in build progress) a new point stays flashy
const FLICKER_CHANCE = 0.012;
const DENT_GLOW = 0.12; // squared dent size above which a point glows hot

/** Draws a cube into the cell grid: rotate, project, apply the hit wobble, pick a character. */
export function drawCube(cube, grid) {
  const { half, spin, wobble, points, geometry } = cube;
  const m = spin.matrix;
  const camera = half * PERSPECTIVE;
  const progress = cube.progress;
  const building = progress < 1;
  const wobbling = wobble.active;
  const oscillation = wobbling ? wobble.oscillation : 0;
  const stretch = wobbling ? wobble.stretch : 0;
  const { nx, ny } = wobble;

  for (let i = 0; i < geometry.count; i++) {
    if (!points.alive[i] || geometry.threshold[i] > progress) continue;

    const dx = points.dentX[i];
    const dy = points.dentY[i];
    const dz = points.dentZ[i];
    const x = (geometry.x[i] + dx) * half;
    const y = (geometry.y[i] + dy) * half;
    const z = (geometry.z[i] + dz) * half;
    const rx = m[0] * x + m[1] * y + m[2] * z;
    const ry = m[3] * x + m[4] * y + m[5] * z;
    const rz = m[6] * x + m[7] * y + m[8] * z;
    const scale = camera / (camera + rz);
    let sx = cube.x + rx * scale;
    let sy = cube.y + ry * scale;

    if (wobbling) {
      [sx, sy] = applyWobble(sx, sy, cube, oscillation, stretch, nx, ny);
    }
    points.screenX[i] = sx;
    points.screenY[i] = sy;
    points.screenZ[i] = rz;

    const fresh = building && progress - geometry.threshold[i] < FRESH_WINDOW;
    const code = fresh ? FRESH_CODES[randInt(FRESH_CODES.length)] : pickGlyph(cube, i, rx, ry, rz);
    const color = fresh
      ? colorIndex(cube.color, BRIGHTEST)
      : pickColor(cube, rz, dx * dx + dy * dy + dz * dz);
    grid.put(sx, sy, rz, code, color);
  }
}

function applyWobble(sx, sy, cube, oscillation, stretch, nx, ny) {
  const half = cube.half;
  const vx = sx - cube.x;
  const vy = sy - cube.y;
  const along = vx * nx + vy * ny;
  const squash = -0.35 * oscillation * along;
  sx += nx * squash;
  sy += ny * squash;
  if (along > 0) {
    const q = Math.min(along / half, 2);
    const pull = stretch * half * 0.45 * q * q;
    sx += nx * pull;
    sy += ny * pull;
  }
  const jitter = stretch * half * 0.1;
  return [sx + (Math.random() - 0.5) * jitter, sy + (Math.random() - 0.5) * jitter];
}

/** The character depends on the point's rotated position and the cube's spin, so patterns flow as it turns. */
function pickGlyph(cube, i, rx, ry, rz) {
  const n = CHAR_CODES.length;
  const flow = Math.floor(((rx + 1.3 * ry + 0.7 * rz) / cube.half) * 2.2 + cube.spin.phase * 2.2);
  const index = Math.random() < FLICKER_CHANCE ? randInt(n) : wrap(cube.points.seed[i] + flow, n);
  return CHAR_CODES[index];
}

function pickColor(cube, rz, dentSquared) {
  if (dentSquared > DENT_GLOW) return colorIndex(Ramp.HOT, 2 + randInt(3));
  const nearness = clamp(0.5 - rz / (3.6 * cube.half), 0, 1);
  return colorIndex(cube.color, 1 + ((nearness * 3.99) | 0));
}
