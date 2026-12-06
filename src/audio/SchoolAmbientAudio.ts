import type { LocationId } from '../data/schoolContent';
import {
  computeEffectiveAudioMix,
  createBirdPhraseSpec,
  DEFAULT_AUDIO_MODE,
  DEFAULT_AUDIO_VOLUME,
  pickMelodyNoteFrequency,
  type AudioAtmosphereMode,
  type AudioStatus,
  type EffectiveAudioMix,
} from '../utils/ambientAudioLogic';

export interface AmbientAudioSnapshot {
  status: AudioStatus;
  mode: AudioAtmosphereMode;
  volume: number;
  muted: boolean;
}

export class SchoolAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private birdsGain: GainNode | null = null;
  private melodyGain: GainNode | null = null;
  private breezeGain: GainNode | null = null;
  private delayFeedbackGain: GainNode | null = null;
  private echoInputNode: GainNode | null = null;

  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeLfo: OscillatorNode | null = null;

  private birdTimer: number | null = null;
  private melodyTimer: number | null = null;

  private active = false;
  private muted = false;
  private mode: AudioAtmosphereMode = DEFAULT_AUDIO_MODE;
  private volume = DEFAULT_AUDIO_VOLUME;
  private locationId: LocationId | null = null;
  private mix: EffectiveAudioMix = computeEffectiveAudioMix(
    DEFAULT_AUDIO_MODE,
    null,
    DEFAULT_AUDIO_VOLUME,
    false,
  );

  private melodyStep = 0;
  private melodyPhrase = 0;
  private disposed = false;
  private onStateChange: ((snapshot: AmbientAudioSnapshot) => void) | null = null;

  public setStateListener(listener: ((snapshot: AmbientAudioSnapshot) => void) | null): void {
    this.onStateChange = listener;
    this.emitState();
  }

  public getSnapshot(): AmbientAudioSnapshot {
    return {
      status: this.resolveStatus(),
      mode: this.mode,
      volume: this.volume,
      muted: this.muted,
    };
  }

  public setActive(isActive: boolean): void {
    if (this.disposed || this.active === isActive) return;
    this.active = isActive;

    if (!isActive) {
      this.stopSchedulers();
      this.fadeOutAndPause();
    } else if (!this.muted) {
      this.tryResumeAndPlay();
    }
    this.emitState();
  }

  public setMuted(nextMuted: boolean): void {
    if (this.disposed) return;
    this.muted = nextMuted;
    this.recomputeMix();

    if (nextMuted) {
      this.stopSchedulers();
      this.applyMixTargets(0.12);
    } else if (this.active) {
      this.unlockAndStart();
    }
    this.emitState();
  }

  public toggleMuted(): void {
    this.setMuted(!this.muted);
  }

  public setMode(nextMode: AudioAtmosphereMode): void {
    if (this.disposed || this.mode === nextMode) return;
    this.mode = nextMode;
    this.recomputeMix();
    this.applyMixTargets(0.3);

    if (this.active && !this.muted && this.ctx?.state === 'running') {
      if (nextMode === 'alam') {
        this.stopMelodyScheduler();
      } else if (this.melodyTimer === null) {
        this.scheduleNextMelodyNote(260);
      }
    }
    this.emitState();
  }

  public setVolume(nextVolume: number): void {
    if (this.disposed) return;
    this.volume = Math.max(0, Math.min(1, Number.isFinite(nextVolume) ? nextVolume : this.volume));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    this.recomputeMix();
    this.applyMixTargets(0.15);
    if (this.active && !this.muted) {
      this.tryResumeAndPlay();
    }
    this.emitState();
  }

  public setLocation(locationId: LocationId | null): void {
    if (this.disposed || this.locationId === locationId) return;
    this.locationId = locationId;
    this.recomputeMix();
    this.applyMixTargets(0.45);
  }

  public unlockAndStart(): void {
    if (this.disposed) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            if (this.disposed) return;
            if (this.active && !this.muted) {
              this.applyMixTargets(0.5);
              this.startSchedulers();
            }
            this.emitState();
          })
          .catch(() => {
            this.emitState();
          });
      } else if (this.active && !this.muted) {
        this.applyMixTargets(0.5);
        this.startSchedulers();
        this.emitState();
      }
    } catch {
      this.emitState();
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.stopSchedulers();
    try {
      this.breezeSource?.stop();
    } catch {
      // Ignore already-stopped source
    }
    try {
      this.breezeLfo?.stop();
    } catch {
      // Ignore already-stopped oscillator
    }
    this.breezeSource = null;
    this.breezeLfo = null;

    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      void ctxToClose.close().catch(() => {});
    }
    this.onStateChange = null;
  }

  private resolveStatus(): AudioStatus {
    if (this.muted) return 'muted';
    if (this.active && this.ctx && this.ctx.state === 'running') {
      return 'playing';
    }
    return 'waiting';
  }

  private emitState(): void {
    this.onStateChange?.(this.getSnapshot());
  }

  private recomputeMix(): void {
    this.mix = computeEffectiveAudioMix(this.mode, this.locationId, this.volume, this.muted);
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.02;
      compressor.release.value = 0.25;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(compressor);
      compressor.connect(ctx.destination);
      this.masterGain = master;

      // Sub-buses
      const birdsGain = ctx.createGain();
      birdsGain.gain.value = this.mix.birds;
      birdsGain.connect(master);
      this.birdsGain = birdsGain;

      const melodyGain = ctx.createGain();
      melodyGain.gain.value = this.mix.melody;
      melodyGain.connect(master);
      this.melodyGain = melodyGain;

      const breezeGain = ctx.createGain();
      breezeGain.gain.value = this.mix.breeze;
      breezeGain.connect(master);
      this.breezeGain = breezeGain;

      // Gentle outdoor echo / ambience bus
      const echoInput = ctx.createGain();
      echoInput.gain.value = 1;
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.26;
      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1900;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.2;
      const echoWet = ctx.createGain();
      echoWet.gain.value = 0.26;

      echoInput.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delay);
      echoFilter.connect(echoWet);
      echoWet.connect(master);

      this.delayFeedbackGain = feedback;
      this.echoInputNode = echoInput;

      this.setupSoftBreezeLayer(ctx, breezeGain);

      ctx.addEventListener('statechange', () => {
        if (!this.disposed) {
          this.emitState();
        }
      });

      return ctx;
    } catch {
      return null;
    }
  }

  private setupSoftBreezeLayer(ctx: AudioContext, destination: GainNode): void {
    const durationSec = 3;
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Smooth brown/pink filtered breeze noise
    let last = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 1.4;
    }

    // Crossfade start & end samples so loop edge is completely seamless
    const fadeLen = Math.min(2048, Math.floor(sampleCount / 8));
    for (let i = 0; i < fadeLen; i++) {
      const t = i / fadeLen;
      data[i] = data[i] * t + data[sampleCount - fadeLen + i] * (1 - t);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 360;
    filter.Q.value = 0.7;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.085;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 95;
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);

    source.connect(filter);
    filter.connect(destination);

    source.start();
    lfo.start();
    this.breezeSource = source;
    this.breezeLfo = lfo;
  }

  private tryResumeAndPlay(): void {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx
        .resume()
        .then(() => {
          if (!this.disposed && this.active && !this.muted) {
            this.applyMixTargets(0.5);
            this.startSchedulers();
            this.emitState();
          }
        })
        .catch(() => {});
    } else if (this.ctx.state === 'running') {
      this.applyMixTargets(0.5);
      this.startSchedulers();
    }
  }

  private fadeOutAndPause(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0, now, 0.14);

    if (this.delayFeedbackGain) {
      this.delayFeedbackGain.gain.setTargetAtTime(0, now, 0.14);
    }

    const ctxRef = this.ctx;
    window.setTimeout(() => {
      if (!this.disposed && !this.active && ctxRef.state === 'running') {
        void ctxRef.suspend().catch(() => {});
      }
    }, 450);
  }

  private applyMixTargets(timeConstant: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const targetMaster = this.active && !this.muted ? this.mix.master : 0;

    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(targetMaster, now, timeConstant);
    }
    if (this.birdsGain) {
      this.birdsGain.gain.setTargetAtTime(this.mix.birds, now, timeConstant);
    }
    if (this.melodyGain) {
      this.melodyGain.gain.setTargetAtTime(this.mix.melody, now, timeConstant);
    }
    if (this.breezeGain) {
      this.breezeGain.gain.setTargetAtTime(this.mix.breeze, now, timeConstant);
    }
    if (this.delayFeedbackGain) {
      this.delayFeedbackGain.gain.setTargetAtTime(
        this.active && !this.muted ? 0.2 : 0,
        now,
        timeConstant,
      );
    }
  }

  private startSchedulers(): void {
    if (this.disposed || !this.active || this.muted) return;
    if (this.birdTimer === null) {
      this.scheduleNextBird(320);
    }
    if (this.mode === 'ceria' && this.melodyTimer === null) {
      this.scheduleNextMelodyNote(420);
    }
  }

  private stopSchedulers(): void {
    if (this.birdTimer !== null) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    this.stopMelodyScheduler();
  }

  private stopMelodyScheduler(): void {
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  private scheduleNextBird(overrideDelayMs?: number): void {
    if (this.disposed || !this.active || this.muted) {
      this.birdTimer = null;
      return;
    }
    const [minMs, maxMs] = this.mix.birdIntervalRangeMs;
    const delayMs =
      overrideDelayMs ?? Math.round(minMs + Math.random() * Math.max(100, maxMs - minMs));

    this.birdTimer = window.setTimeout(() => {
      this.birdTimer = null;
      if (!this.disposed && this.active && !this.muted && this.ctx?.state === 'running') {
        this.triggerBirdPhrase();
        this.scheduleNextBird();
      }
    }, delayMs);
  }

  private scheduleNextMelodyNote(overrideDelayMs?: number): void {
    if (this.disposed || !this.active || this.muted || this.mode !== 'ceria') {
      this.melodyTimer = null;
      return;
    }
    const [minMs, maxMs] = this.mix.melodyIntervalRangeMs;
    const isPhraseEnd = this.melodyStep > 0 && this.melodyStep % 8 === 0;
    const baseDelay = minMs + Math.random() * Math.max(100, maxMs - minMs);
    const delayMs = overrideDelayMs ?? Math.round(isPhraseEnd ? baseDelay + 1250 : baseDelay);

    this.melodyTimer = window.setTimeout(() => {
      this.melodyTimer = null;
      if (
        !this.disposed &&
        this.active &&
        !this.muted &&
        this.mode === 'ceria' &&
        this.ctx?.state === 'running'
      ) {
        this.triggerMelodyPluck();
        this.scheduleNextMelodyNote();
      }
    }, delayMs);
  }

  private triggerBirdPhrase(): void {
    const ctx = this.ctx;
    const bus = this.birdsGain;
    if (!ctx || !bus) return;

    const spec = createBirdPhraseSpec(
      Math.random(),
      Math.random(),
      Math.random(),
      Math.random(),
    );

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.value = 3400;

    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = spec.pan;
      toneFilter.connect(panner);
      panner.connect(bus);
      if (this.echoInputNode) {
        const echoSend = ctx.createGain();
        echoSend.gain.value = 0.25;
        panner.connect(echoSend);
        echoSend.connect(this.echoInputNode);
      }
    } else {
      toneFilter.connect(bus);
    }

    let offset = ctx.currentTime + 0.02;
    for (let i = 0; i < spec.syllableCount; i++) {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'sine';
      const stepFreq = spec.baseFreqHz + (i % 2 === 1 ? 160 : 0);
      osc.frequency.setValueAtTime(stepFreq, offset);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(900, stepFreq + spec.sweepHz),
        offset + spec.syllableDurationSec * 0.85,
      );

      vib.type = 'sine';
      vib.frequency.value = 26;
      vibGain.gain.value = 38;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      env.gain.setValueAtTime(0.0001, offset);
      env.gain.linearRampToValueAtTime(spec.peakGain, offset + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, offset + spec.syllableDurationSec);

      osc.connect(env);
      env.connect(toneFilter);

      osc.start(offset);
      vib.start(offset);
      osc.stop(offset + spec.syllableDurationSec + 0.02);
      vib.stop(offset + spec.syllableDurationSec + 0.02);

      offset += spec.syllableDurationSec + spec.gapSec;
    }
  }

  private triggerMelodyPluck(): void {
    const ctx = this.ctx;
    const bus = this.melodyGain;
    if (!ctx || !bus) return;

    const freq = pickMelodyNoteFrequency(this.melodyStep, this.melodyPhrase);
    this.melodyStep += 1;
    if (this.melodyStep % 8 === 0) {
      this.melodyPhrase = (this.melodyPhrase + 1) % 4;
    }

    const now = ctx.currentTime + 0.015;
    const duration = 1.25;

    const oscFundamental = ctx.createOscillator();
    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq, now);

    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.14;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1950, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscFundamental.connect(filter);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(env);
    env.connect(bus);

    if (this.echoInputNode) {
      const echoSend = ctx.createGain();
      echoSend.gain.value = 0.22;
      env.connect(echoSend);
      echoSend.connect(this.echoInputNode);
    }

    oscFundamental.start(now);
    oscHarmonic.start(now);
    oscFundamental.stop(now + duration + 0.03);
    oscHarmonic.stop(now + duration + 0.03);
  }
}
