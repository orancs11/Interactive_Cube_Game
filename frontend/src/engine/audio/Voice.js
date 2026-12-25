/** Text-to-speech with a low, slow, robotic delivery. Does nothing if the browser has no speech support. */
export class Voice {
  muted = false;

  constructor(synth = globalThis.speechSynthesis) {
    this.synth = synth;
    this.synth?.getVoices(); // some browsers load voices lazily
  }

  speak(text) {
    if (this.muted || !this.synth) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 0.2;
    utterance.volume = 1;
    const voice = this.#pickVoice();
    if (voice) utterance.voice = voice;
    this.synth.speak(utterance);
  }

  mute(muted) {
    this.muted = muted;
    if (muted) this.synth?.cancel();
  }

  #pickVoice() {
    const english = this.synth.getVoices().filter((v) => /^en/i.test(v.lang));
    const robotic = /espeak|google uk english male|daniel|fred|alex|david|guy|ryan|male/i;
    return english.find((v) => robotic.test(v.name)) ?? english[0];
  }
}
