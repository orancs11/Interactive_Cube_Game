import { asciiBar, plural } from '../format.js';

/** Progress line shown while the cubes are being built. */
export function BuildScreen({ stats }) {
  const percent = Math.round(stats.buildFraction * 100);
  return (
    <div className="screen bottom">
      <p className="info">{`CONSTRUCTING ${plural(stats.total, 'CUBE')}  ${asciiBar(stats.buildFraction)} ${percent}%`}</p>
    </div>
  );
}
