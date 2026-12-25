import { useCallback, useEffect, useState } from 'react';
import { requestLayout } from '../../api/gameApi.js';

export const Phase = Object.freeze({ GATE: 'gate', ASK: 'ask', BUILD: 'build', PLAY: 'play' });

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The game's story: gate -> ask how many cubes -> build -> play.
 * Wires the engine, the backend and the audio together so the screens stay dumb.
 */
export function useGameFlow(engine, audio) {
  const [phase, setPhase] = useState(Phase.GATE);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // engine -> UI/audio
  useEffect(() => {
    if (!engine) return undefined;
    const stops = [
      engine.on('built', () => {
        setPhase(Phase.PLAY);
        audio.fx.built();
        audio.say('Construction complete. Push the cubes.');
      }),
      engine.on('collision', ({ strength }) => audio.fx.collision(strength)),
      engine.on('destroyed', () => audio.fx.destroyed()),
    ];
    return () => stops.forEach((stop) => stop());
  }, [engine, audio]);

  /** First click/key: browsers only allow sound after a gesture. */
  const enter = useCallback(() => {
    audio.unlock();
    audio.say('Welcome to cube game.');
    audio.say('How many cubes would you like to create?');
    setPhase(Phase.ASK);
  }, [audio]);

  const createCubes = useCallback(
    async (count, mode) => {
      if (!engine || busy) return;
      setBusy(true);
      setError(null);
      try {
        const layout = await requestLayout({ count, mode, ...engine.fieldSize });
        engine.start(layout);
        setPhase(Phase.BUILD);
        audio.say(`Constructing ${plural(count, 'cube')}${mode === 'SAFE' ? ' in safe mode' : ''}.`);
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy(false);
      }
    },
    [engine, audio, busy],
  );

  const restart = useCallback(() => {
    engine?.reset();
    setError(null);
    setPhase(Phase.ASK);
    audio.say('How many cubes?');
  }, [engine, audio]);

  const toggleMute = useCallback(() => {
    audio.setMuted(!muted);
    setMuted(!muted);
  }, [audio, muted]);

  return { phase, muted, error, busy, enter, createCubes, restart, toggleMute };
}
