import { SoundFx } from './SoundFx.js';
import { Voice } from './Voice.js';

/** One switch for all sound: the robot voice and the effects. */
export class GameAudio {
  constructor(voice = new Voice(), fx = new SoundFx()) {
    this.voice = voice;
    this.fx = fx;
  }

  get muted() {
    return this.voice.muted;
  }

  unlock() {
    this.fx.unlock();
  }

  say(text) {
    this.voice.speak(text);
  }

  setMuted(muted) {
    this.voice.mute(muted);
    this.fx.mute(muted);
  }
}
