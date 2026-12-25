import { useEffect } from 'react';

/** Runs `bindings[key]` when that key is pressed outside of text fields. Keys are matched case-insensitively. */
export function useHotkeys(bindings, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement) return;
      const action = bindings[e.key.toLowerCase()];
      if (action) action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bindings, enabled]);
}
