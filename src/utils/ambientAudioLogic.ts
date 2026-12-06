import type { LocationId } from '../data/schoolContent';

export type AudioAtmosphereMode = 'ceria' | 'alam';
export type AudioStatus = 'playing' | 'waiting' | 'muted';

export interface LocationAudioProfile {
  label: string;
  birdDensity: number;
  melodyWeight: number;
  breezeWeight: number;
}

export interface EffectiveAudioMix {
  master: number;
  birds: number;
  melody: number;
  breeze: number;
  birdIntervalRangeMs: [number, number];
  melodyIntervalRangeMs: [number, number];
}

export interface BirdPhraseSpec {
  syllableCount: number;
  baseFreqHz: number;
  sweepHz: number;
  syllableDurationSec: number;
  gapSec: number;
  pan: number;
  peakGain: number;
}

export const DEFAULT_AUDIO_VOLUME = 0.55;
export const DEFAULT_AUDIO_MODE: AudioAtmosphereMode = 'ceria';

export const LOCATION_AUDIO_PROFILES: Record<LocationId | 'overview', LocationAudioProfile> = {
  overview: {
    label: 'Seluruh Sekolah',
    birdDensity: 0.78,
    melodyWeight: 0.78,
    breezeWeight: 0.72,
  },
  'gedung-sekolah': {
    label: 'Gedung Sekolah',
    birdDensity: 0.65,
    melodyWeight: 0.8,
    breezeWeight: 0.65,
  },
  'halaman-sekolah': {
    label: 'Halaman Sekolah',
    birdDensity: 0.85,
    melodyWeight: 0.9,
    breezeWeight: 0.8,
  },
  'ruang-kelas': {
    label: 'Ruang Kelas',
    birdDensity: 0.35,
    melodyWeight: 0.68,
    breezeWeight: 0.4,
  },
  perpustakaan: {
    label: 'Perpustakaan',
    birdDensity: 0.25,
    melodyWeight: 0.48,
    breezeWeight: 0.35,
  },
  kantin: {
    label: 'Kantin',
    birdDensity: 0.6,
    melodyWeight: 0.88,
    breezeWeight: 0.58,
  },
  'taman-sekolah': {
    label: 'Taman Sekolah',
    birdDensity: 1.0,
    melodyWeight: 0.65,
    breezeWeight: 0.95,
  },
};

// Warm C-major pentatonic frequencies (C4..E5) for gentle, cheerful school kalimba
export const SCHOOL_MELODY_NOTES_HZ = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
] as const;

// Melodic contour indices into SCHOOL_MELODY_NOTES_HZ for cozy phrases
const MELODY_PHRASE_PATTERNS: ReadonlyArray<ReadonlyArray<number>> = [
  [0, 2, 3, 5, 4, 3, 2, 1],
  [2, 3, 5, 6, 5, 3, 4, 2],
  [3, 4, 5, 7, 5, 4, 3, 0],
  [0, 1, 2, 4, 3, 2, 1, 0],
];

export function clampAudioVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AUDIO_VOLUME;
  return Math.max(0, Math.min(1, value));
}

export function getLocationAudioProfile(locationId: LocationId | null): LocationAudioProfile {
  if (!locationId) {
    return LOCATION_AUDIO_PROFILES.overview;
  }
  return LOCATION_AUDIO_PROFILES[locationId] ?? LOCATION_AUDIO_PROFILES.overview;
}

export function computeEffectiveAudioMix(
  mode: AudioAtmosphereMode,
  locationId: LocationId | null,
  volume: number,
  muted: boolean,
): EffectiveAudioMix {
  const safeVolume = clampAudioVolume(volume);
  const profile = getLocationAudioProfile(locationId);
  const master = muted ? 0 : safeVolume * 0.42;

  const birds = muted ? 0 : 0.34 * profile.birdDensity;
  const melody = muted || mode === 'alam' ? 0 : 0.24 * profile.melodyWeight;
  const breeze = muted ? 0 : 0.085 * profile.breezeWeight;

  // Higher birdDensity -> shorter intervals between chirps
  const densityFactor = Math.max(0.25, profile.birdDensity);
  const minBirdMs = Math.round(1450 / densityFactor);
  const maxBirdMs = Math.round(3300 / densityFactor);

  const minMelodyMs = locationId === 'perpustakaan' ? 950 : 620;
  const maxMelodyMs = locationId === 'perpustakaan' ? 1650 : 1220;

  return {
    master,
    birds,
    melody,
    breeze,
    birdIntervalRangeMs: [minBirdMs, maxBirdMs],
    melodyIntervalRangeMs: [minMelodyMs, maxMelodyMs],
  };
}

export function pickMelodyNoteFrequency(stepIndex: number, phraseIndex: number): number {
  const pattern = MELODY_PHRASE_PATTERNS[Math.abs(phraseIndex) % MELODY_PHRASE_PATTERNS.length];
  const noteIdx = pattern[Math.abs(stepIndex) % pattern.length];
  return SCHOOL_MELODY_NOTES_HZ[noteIdx];
}

export function createBirdPhraseSpec(
  randA: number,
  randB: number,
  randC: number,
  randPan: number,
): BirdPhraseSpec {
  const clamp01 = (v: number) => Math.max(0, Math.min(0.9999, Number.isFinite(v) ? v : 0.5));
  const a = clamp01(randA);
  const b = clamp01(randB);
  const c = clamp01(randC);
  const p = clamp01(randPan);

  const syllableCount = 2 + Math.floor(a * 3); // 2, 3, or 4 gentle syllables
  const baseFreqHz = 1850 + Math.round(b * 1150); // 1850..3000 Hz (warm, never piercing)
  const sweepDir = c > 0.35 ? 1 : -1;
  const sweepHz = sweepDir * (260 + Math.round(c * 420));
  const syllableDurationSec = 0.065 + a * 0.045;
  const gapSec = 0.055 + b * 0.065;
  const pan = Number(((p - 0.5) * 1.2).toFixed(2));
  const peakGain = 0.14 + (1 - b) * 0.08;

  return {
    syllableCount,
    baseFreqHz,
    sweepHz,
    syllableDurationSec,
    gapSec,
    pan,
    peakGain,
  };
}
