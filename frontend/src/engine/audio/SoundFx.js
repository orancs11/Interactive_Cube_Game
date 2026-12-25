/** Small synthesised sound effects. The audio context is created on the first user gesture (browser rule). */
export class SoundFx {
  muted = false;
  #context = null;

  unlock() {
    if (this.#context) return;
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (Context) this.#context = new Context();
  }

  mute(muted) {
    this.muted = muted;
  }

  /** Low boom for a collision; `strength` is 0..1. */
  collision(strength) {
    this.#tone(40 + 120 * strength, 25, 0.5, 0.05 + 0.18 * strength, 'sawtooth');
  }

  destroyed() {
    this.#tone(80, 20, 1.2, 0.2, 'sawtooth');
  }

  built() {
    this.#tone(440, 880, 0.3, 0.12, 'square');
  }

  #tone(from, to, seconds, volume, type) {
    const ctx = this.#context;
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  }
}
