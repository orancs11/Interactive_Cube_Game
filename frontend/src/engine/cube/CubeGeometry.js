import { clamp } from '../math.js';

const POINT_SPACING_PX = 8.5;
const EDGE_START = 0.02;
const EDGE_STAGGER = 0.012;
const EDGE_GROW = 0.12;
const FACE_START = 0.3;
const FACE_STAGGER = 0.07;
const FACE_SPREAD = 0.25;
const LAST_THRESHOLD = 0.94; // normalising divisor so the final point appears exactly at progress 1

/** How many samples to take along one cube edge so points sit about one cell apart. */
export const samplesPerEdge = (half) => clamp(Math.round((2 * half) / POINT_SPACING_PX), 6, 40);

/**
 * The points a cube is made of, in cube-local units (-1..1), plus a "build threshold" per point:
 * the build progress (0..1) at which that point appears. Edges grow first, then faces fill from the middle out.
 */
export class CubeGeometry {
  constructor(half) {
    const n = samplesPerEdge(half);
    const xs = [];
    const ys = [];
    const zs = [];
    const thresholds = [];
    const add = (x, y, z, t) => {
      xs.push(x);
      ys.push(y);
      zs.push(z);
      thresholds.push(t / LAST_THRESHOLD);
    };
    CubeGeometry.#addEdges(n, add);
    CubeGeometry.#addFaces(n, add);

    this.count = xs.length;
    this.x = Float32Array.from(xs);
    this.y = Float32Array.from(ys);
    this.z = Float32Array.from(zs);
    this.threshold = Float32Array.from(thresholds);
  }

  static #addEdges(n, add) {
    let edge = 0;
    for (let axis = 0; axis < 3; axis++) {
      for (let s1 = -1; s1 <= 1; s1 += 2) {
        for (let s2 = -1; s2 <= 1; s2 += 2) {
          for (let k = 0; k <= n; k++) {
            const t = k / n;
            const p = [0, 0, 0];
            p[axis] = -1 + 2 * t;
            p[(axis + 1) % 3] = s1;
            p[(axis + 2) % 3] = s2;
            add(p[0], p[1], p[2], EDGE_START + edge * EDGE_STAGGER + t * EDGE_GROW);
          }
          edge++;
        }
      }
    }
  }

  static #addFaces(n, add) {
    let face = 0;
    for (let axis = 0; axis < 3; axis++) {
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 1; i < n; i++) {
          for (let j = 1; j < n; j++) {
            const u = -1 + (2 * i) / n;
            const v = -1 + (2 * j) / n;
            const p = [0, 0, 0];
            p[axis] = side;
            p[(axis + 1) % 3] = u;
            p[(axis + 2) % 3] = v;
            const fromCentre = Math.hypot(u, v) / Math.SQRT2;
            add(p[0], p[1], p[2], FACE_START + face * FACE_STAGGER + FACE_SPREAD * fromCentre + Math.random() * 0.03);
          }
        }
        face++;
      }
    }
  }
}
