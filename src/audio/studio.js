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
    this.stream?.getTracks().forEach(track => {track.onended = null; track.stop();});
    this.stream = null;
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
