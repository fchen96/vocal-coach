import {pitchHz} from './pitch.js';
import {Microphone} from './microphone.js';
export class StudioAudio {
  generation = 0;
  async open() {
    this.context ??= new (window.AudioContext || window.webkitAudioContext)();
    await this.context.resume();
    return this.context;
  }
  async listen(onPitch, onLost, options) {
    this.stop();
    const generation = this.generation;
    const context = onPitch ? await this.open() : null;
    if (generation !== this.generation) return;
    const microphone = new Microphone();
    this.microphone = microphone;
    const stream = await microphone.open(options);
    if (generation !== this.generation) { microphone.close(); return; }
    this.track = stream.getAudioTracks()[0];
    this.track.addEventListener('ended', onLost);
    this.onLost = onLost;
    if (!context) return stream;
    this.source = context.createMediaStreamSource(stream);
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 4096;
    this.source.connect(this.analyser);
    const samples = new Float32Array(this.analyser.fftSize);
    this.timer = setInterval(() => {
      this.analyser.getFloatTimeDomainData(samples);
      onPitch(pitchHz(samples, context.sampleRate), performance.now());
    }, 70);
    return stream;
  }
  async playNotes(frequencies, interval = 0.55) {
    this.stop();
    const generation = this.generation;
    const context = await this.open();
    if (generation !== this.generation) return null;
    const duration = interval * 0.83;
    const start = context.currentTime + 0.04;
    this.notes = frequencies.map((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const time = start + interval * index;
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(context.destination);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(0.17, time + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      oscillator.start(time);
      oscillator.stop(time + duration);
      return gain;
    });
    return 40 + interval * frequencies.length * 1000;
  }
  stop() {
    this.generation++;
    clearInterval(this.timer);
    this.track?.removeEventListener('ended', this.onLost);
    this.track = null;
    this.microphone?.close();
    this.microphone = null;
    this.source?.disconnect(); this.source = null;
    this.analyser?.disconnect(); this.analyser = null;
    this.notes?.forEach(gain => gain.disconnect());
    this.notes = null;
  }
  close() {
    this.stop();
    if (this.context) this.context.close().catch(() => {});
    this.context = null;
  }
}
