import { useEffect, useRef, useState } from 'react';
import { AsciiButton } from '../components/AsciiButton.jsx';
import { TitleBanner } from '../components/TitleBanner.jsx';

const clampCount = (n, max) => Math.min(Math.max(n, 1), max);

/**
 * Asks which mode to play and how many cubes to create.
 * Modes and their cube limits come from the backend, which also has the final say on validation.
 */
export function AskScreen({ modes, busy, error, onCreate }) {
  const [modeId, setModeId] = useState(modes[0].id);
  const [value, setValue] = useState('1');
  const [localError, setLocalError] = useState(null);
  const inputRef = useRef(null);

  const mode = modes.find((m) => m.id === modeId);
  const maxCubes = mode.maxCubes;
  const digits = String(Math.max(...modes.map((m) => m.maxCubes))).length;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const adjust = (delta) => {
    setValue((current) => String(clampCount((parseInt(current, 10) || 0) + delta, maxCubes)));
    setLocalError(null);
  };

  const chooseMode = (next) => {
    setModeId(next.id);
    // keep the count legal for the newly chosen mode
    setValue((current) => (parseInt(current, 10) > next.maxCubes ? String(next.maxCubes) : current));
    setLocalError(null);
    inputRef.current?.focus();
  };

  const submit = () => {
    const count = parseInt(value, 10);
    if (Number.isNaN(count)) {
      setLocalError(`ENTER A NUMBER FROM 1 TO ${maxCubes} ?!`);
      return;
    }
    setLocalError(null);
    onCreate(count, modeId);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') submit();
    else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') adjust(1);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') adjust(-1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="screen ask">
      <TitleBanner />
      <div className="buttons">
        {modes.map((m) => (
          <AsciiButton key={m.id} label={m.label.toUpperCase()} selected={m.id === modeId} onClick={() => chooseMode(m)} />
        ))}
      </div>
      <p className="dim mode-note">
        {mode.destructive ? 'CUBES DENT, BREAK AND CONSUME EACH OTHER' : 'CUBES JUST BOUNCE - NOTHING EVER BREAKS'}
      </p>
      <p className="question">{`HOW MANY CUBES?  [ 1 - ${maxCubes} ]`}</p>
      <label className="entry">
        {'>  '}
        <input
          ref={inputRef}
          value={value}
          inputMode="numeric"
          aria-label="Number of cubes"
          maxLength={digits}
          onChange={(e) => {
            setValue(e.target.value.replace(/\D/g, '').slice(0, digits));
            setLocalError(null);
          }}
          onKeyDown={onKeyDown}
          size={digits}
        />
        {'  <'}
      </label>
      <div className="buttons">
        <AsciiButton label="-" onClick={() => adjust(-1)} />
        <AsciiButton label="+" onClick={() => adjust(1)} />
        <AsciiButton label="CREATE" onClick={submit} disabled={busy} />
      </div>
      <p className="dim">TYPE A NUMBER AND PRESS ENTER</p>
      {(localError || error) && <p className="hot">{localError || error}</p>}
    </div>
  );
}
