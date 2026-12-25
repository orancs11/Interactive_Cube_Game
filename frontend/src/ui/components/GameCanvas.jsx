/** The full-window canvas the engine draws on. Pointer handlers are only attached while pushing is allowed. */
export function GameCanvas({ canvasRef, pointerHandlers }) {
  return <canvas ref={canvasRef} className="stage" {...pointerHandlers} />;
}
