import { randRange } from '../math.js';

const MIN_HOLD = 1.5;
const MAX_HOLD = 4;
const MIN_RATE = 0.9;
const MAX_RATE = 2.0;
const EASING = 2;

/**
 * A cube's rotation about its own centre. Every few seconds it picks a new random axis (x, y or z)
 * and direction to spin around, easing toward it so the change looks natural.
 */
export class Spin {
  constructor() {
    this.angle = [randRange(0, 6.28), randRange(0, 6.28), randRange(0, 6.28)];
    this.rate = [0, 0, 0];
    this.target = [0, 0, 0];
    this.hold = 0;
    this.phase = 0; // grows as the cube turns; drives the changing characters
    this.matrix = new Float32Array(9);
    this.#updateMatrix();
  }

  update(dt) {
    this.hold -= dt;
    if (this.hold <= 0) this.#pickNewTarget();
    const k = 1 - Math.exp(-EASING * dt);
    for (let i = 0; i < 3; i++) {
      this.rate[i] += (this.target[i] - this.rate[i]) * k;
      this.angle[i] += this.rate[i] * dt;
    }
    this.phase += (Math.abs(this.rate[0]) + Math.abs(this.rate[1]) + Math.abs(this.rate[2])) * dt;
    this.#updateMatrix();
  }

  /** Turns a screen-space direction (x, y, 0) into the cube's own coordinates. */
  toLocal(nx, ny) {
    const m = this.matrix;
    return [m[0] * nx + m[3] * ny, m[1] * nx + m[4] * ny, m[2] * nx + m[5] * ny];
  }

  #pickNewTarget() {
    this.hold = randRange(MIN_HOLD, MAX_HOLD);
    const axis = (Math.random() * 3) | 0;
    const dominant = randRange(MIN_RATE, MAX_RATE) * (Math.random() < 0.5 ? -1 : 1);
    this.target = [randRange(-0.25, 0.25), randRange(-0.25, 0.25), randRange(-0.25, 0.25)];
    this.target[axis] = dominant;
  }

  #updateMatrix() {
    const [ax, ay, az] = this.angle;
    const [cx, cy, cz] = [Math.cos(ax), Math.cos(ay), Math.cos(az)];
    const [sx, sy, sz] = [Math.sin(ax), Math.sin(ay), Math.sin(az)];
    const m = this.matrix; // Rz * Ry * Rx
    m[0] = cz * cy; m[1] = cz * sy * sx - sz * cx; m[2] = cz * sy * cx + sz * sx;
    m[3] = sz * cy; m[4] = sz * sy * sx + cz * cx; m[5] = sz * sy * cx - cz * sx;
    m[6] = -sy;     m[7] = cy * sx;                m[8] = cy * cx;
  }
}
