import { useEffect, useState } from 'react';
import { fetchConfig } from '../../api/gameApi.js';

/** Loads the game rules from the backend once. @returns {{status: 'loading'|'ready'|'error', config, error}} */
export function useGameConfig() {
  const [state, setState] = useState({ status: 'loading', config: null, error: null });

  useEffect(() => {
    let cancelled = false;
    fetchConfig()
      .then((config) => !cancelled && setState({ status: 'ready', config, error: null }))
      .catch((error) => !cancelled && setState({ status: 'error', config: null, error: error.message }));
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
