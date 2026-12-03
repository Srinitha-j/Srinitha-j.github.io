// Procedural Web Audio API Kuthu-Synth Beat Engine
// Zero external audio files required — syncs directly to the dance stage BPM.

window.Portfolio = window.Portfolio || {};

window.Portfolio.BeatEngine = class BeatEngine {
  constructor(onStep) {
    this.ctx = null;
    this.isPlaying = false;
    this.bpm = 126;
    this.step = 0; // 16th-note step 0..15
    this.timerId = null;
    this.onStep = onStep;
    this.nextNoteTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setBpm(bpm) {
    this.bpm = Math.max(88, Math.min(156, Number(bpm) || 126));
  }

  start() {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.04;
    this.scheduler();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  scheduler() {
    if (!this.isPlaying) return;
    const lookahead = 0.1;
    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.triggerStep(this.step, this.nextNoteTime);
      const secondsPer16th = 60 / this.bpm / 4;
      this.nextNoteTime += secondsPer16th;
      this.step = (this.step + 1) % 16;
    }
    this.timerId = setTimeout(() => this.scheduler(), 25);
  }

  triggerStep(step, time) {
    // Punchy Kuthu-inspired 4-bar groove pattern
    const kickSteps = [0, 3, 6, 8, 11, 14];
    const snareSteps = [4, 12];
    const hatSteps = [0, 2, 4, 6, 8, 10, 12, 14, 15];
    const bassNotes = {
      0: 65.41,  // C2
      3: 65.41,
      6: 77.78,  // Eb2
      8: 87.31,  // F2
      10: 98.0,  // G2
      14: 77.78,
    };
    const leadNotes = {
      0: 523.25, // C5
      2: 622.25, // Eb5
      4: 587.33, // D5
      6: 523.25,
      8: 698.46, // F5
      10: 622.25,
      12: 783.99, // G5
      14: 698.46,
    };

    if (kickSteps.includes(step)) this.playKick(time);
    if (snareSteps.includes(step)) this.playSnare(time);
    if (hatSteps.includes(step)) this.playHat(time, step % 4 === 2);
    if (bassNotes[step]) this.playBass(time, bassNotes[step]);
    if (leadNotes[step]) this.playLead(time, leadNotes[step]);

    // Notify visual engine on quarter-note beats and off-beats
    if (step % 4 === 0 || step === 6 || step === 14) {
      const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
      setTimeout(() => {
        if (this.isPlaying && this.onStep) this.onStep(step);
      }, delayMs);
    }
  }

  playKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    gain.gain.setValueAtTime(0.65, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  playSnare(time) {
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    noise.connect(filter).connect(gain).connect(this.ctx.destination);
    noise.start(time);
  }

  playHat(time, accent) {
    const bufferSize = this.ctx.sampleRate * 0.045;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.13 : 0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    noise.connect(filter).connect(gain).connect(this.ctx.destination);
    noise.start(time);
  }

  playBass(time, freq) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  playLead(time, freq) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(700, time + 0.12);
    gain.gain.setValueAtTime(0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  playChime() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.045);
      gain.gain.setValueAtTime(0.11, t + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.18);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.2);
    });
  }
}
