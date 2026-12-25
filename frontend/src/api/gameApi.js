/** Everything the frontend asks of the Spring backend. */

export class ApiError extends Error {}

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new ApiError('Cannot reach the game server');
  }
  if (!response.ok) {
    // Spring replies with an RFC 7807 problem body; its `detail` is written to be shown to the player.
    const problem = await response.json().catch(() => null);
    throw new ApiError(problem?.detail ?? `Request failed (${response.status})`);
  }
  return response.json();
}

/** Game rules and physics tuning. */
export const fetchConfig = () => request('/api/config');

/** Where to put `count` cubes on a playfield of `width` x `height` pixels, for the given game mode. */
export const requestLayout = ({ count, mode, width, height }) =>
  request('/api/layout', { method: 'POST', body: JSON.stringify({ count, mode, width, height }) });
