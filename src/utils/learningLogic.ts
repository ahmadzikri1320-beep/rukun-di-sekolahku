import type { LocationId, QuizQuestion, SchoolLocationData } from '../data/schoolContent';

export interface QuizReviewItem {
  questionId: string;
  isCorrect: boolean;
  selectedIndex: number | null;
  correctIndex: number;
}

export interface QuizEvaluationResult {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  percentage: number;
  masteryLabel: 'Sangat Baik' | 'Baik' | 'Perlu Belajar Lagi';
  feedbackMessage: string;
  items: QuizReviewItem[];
}

export function evaluateQuiz(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number | undefined>,
): QuizEvaluationResult {
  const totalQuestions = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  const items: QuizReviewItem[] = questions.map((question) => {
    const selected = selectedAnswers[question.id];
    const hasAnswer = typeof selected === 'number';
    if (hasAnswer) {
      answeredCount += 1;
    }
    const isCorrect = hasAnswer && selected === question.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: question.id,
      isCorrect,
      selectedIndex: hasAnswer ? selected : null,
      correctIndex: question.correctIndex,
    };
  });

  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  let masteryLabel: QuizEvaluationResult['masteryLabel'] = 'Perlu Belajar Lagi';
  let feedbackMessage =
    'Ayo jelajahi kembali miniatur sekolah 3D dan baca materi hidup rukun agar hasilmu makin baik!';

  if (percentage >= 80) {
    masteryLabel = 'Sangat Baik';
    feedbackMessage =
      'Hebat! Kamu sudah sangat memahami contoh sikap hidup rukun di seluruh lingkungan sekolah.';
  } else if (percentage >= 60) {
    masteryLabel = 'Baik';
    feedbackMessage =
      'Bagus! Kamu sudah memahami sebagian besar sikap hidup rukun. Yuk periksa lagi soal yang masih keliru.';
  }

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    percentage,
    masteryLabel,
    feedbackMessage,
    items,
  };
}

export function getLocationById(
  locations: SchoolLocationData[],
  id: LocationId | null,
): SchoolLocationData | null {
  if (!id) return null;
  return locations.find((loc) => loc.id === id) ?? null;
}

export function calculateExplorationProgress(
  visitedIds: LocationId[],
  totalLocations: number,
): { visitedCount: number; totalCount: number; percentage: number } {
  const uniqueCount = new Set(visitedIds).size;
  const safeTotal = Math.max(totalLocations, 1);
  const clampedCount = Math.min(uniqueCount, safeTotal);
  return {
    visitedCount: clampedCount,
    totalCount: safeTotal,
    percentage: Math.round((clampedCount / safeTotal) * 100),
  };
}

/**
 * Computes an orthographic isometric camera position offset from target
 * given distance, elevation angle above horizontal (~35 deg), and azimuth angle (~45 deg).
 */
export function computeIsometricCameraOffset(
  distance: number,
  elevationDeg = 35.264,
  azimuthDeg = 45,
): [number, number, number] {
  const elevRad = (elevationDeg * Math.PI) / 180;
  const azimRad = (azimuthDeg * Math.PI) / 180;
  const horizontalDist = distance * Math.cos(elevRad);
  const y = distance * Math.sin(elevRad);
  const x = horizontalDist * Math.sin(azimRad);
  const z = horizontalDist * Math.cos(azimRad);
  return [x, y, z];
}

/**
 * Frame-rate independent exponential damping.
 */
export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const clampedDt = Math.max(0, Math.min(dt, 0.1));
  const alpha = 1 - Math.exp(-lambda * clampedDt);
  return current + (target - current) * alpha;
}

/**
 * Linear interpolation clamped smoothly between 0 and 1.
 */
export function lerpNumber(start: number, end: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return start + (end - start) * clamped;
}

/**
 * Smooth cubic S-curve easing for cinematic camera focus transitions.
 */
export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Computes an adaptive transition duration (seconds) based on travel distance and zoom delta.
 */
export function computeCameraTransitionDuration(
  distance: number,
  zoomDelta: number,
): number {
  const distFactor = Math.min(1, Math.max(0, distance / 24));
  const zoomFactor = Math.min(1, Math.max(0, Math.abs(zoomDelta) / 1.8));
  const blend = Math.max(distFactor, zoomFactor * 0.85);
  return 0.65 + blend * 0.55;
}

