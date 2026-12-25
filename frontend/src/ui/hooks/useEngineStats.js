import { useEffect, useState } from 'react';

const EMPTY = { state: 'idle', buildFraction: 0, alive: 0, total: 0 };

/** The engine's live numbers (build progress, cubes left), updated about 10 times a second. */
export function useEngineStats(engine) {
  const [stats, setStats] = useState(EMPTY);
  useEffect(() => (engine ? engine.on('stats', setStats) : undefined), [engine]);
  return stats;
}
