import { AsciiButton } from '../components/AsciiButton.jsx';

/** Heads-up display while playing: cube count, how to play, restart and voice buttons. */
export function PlayHud({ stats, muted, onRestart, onToggleMute }) {
  const consumed = stats.total > 0 && stats.alive === 0;
  return (
    <div className="screen hud">
      <p className="dim hud-top">{`CUBE GAME // ${stats.mode} MODE // CUBES ${stats.alive}/${stats.total}`}</p>
      {consumed && <p className="hot banner blink">*** ALL CUBES CONSUMED ***</p>}
      <div className="hud-bottom">
        <span className="dim">{consumed ? 'ALL CUBES CONSUMED' : 'CLICK + HOLD + DRAG ANYWHERE TO PUSH THE CUBES'}</span>
        <span className="buttons">
          <AsciiButton label="RESTART" onClick={onRestart} />
          <AsciiButton label={muted ? 'VOICE OFF' : 'VOICE ON'} onClick={onToggleMute} />
        </span>
      </div>
    </div>
  );
}
