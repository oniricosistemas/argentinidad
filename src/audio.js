const LEVEL_NOTES = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23];
const BOSS_NOTES = [146.83, 146.83, 220, 196, 146.83, 261.63, 220, 164.81];
const EFFECTS = {
  jump: { frequency: 420, duration: 0.1, type: 'triangle' },
  shot: { frequency: 190, duration: 0.07, type: 'square' },
  hit: { frequency: 125, duration: 0.12, type: 'sawtooth' },
  hurt: { frequency: 82, duration: 0.2, type: 'triangle' },
  power: { frequency: 660, duration: 0.16, type: 'square' },
  checkpoint: { frequency: 520, duration: 0.22, type: 'triangle' },
};

export class AudioSystem {
  constructor() {
    this.context = null;
    this.enabled = false;
    this.paused = false;
    this.musicMode = 'level';
    this.musicTimer = null;
    this.musicStep = 0;
  }

  getContext() {
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContext) return null;
    if (!this.context) this.context = new AudioContext();
    return this.context;
  }

  async setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      this.stopMusic();
      if (this.context?.state === 'running') {
        try { await this.context.suspend(); } catch { /* Muting still stops future notes. */ }
      }
      return;
    }
    const context = this.getContext();
    if (!context) return;
    try { if (context.state === 'suspended') await context.resume(); } catch { return; }
    if (!this.paused) this.startMusic(this.musicMode);
  }

  setMusicMode(mode) {
    this.musicMode = mode === 'boss' ? 'boss' : 'level';
    if (this.enabled && !this.paused) this.startMusic(this.musicMode);
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.paused) this.stopMusic();
    else if (this.enabled) this.startMusic(this.musicMode);
  }

  playEffect(name) {
    if (!this.enabled) return;
    const context = this.getContext();
    if (!context) return;
    if (context.state === 'suspended') void context.resume().catch(() => {});
    const effect = EFFECTS[name] || EFFECTS.hit;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = effect.type;
    oscillator.frequency.setValueAtTime(effect.frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + effect.duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + effect.duration + 0.01);
  }

  startMusic(mode = 'level') {
    this.stopMusic();
    const context = this.getContext();
    if (!this.enabled || this.paused || !context) return;
    const notes = mode === 'boss' ? BOSS_NOTES : LEVEL_NOTES;
    const interval = mode === 'boss' ? 120 : 180;
    this.musicStep = 0;
    this.musicTimer = globalThis.setInterval(() => {
      if (!this.enabled || this.paused || context.state !== 'running') return;
      const now = context.currentTime;
      const note = notes[this.musicStep++ % notes.length];
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = mode === 'boss' ? 'sawtooth' : 'square';
      oscillator.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(mode === 'boss' ? 0.028 : 0.018, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + interval / 1000 * 0.82);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + interval / 1000 * 0.9);
    }, interval);
  }

  stopMusic() {
    if (this.musicTimer !== null) globalThis.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
