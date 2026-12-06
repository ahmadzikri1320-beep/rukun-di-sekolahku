import test from 'node:test';
import assert from 'node:assert/strict';
import { EVALUATION_QUESTIONS, SCHOOL_LOCATIONS } from '../data/schoolContent';
import {
  calculateExplorationProgress,
  computeCameraTransitionDuration,
  computeIsometricCameraOffset,
  dampValue,
  easeInOutCubic,
  evaluateQuiz,
  getLocationById,
  lerpNumber,
} from './learningLogic';

test('evaluateQuiz computes perfect score and Sangat Baik mastery', () => {
  const allCorrect: Record<string, number> = {};
  for (const q of EVALUATION_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }

  const result = evaluateQuiz(EVALUATION_QUESTIONS, allCorrect);
  assert.equal(result.totalQuestions, EVALUATION_QUESTIONS.length);
  assert.equal(result.answeredCount, EVALUATION_QUESTIONS.length);
  assert.equal(result.correctCount, EVALUATION_QUESTIONS.length);
  assert.equal(result.percentage, 100);
  assert.equal(result.masteryLabel, 'Sangat Baik');
});

test('evaluateQuiz handles partial and zero scores accurately', () => {
  const partial: Record<string, number> = {
    [EVALUATION_QUESTIONS[0].id]: EVALUATION_QUESTIONS[0].correctIndex,
    [EVALUATION_QUESTIONS[1].id]: (EVALUATION_QUESTIONS[1].correctIndex + 1) % 3,
  };

  const result = evaluateQuiz(EVALUATION_QUESTIONS, partial);
  assert.equal(result.answeredCount, 2);
  assert.equal(result.correctCount, 1);
  assert.equal(result.masteryLabel, 'Perlu Belajar Lagi');
});

test('getLocationById returns matching location or null', () => {
  const kelas = getLocationById(SCHOOL_LOCATIONS, 'ruang-kelas');
  assert.ok(kelas);
  assert.equal(kelas.name, 'Ruang Kelas');

  assert.equal(getLocationById(SCHOOL_LOCATIONS, null), null);
});

test('calculateExplorationProgress deduplicates visited locations', () => {
  const progress = calculateExplorationProgress(
    ['halaman-sekolah', 'halaman-sekolah', 'kantin'],
    SCHOOL_LOCATIONS.length,
  );
  assert.equal(progress.visitedCount, 2);
  assert.equal(progress.totalCount, 6);
  assert.equal(progress.percentage, 33);
});

test('computeIsometricCameraOffset produces ~35 deg elevation and ~45 deg azimuth', () => {
  const [x, y, z] = computeIsometricCameraOffset(40, 35, 45);
  assert.ok(Math.abs(x - z) < 0.001, 'x and z should match at 45 deg azimuth');
  const horiz = Math.hypot(x, z);
  const elevDeg = (Math.atan2(y, horiz) * 180) / Math.PI;
  assert.ok(Math.abs(elevDeg - 35) < 0.01, `elevation should be ~35 deg, got ${elevDeg}`);
});

test('dampValue approaches target monotonically', () => {
  const next = dampValue(0, 10, 6, 0.016);
  assert.ok(next > 0 && next < 10);
  const settled = dampValue(9.99, 10, 6, 0.1);
  assert.ok(settled > 9.99 && settled <= 10);
});

test('lerpNumber and easeInOutCubic produce smooth S-curve camera interpolation', () => {
  assert.equal(lerpNumber(10, 20, 0), 10);
  assert.equal(lerpNumber(10, 20, 0.5), 15);
  assert.equal(lerpNumber(10, 20, 1), 20);
  assert.equal(lerpNumber(10, 20, 1.5), 20);

  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25, 'ease-in starts gently');
  assert.ok(easeInOutCubic(0.75) > 0.75, 'ease-out decelerates gently');

  const shortHop = computeCameraTransitionDuration(2, 0.2);
  const longSweep = computeCameraTransitionDuration(22, 1.4);
  assert.ok(shortHop >= 0.65 && shortHop < longSweep);
  assert.ok(longSweep <= 1.25);
});

