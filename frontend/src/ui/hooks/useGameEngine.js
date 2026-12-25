import { useEffect, useState } from 'react';
import { GameEngine } from '../../engine/index.js';

/**
 * Creates the engine on the canvas once the backend config has arrived, keeps it sized to the window,
 * and tears it down on unmount.
 * @returns the engine, or null until it exists
 */
export function useGameEngine(canvasRef, config) {
  const [engine, setEngine] = useState(null);

  useEffect(() => {
    if (!config || !canvasRef.current) return undefined;
    const instance = new GameEngine(canvasRef.current, config);
    const fit = () => instance.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    fit();
    instance.run();
    window.addEventListener('resize', fit);
    setEngine(instance);
    return () => {
      window.removeEventListener('resize', fit);
      instance.dispose();
      setEngine(null);
    };
  }, [canvasRef, config]);

  return engine;
}
