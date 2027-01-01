import { AUDIO_PATH, TOTAL_DURATION } from './timeline';

export class AudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private bassEnergy = 0;

  constructor() {
    this.audio = new Audio();
    this.audio.crossOrigin = 'anonymous';
    this.audio.preload = 'metadata';
    this.audio.src = AUDIO_PATH;
    this.audio.volume = 0.92;
  }

  private ensureContext() {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.sourceNode = this.ctx.createMediaElementSource(this.audio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } catch {
      return;
    }
  }

  async play(): Promise<boolean> {
    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    try {
      await this.audio.play();
      return true;
    } catch {
      return false;
    }
  }

  pause() {
    this.audio.pause();
  }

  seek(timeSec: number) {
    const safe = Math.max(0, Math.min(this.audio.duration || TOTAL_DURATION, timeSec));
    if (Number.isFinite(safe)) {
      this.audio.currentTime = safe;
    }
  }

  setMuted(m: boolean) {
    this.audio.muted = m;
  }

  get currentTime(): number {
    return this.audio.currentTime || 0;
  }

  get duration(): number {
    return Number.isFinite(this.audio.duration) && this.audio.duration > 0
      ? this.audio.duration
      : TOTAL_DURATION;
  }

  get isPlaying(): boolean {
    return !this.audio.paused && !this.audio.ended;
  }

  sampleBass(): number {
    if (!this.analyser || !this.freqData || this.audio.paused) {
      this.bassEnergy *= 0.9;
      return this.bassEnergy;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let bassSum = 0;
    const bassBins = 8;
    for (let i = 0; i < bassBins; i++) {
      bassSum += this.freqData[i];
    }
    const bassRaw = bassSum / (bassBins * 255);
    this.bassEnergy = this.bassEnergy * 0.72 + bassRaw * 0.28;
    return this.bassEnergy;
  }

  onEnded(cb: () => void) {
    this.audio.addEventListener('ended', cb);
    return () => this.audio.removeEventListener('ended', cb);
  }

  dispose() {
    this.audio.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
