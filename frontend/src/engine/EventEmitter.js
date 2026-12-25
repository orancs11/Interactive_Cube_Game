/** Minimal publish/subscribe so the engine can talk to the UI without knowing about it. */
export class EventEmitter {
  #listeners = new Map();

  /** @returns {() => void} unsubscribe function */
  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(listener);
    return () => this.#listeners.get(event)?.delete(listener);
  }

  emit(event, payload) {
    this.#listeners.get(event)?.forEach((listener) => listener(payload));
  }

  clear() {
    this.#listeners.clear();
  }
}
