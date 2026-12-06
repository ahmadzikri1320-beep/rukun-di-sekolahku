import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampAudioVolume,
  computeEffectiveAudioMix,
  createBirdPhraseSpec,
  DEFAULT_AUDIO_VOLUME,
  getLocationAudioProfile,
  pickMelodyNoteFrequency,
  SCHOOL_MELODY_NOTES_HZ,
} from './ambientAudioLogic';

test('clampAudioVolume bounds input safely between 0 and 1', () => {
  assert.equal(clampAudioVolume(-0.4), 0);
  assert.equal(clampAudioVolume(1.8), 1);
  assert.equal(clampAudioVolume(0.65), 0.65);
  assert.equal(clampAudioVolume(Number.NaN), DEFAULT_AUDIO_VOLUME);
});

test('computeEffectiveAudioMix zeroes all gains when muted', () => {
  const mix = computeEffectiveAudioMix('ceria', 'taman-sekolah', 0.8, true);
  assert.equal(mix.master, 0);
  assert.equal(mix.birds, 0);
  assert.equal(mix.melody, 0);
  assert.equal(mix.breeze, 0);
});

test('computeEffectiveAudioMix disables melody in alam mode while keeping birdsong', () => {
  const mix = computeEffectiveAudioMix('alam', 'taman-sekolah', 0.6, false);
  assert.ok(mix.master > 0);
  assert.ok(mix.birds > 0);
  assert.equal(mix.melody, 0);
  assert.ok(mix.breeze > 0);
});

test('taman-sekolah has higher bird density than perpustakaan', () => {
  const tamanMix = computeEffectiveAudioMix('ceria', 'taman-sekolah', 0.6, false);
  const perpusMix = computeEffectiveAudioMix('ceria', 'perpustakaan', 0.6, false);

  assert.ok(tamanMix.birds > perpusMix.birds);
  assert.ok(tamanMix.birdIntervalRangeMs[0] < perpusMix.birdIntervalRangeMs[0]);
  assert.ok(perpusMix.melody < tamanMix.melody);
  assert.equal(getLocationAudioProfile(null).label, 'Seluruh Sekolah');
});

test('pickMelodyNoteFrequency always yields valid C-major pentatonic school melody notes', () => {
  const validSet = new Set<number>(SCHOOL_MELODY_NOTES_HZ);
  for (let phrase = 0; phrase < 6; phrase++) {
    for (let step = 0; step < 12; step++) {
      const freq = pickMelodyNoteFrequency(step, phrase);
      assert.equal(validSet.has(freq), true);
    }
  }
});

test('createBirdPhraseSpec stays within soft pleasant frequency and pan bounds', () => {
  const phrase = createBirdPhraseSpec(0.5, 0.25, 0.8, 0.9);
  assert.ok(phrase.syllableCount >= 2 && phrase.syllableCount <= 4);
  assert.ok(phrase.baseFreqHz >= 1850 && phrase.baseFreqHz <= 3000);
  assert.ok(phrase.pan >= -0.6 && phrase.pan <= 0.6);
  assert.ok(phrase.peakGain > 0 && phrase.peakGain <= 0.25);
});
