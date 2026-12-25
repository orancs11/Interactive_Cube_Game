export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** 0 below `from`, 1 above `to`, smooth in between. */
export const smoothstep = (from, to, v) => {
  const t = clamp((v - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

export const randRange = (lo, hi) => lo + Math.random() * (hi - lo);
export const randInt = (n) => (Math.random() * n) | 0;

/** Modulo that stays non-negative. */
export const wrap = (i, n) => ((i % n) + n) % n;
