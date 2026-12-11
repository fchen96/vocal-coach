import {pitchHz} from './pitch.js';
export class StudioAudio {
  generation = 0;
  async open() {
    this.context ??= new (window.AudioContext || window.webkitAudioContext)();
    await this.context.resume();
    return this.context;
  }
  async listen(onPitch, onLost) {
    this.stop();
    const generation = this.generation;
    const context = await this.open();
    if (generation !== this.generation) return;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('unavailable');
    const stream = await navigator.mediaDevices.getUserMedia({audio: true});
    if (generation !== this.generation) {stream.getTracks().forEach(track => track.stop()); return;}
    this.stream = stream;
    stream.getAudioTracks()[0].onended = onLost;
    this.source = context.createMediaStreamSource(stream);
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 4096;
    this.source.connect(this.analyser);
    const samples = new Float32Array(this.analyser.fftSize);
    this.timer = setInterval(() => {
      this.analyser.getFloatTimeDomainData(samples);
      onPitch(pitchHz(samples, context.sampleRate), performance.now());
    }, 70);
  }
  async reference(hz) {
    this.stop();
    const generation = this.generation;
    const ctx = await this.open();
    if (generation !== this.generation) return;
    const oscillator = ctx.createOscillator(), gain = ctx.createGain();
    this.oscillator = oscillator;
    oscillator.frequency.value = hz;
    oscillator.connect(gain); gain.connect(ctx.destination);
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.001,t);
    gain.gain.exponentialRampToValueAtTime(0.17,t+0.04);
    gain.gain.exponentialRampToValueAtTime(0.001,t+1.15);
    oscillator.start(); oscillator.stop(t+1.2);
  }
  stop() {
    this.generation++;
    clearInterval(this.timer);
    this.stream?.getTracks().forEach(track => {track.onended = null; track.stop();});
    this.stream = null;
    this.source?.disconnect(); this.source = null;
    this.analyser?.disconnect(); this.analyser = null;
    if (this.oscillator) {this.oscillator.disconnect(); this.oscillator = null;}
  }
  close() {
    this.stop();
    if (this.context) this.context.close().catch(() => {});
    this.context = null;
  }
}
