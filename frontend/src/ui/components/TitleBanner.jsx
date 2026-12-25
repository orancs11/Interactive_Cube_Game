import { useEffect, useMemo, useState } from 'react';
import { buildTitle, renderTitleLines } from '../../engine/index.js';
import { useViewportCols } from '../hooks/useViewportCols.js';

const SHIMMER_MS = 350;

/** "CUBE GAME" in big pixel letters made of heavy special characters that slowly shimmer. */
export function TitleBanner({ text = 'CUBE GAME' }) {
  const cols = useViewportCols();
  const title = useMemo(() => buildTitle(text, cols), [text, cols]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), SHIMMER_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <pre className="title" role="img" aria-label={text}>
      {renderTitleLines(title, tick).join('\n')}
    </pre>
  );
}
