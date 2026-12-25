/** Pure collision helpers for circular cubes. All speeds are pixels per second. */

/** Reflects a cube off the playfield edges. Only the velocity flips; the cube's shape is never touched. */
export function reflectOffWalls(cube, width, height) {
  const r = cube.radius;
  if (cube.x < r) {
    cube.x = r;
    cube.vx = Math.abs(cube.vx);
  } else if (cube.x > width - r) {
    cube.x = width - r;
    cube.vx = -Math.abs(cube.vx);
  }
  if (cube.y < r) {
    cube.y = r;
    cube.vy = Math.abs(cube.vy);
  } else if (cube.y > height - r) {
    cube.y = height - r;
    cube.vy = -Math.abs(cube.vy);
  }
}

/**
 * Checks two cubes and, if they overlap, pushes them apart (lighter one moves more).
 * @returns {{nx:number, ny:number}|null} unit vector from a to b, or null when not touching
 */
export function separateIfOverlapping(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const minDistance = a.radius + b.radius;
  if (distance >= minDistance || distance < 1e-3) return null;

  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = minDistance - distance;
  const total = a.mass + b.mass;
  a.x -= nx * overlap * (b.mass / total);
  a.y -= ny * overlap * (b.mass / total);
  b.x += nx * overlap * (a.mass / total);
  b.y += ny * overlap * (a.mass / total);
  return { nx, ny };
}

/**
 * Applies the collision impulse to two cubes that are touching.
 * @returns impact speed along the contact normal, or 0 if they were already moving apart
 */
export function bounce(a, b, nx, ny, restitution) {
  const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (approach >= 0) return 0;
  const impulse = (-(1 + restitution) * approach) / (1 / a.mass + 1 / b.mass);
  a.vx -= (impulse / a.mass) * nx;
  a.vy -= (impulse / a.mass) * ny;
  b.vx += (impulse / b.mass) * nx;
  b.vy += (impulse / b.mass) * ny;
  return -approach;
}
