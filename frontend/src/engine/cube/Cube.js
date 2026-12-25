import { CubeGeometry } from './CubeGeometry.js';
import { PointState } from './PointState.js';
import { Spin } from './Spin.js';
import { Wobble } from './Wobble.js';

/** One cube: where it is and how it moves, plus its shape, spin and damage state. */
export class Cube {
  /**
   * @param placement {id, x, y, half, color, buildDelaySeconds} from the backend
   * @param collisionRadiusFactor collision circle radius as a multiple of `half`
   */
  constructor(placement, collisionRadiusFactor) {
    this.id = placement.id;
    this.x = placement.x;
    this.y = placement.y;
    this.vx = 0;
    this.vy = 0;
    this.half = placement.half;
    this.radius = placement.half * collisionRadiusFactor;
    this.color = placement.color;
    this.buildDelay = placement.buildDelaySeconds;
    this.pushResponse = 1; // how strongly this cube reacts to a drag (set by the engine)
    this.progress = 0; // build progress 0..1
    this.dead = false;

    this.geometry = new CubeGeometry(this.half);
    this.points = new PointState(this.geometry.count);
    this.spin = new Spin();
    this.wobble = new Wobble();
  }

  /** Heavier while whole; loses mass as pieces break off. */
  get mass() {
    return this.half * this.half * (0.25 + 0.75 * this.points.aliveFraction);
  }

  get isBuilt() {
    return this.progress >= 1;
  }

  update(dt) {
    this.spin.update(dt);
    this.wobble.update(dt);
  }

  keepInside(width, height) {
    this.x = Math.min(Math.max(this.x, this.radius), Math.max(this.radius, width - this.radius));
    this.y = Math.min(Math.max(this.y, this.radius), Math.max(this.radius, height - this.radius));
  }
}
