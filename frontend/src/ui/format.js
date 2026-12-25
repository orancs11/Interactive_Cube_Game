/** `[####------]` style progress bar. */
export function asciiBar(fraction, width = 24) {
  const filled = Math.round(Math.min(Math.max(fraction, 0), 1) * width);
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}]`;
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 'S'}`;
