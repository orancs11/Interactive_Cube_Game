import { useEffect } from 'react';
import { TitleBanner } from '../components/TitleBanner.jsx';

/** First screen. Browsers only allow sound after a user gesture, so we wait for a click or key. */
export function GateScreen({ onEnter }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      onEnter();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnter]);

  return (
    <div className="screen gate" onClick={onEnter} role="button" tabIndex={0}>
      <TitleBanner />
      <p className="info">$$ SYSTEM ONLINE $$</p>
      <p className="prompt blink">[ CLICK OR PRESS ANY KEY TO INITIALIZE ]</p>
      <p className="dim small">sound on / voice on</p>
    </div>
  );
}
