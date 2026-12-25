import { Cube } from '../src/engine/cube/Cube.js';

export const PHYSICS = {
  drag: 0.25, restitution: 0.55, pushStrength: 3.2, maxSpeed: 1500,
  collisionCooldownSeconds: 0.2, minImpactSpeed: 40, impactRange: 700, destroyBelowFraction: 0.12,
  pushSpread: 0.5, pushResponseMin: 0.6, pushResponseMax: 1.4, safeRestitution: 0.95,
};

export const makeCube = (over = {}) =>
  new Cube({ id: 0, x: 200, y: 200, half: 40, color: 0, buildDelaySeconds: 0, ...over }, 1.5);
