import { clamp, smoothstep } from '../math.js';

const MAX_DENT = 0.75;
const DENT_DEPTH = 0.45;
const BULGE = 0.08;
const ROUGHNESS = 0.3;
const MAX_DEBRIS_ON_DESTROY = 500;

/**
 * Applies a collision to one cube: dents the side that was hit, bulges it slightly sideways, and breaks
 * off pieces as debris. Dents are measured against the original shape so repeated hits cannot compound
 * into runaway growth.
 *
 * @param hit {nx, ny, strength, contactX, contactY} nx/ny point from this cube toward the other one
 * @param rules physics settings from the backend
 * @param spawnDebris (piece) => void
 * @returns true if the cube was destroyed by this hit
 */
export function applyHit(cube, hit, rules, spawnDebris) {
  const { geometry, points } = cube;
  const { nx, ny, strength } = hit;
  cube.wobble.start(strength, nx, ny);

  const [lx, ly, lz] = cube.spin.toLocal(nx, ny);
  const breakChance = 0.05 + 0.5 * strength;

  for (let i = 0; i < geometry.count; i++) {
    if (!points.alive[i]) continue;
    const bx = geometry.x[i];
    const by = geometry.y[i];
    const bz = geometry.z[i];
    const px = bx + points.dentX[i];
    const py = by + points.dentY[i];
    const pz = bz + points.dentZ[i];
    const facing = (px * lx + py * ly + pz * lz) / (Math.hypot(px, py, pz) || 1);
    const weight = smoothstep(0.15, 0.85, facing);
    if (weight <= 0) continue;

    const along = bx * lx + by * ly + bz * lz;
    const push = DENT_DEPTH * strength * weight;
    const bulge = BULGE * strength * weight;
    const noise = ROUGHNESS * strength * weight;
    points.dentX[i] = dent(points.dentX[i], lx, bx, along, push, bulge, noise);
    points.dentY[i] = dent(points.dentY[i], ly, by, along, push, bulge, noise);
    points.dentZ[i] = dent(points.dentZ[i], lz, bz, along, push, bulge, noise);

    if (Math.random() < weight * weight * breakChance) {
      points.kill(i);
      spawnDebris(debrisFrom(cube, i, hit));
    }
  }

  if (points.aliveFraction < rules.destroyBelowFraction) {
    destroy(cube, hit, spawnDebris);
    return true;
  }
  return false;
}

function dent(current, axisNormal, base, along, push, bulge, noise) {
  const next = current - axisNormal * push + (base - along * axisNormal) * bulge + (Math.random() - 0.5) * noise;
  return clamp(next, -MAX_DENT, MAX_DENT);
}

function destroy(cube, hit, spawnDebris) {
  cube.dead = true;
  const { points } = cube;
  const step = Math.max(1, Math.floor(points.aliveCount / MAX_DEBRIS_ON_DESTROY));
  for (let i = 0; i < points.count; i += step) {
    if (points.alive[i]) spawnDebris(debrisFrom(cube, i, hit));
  }
}

function debrisFrom(cube, i, hit) {
  const { points } = cube;
  const known = !Number.isNaN(points.screenX[i]);
  return {
    x: known ? points.screenX[i] : cube.x,
    y: known ? points.screenY[i] : cube.y,
    z: points.screenZ[i],
    vx: cube.vx,
    vy: cube.vy,
    pullX: hit.contactX,
    pullY: hit.contactY,
    color: cube.color,
  };
}
