// Bloomfield Garden — every sound is synthesised with WebAudio: no audio files.
export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.birdTimer = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  plant() { this.tone(320, 0.12, 'triangle', 0.22, 520); }
  water() { this.noise(0.45, 0.18, 900); this.tone(180, 0.3, 'sine', 0.08, 90); }
  harvest() { this.tone(523, 0.12, 'triangle', 0.2); setTimeout(() => this.tone(659, 0.12, 'triangle', 0.2), 90); setTimeout(() => this.tone(784, 0.2, 'triangle', 0.22), 180); }
  coin() { this.tone(988, 0.1, 'square', 0.08); setTimeout(() => this.tone(1319, 0.18, 'square', 0.08), 80); }
  buy() { this.tone(440, 0.08, 'triangle', 0.15); setTimeout(() => this.tone(587, 0.1, 'triangle', 0.15), 70); }
  error() { this.tone(160, 0.18, 'sawtooth', 0.12, 110); }
  squish() { this.noise(0.12, 0.2, 500); this.tone(220, 0.12, 'sine', 0.18, 70); }
  shovel() { this.noise(0.2, 0.15, 700); }
  rain() { this.noise(0.6, 0.06, 600); }
  dayEnd() {
    const notes = [523, 587, 659, 784];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.18), i * 130));
  }
  win() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.2), i * 150));
  }
  lose() {
    const notes = [392, 330, 262];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'sine', 0.18), i * 200));
  }

  // Occasional birdsong while playing; called every frame with dt.
  update(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.birdTimer -= dt;
    if (this.birdTimer <= 0) {
      this.birdTimer = 6 + Math.random() * 9;
      const base = 2200 + Math.random() * 1200;
      this.tone(base, 0.08, 'sine', 0.05, base * 1.3);
      setTimeout(() => this.tone(base * 1.15, 0.07, 'sine', 0.04, base * 0.9), 120);
    }
  }
}
