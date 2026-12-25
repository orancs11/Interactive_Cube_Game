import { CHAR_CODES } from '../constants.js';

/** The changing part of a cube's points: which are still alive, how dented they are, where they last drew. */
export class PointState {
  constructor(count) {
    this.count = count;
    this.alive = new Uint8Array(count).fill(1);
    this.aliveCount = count;
    this.dentX = new Float32Array(count);
    this.dentY = new Float32Array(count);
    this.dentZ = new Float32Array(count);
    this.seed = Int16Array.from({ length: count }, () => (Math.random() * CHAR_CODES.length) | 0);
    // last drawn screen position, used to place debris where a point actually was
    this.screenX = new Float32Array(count).fill(NaN);
    this.screenY = new Float32Array(count).fill(NaN);
    this.screenZ = new Float32Array(count);
  }

  kill(i) {
    if (!this.alive[i]) return false;
    this.alive[i] = 0;
    this.aliveCount--;
    return true;
  }

  get aliveFraction() {
    return this.aliveCount / this.count;
  }
}
