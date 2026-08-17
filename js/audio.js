/**
 * LATTICE X — TACTILE SOUND ENGINE
 * Pure Web Audio API micro-haptics. Zero external audio asset dependencies.
 * Inspired by Teenage Engineering & Linear tactile feedback.
 */

class LatticeAudio {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem("lattice_audio_feedback") === "true";
  }

  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem("lattice_audio_feedback", this.enabled.toString());
    if (this.enabled) {
      this.playCaptureCommit();
    }
    return this.enabled;
  }

  playTick() {
    if (!this.enabled) return;
    try {
      this.init();
      if (this.ctx.state === "suspended") this.ctx.resume();

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.015);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.015);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.018);
    } catch (e) {}
  }

  playCaptureCommit() {
    if (!this.enabled) return;
    try {
      this.init();
      if (this.ctx.state === "suspended") this.ctx.resume();

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.07);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.075);
    } catch (e) {}
  }
}

const latticeAudio = new LatticeAudio();
