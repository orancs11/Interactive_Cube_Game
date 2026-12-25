const DURATION = 3;
const WOBBLE_HZ = 15;
const WOBBLE_DECAY = 2.4;
const STRETCH_DECAY = 3;

/** The short-lived shudder and tidal stretch a cube shows right after being hit. */
export class Wobble {
  strength = 0;
  age = Infinity;
  nx = 1;
  ny = 0;

  /** @param nx,ny unit vector pointing from this cube toward the one that hit it */
  start(strength, nx, ny) {
    this.strength = strength;
    this.age = 0;
    this.nx = nx;
    this.ny = ny;
  }

  update(dt) {
    this.age += dt;
  }

  get active() {
    return this.age < DURATION && this.strength > 0.001;
  }

  /** Squash/stretch oscillation, fading out. */
  get oscillation() {
    return Math.cos(this.age * WOBBLE_HZ) * Math.exp(-this.age * WOBBLE_DECAY) * this.strength;
  }

  /** Pull toward the other cube, relaxing quickly. */
  get stretch() {
    return Math.exp(-this.age * STRETCH_DECAY) * this.strength;
  }
}
