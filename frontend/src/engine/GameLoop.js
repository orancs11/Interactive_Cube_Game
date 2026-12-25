const MAX_FRAME_SECONDS = 1 / 30;

/** requestAnimationFrame wrapper that hands `update` a clamped delta time. */
export class GameLoop {
  #frame = 0;
  #last = 0;

  constructor(update, render) {
    this.update = update;
    this.render = render;
  }

  start() {
    if (this.#frame) return;
    this.#last = performance.now();
    const tick = (now) => {
      const dt = Math.min(MAX_FRAME_SECONDS, (now - this.#last) / 1000);
      this.#last = now;
      this.update(dt);
      this.render();
      this.#frame = requestAnimationFrame(tick);
    };
    this.#frame = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }
}
