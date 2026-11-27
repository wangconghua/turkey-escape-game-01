// All sound is synthesised with WebAudio — no audio files to load,
// so the game stays a handful of static files and plays offline.
// A cheerful plucked melody loops under the run; one-shots mark
// jumps, pickups, stumbles, the farmer's shouts and the endings.

export class AudioEngine {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    // A bouncy little Thanksgiving-morning tune (C major pentatonic).
    this.melody = [
      523, 0, 659, 0, 784, 0, 659, 0,
      587, 0, 659, 0, 523, 0, 392, 0,
      523, 0, 659, 0, 880, 0, 784, 659,
      587, 659, 523, 0, 392, 0, 0, 0,
    ];
    this.bass = [131, 0, 165, 0, 196, 0, 165, 0, 175, 0, 165, 0, 131, 0, 98, 0];
  }

  // Browsers only let audio start after a user gesture; call this from
  // the first key press or click, and every sound after it is live.
  unlock() {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.context) void this.context.resume();
  }

  _tone(freq, startIn, duration, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + startIn;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  _noise(startIn, duration, volume, lowpass) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + startIn;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    source.connect(filter).connect(gain).connect(this.context.destination);
    source.start(t0);
  }

  jump() {
    this._tone(280, 0, 0.18, 'sine', 0.22, 620);
  }

  land() {
    this._noise(0, 0.08, 0.1, 500);
  }

  pickup() {
    this._tone(880, 0, 0.09, 'triangle', 0.2);
    this._tone(1318, 0.07, 0.14, 'triangle', 0.18);
  }

  pie() {
    [523, 659, 784, 1046].forEach((f, i) => this._tone(f, i * 0.06, 0.12, 'triangle', 0.2));
  }

  feather() {
    [784, 988, 1175, 1568].forEach((f, i) => this._tone(f, i * 0.05, 0.12, 'sine', 0.18));
  }

  stumble() {
    this._noise(0, 0.25, 0.3, 900);
    this._tone(220, 0, 0.3, 'sawtooth', 0.16, 110);
  }

  // The farmer's "HEY! GET BACK HERE!" — two gruff barks.
  farmerShout() {
    this._tone(180, 0, 0.16, 'square', 0.12, 140);
    this._tone(160, 0.18, 0.22, 'square', 0.12, 110);
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => this._tone(f, i * 0.16, 0.22, 'sawtooth', 0.14));
  }

  escaped() {
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this._tone(f, i * 0.09, 0.22, 'triangle', 0.2));
  }

  startMusic() {
    if (!this.context || this.musicTimer) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const note = this.melody[this.musicStep % this.melody.length];
      const bass = this.bass[Math.floor(this.musicStep / 2) % this.bass.length];
      if (note) this._tone(note, 0, 0.16, 'triangle', 0.07);
      if (bass && this.musicStep % 2 === 0) this._tone(bass, 0, 0.3, 'sine', 0.09);
      this.musicStep++;
    }, 170);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
