import { useCallback, useEffect, useRef } from 'react';

/**
 * Click, hold and drag anywhere on the canvas to push the cubes.
 * @returns pointer handlers to spread onto the canvas
 */
export function usePointerPush(engine) {
  const last = useRef(null);

  useEffect(() => {
    const release = () => {
      last.current = null;
    };
    window.addEventListener('blur', release);
    return () => window.removeEventListener('blur', release);
  }, []);

  const onPointerDown = useCallback((e) => {
    last.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is only a nicety: keeps the drag going when the pointer leaves the window */
    }
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!last.current || !engine) return;
      engine.push(e.clientX - last.current.x, e.clientY - last.current.y, e.clientX, e.clientY);
      last.current = { x: e.clientX, y: e.clientY };
    },
    [engine],
  );

  const onPointerUp = useCallback(() => {
    last.current = null;
  }, []);

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}
