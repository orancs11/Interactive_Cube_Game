import { useEffect, useState } from 'react';
import { measureCell } from '../../engine/index.js';

const columns = () => Math.floor(window.innerWidth / measureCell(window.devicePixelRatio || 1).cellW);

/** How many character columns fit across the window (the title picks its size from this). */
export function useViewportCols() {
  const [cols, setCols] = useState(columns);
  useEffect(() => {
    const update = () => setCols(columns());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return cols;
}
