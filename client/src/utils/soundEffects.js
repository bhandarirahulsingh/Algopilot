/**
 * Web Audio API Game Sound Effects Engine for AlgoPilot (Candy Crush / Duolingo Style)
 * Uses high-quality mathematical oscillators and filters.
 * Zero external audio assets required; zero latency; works offline and on any device.
 */

class SoundEffectsEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  getAudioContext() {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // 1. Gentle Bubble/Node Click (When clicking active level or question)
  playNodeClick() {
    if (!this.enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      // Audio autoplay policies or muted
    }
  }

  // 2. Locked Level Thud (When clicking locked node)
  playLockedClick() {
    if (!this.enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.14);
    } catch (e) {}
  }

  // 3. Problem Solved / Accepted Ding (Candy Crush "Sweet!" / Duolingo Level Ding)
  playProblemAccepted() {
    if (!this.enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      // Sparkling ascending major triad: C5 (523Hz) -> E5 (659Hz) -> G5 (784Hz) -> C6 (1046Hz)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      const noteDelay = 0.07;

      notes.forEach((freq, idx) => {
        const startTime = ctx.currentTime + idx * noteDelay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.22, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.36);
      });
    } catch (e) {}
  }

  // 4. Topic Mastery Fanfare (Triumphal chord fanfare for full topic completion)
  playMasteryFanfare() {
    if (!this.enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      // Chord 1: F Major (F4, A4, C5)
      // Chord 2: G Major (G4, B4, D5)
      // Chord 3: C Major High (C5, E5, G5, C6) with lingering chime
      const chords = [
        { time: 0.0, notes: [349.23, 440.00, 523.25], dur: 0.22 },
        { time: 0.22, notes: [392.00, 493.88, 587.33], dur: 0.25 },
        { time: 0.48, notes: [523.25, 659.25, 783.99, 1046.50], dur: 0.75 },
      ];

      chords.forEach((chord) => {
        const chordStartTime = ctx.currentTime + chord.time;
        chord.notes.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, chordStartTime);

          gain.gain.setValueAtTime(0.001, chordStartTime);
          gain.gain.linearRampToValueAtTime(0.18, chordStartTime + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, chordStartTime + chord.dur);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(chordStartTime);
          osc.stop(chordStartTime + chord.dur + 0.05);
        });
      });
    } catch (e) {}
  }
}

export const soundEffects = new SoundEffectsEngine();
export default soundEffects;
