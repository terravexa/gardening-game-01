// Sunpatch Garden — synthesized sound effects (WebAudio, no assets).
// One clear job: every blip, splash and jingle the game plays, made from
// oscillators and filtered noise. Nothing is loaded from a file.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.5, when = 0, slideTo = null) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.4, freq = 1200, when = 0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  click() { this.tone(660, 0.06, 'triangle', 0.25); }
  plant() {
    this.noise(0.12, 0.25, 500);
    this.tone(220, 0.14, 'sine', 0.4, 0.02, 330);
  }
  water() {
    this.noise(0.35, 0.35, 2400);
    this.tone(880, 0.1, 'sine', 0.12, 0.05, 1320);
    this.tone(1320, 0.12, 'sine', 0.1, 0.16, 1760);
  }
  harvest() {
    this.tone(523, 0.12, 'triangle', 0.4);
    this.tone(659, 0.12, 'triangle', 0.4, 0.09);
    this.tone(784, 0.2, 'triangle', 0.45, 0.18);
  }
  coin() {
    this.tone(988, 0.09, 'square', 0.16);
    this.tone(1319, 0.16, 'square', 0.16, 0.07);
  }
  buy() { this.tone(740, 0.08, 'triangle', 0.3); this.tone(988, 0.12, 'triangle', 0.3, 0.07); }
  error() { this.tone(160, 0.18, 'sawtooth', 0.25, 0, 110); }
  weed() { this.noise(0.15, 0.3, 900); this.tone(330, 0.1, 'triangle', 0.25, 0.05, 440); }
  dayEnd() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.35, i * 0.13));
  }
  seasonWin() {
    const notes = [523, 659, 784, 1047, 1319, 1568];
    notes.forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.35, i * 0.14));
  }
  rain() { this.noise(0.6, 0.12, 3000); }
}
