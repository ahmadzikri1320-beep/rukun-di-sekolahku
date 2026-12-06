import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { EVALUATION_QUESTIONS, type LocationId } from '../data/schoolContent';
import { evaluateQuiz } from '../utils/learningLogic';

interface EvaluationSectionProps {
  onOpenLocationIn3D: (id: LocationId) => void;
}

export function EvaluationSection({ onOpenLocationIn3D }: EvaluationSectionProps) {
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [submitted, setSubmitted] = useState(false);

  const result = evaluateQuiz(EVALUATION_QUESTIONS, answers);
  const allAnswered = result.answeredCount === EVALUATION_QUESTIONS.length;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-sky-700">Latihan Pemahaman Kelas 2 SD</p>
          <h1 className="mt-1.5 text-3xl font-bold text-slate-900">Evaluasi Hidup Rukun</h1>
          <p className="mt-2 text-base text-slate-600">
            Pilih jawaban yang paling tepat untuk setiap kejadian di sekolah berikut ini.
          </p>
        </div>
        <p className="rounded-2xl border border-sky-100 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm tabular-nums">
          Terjawab: {result.answeredCount}/{result.totalQuestions}
        </p>
      </div>

      {/* Results Banner when submitted */}
      {submitted && (
        <section
          aria-live="polite"
          className="mt-6 rounded-3xl border border-sky-200 bg-white p-6 shadow-md"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-sky-700">
                  Hasil Evaluasi · {result.masteryLabel}
                </p>
                <h2 className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
                  Skor Kamu: {result.percentage} ({result.correctCount} dari {result.totalQuestions} benar)
                </h2>
                <p className="mt-1 text-sm text-slate-600">{result.feedbackMessage}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-bold text-slate-800 transition-all duration-200 hover:bg-sky-50 hover:border-sky-200 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Ulangi Evaluasi
            </button>
          </div>
        </section>
      )}

      {/* Question List */}
      <div className="mt-6 space-y-5">
        {EVALUATION_QUESTIONS.map((q, qIdx) => {
          const selectedIdx = answers[q.id];
          const review = result.items[qIdx];

          return (
            <fieldset
              key={q.id}
              className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm"
            >
              <legend className="sr-only">{`Soal ${qIdx + 1}: ${q.question}`}</legend>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500">
                <span className="tabular-nums">
                  Soal {qIdx + 1} · {q.locationLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenLocationIn3D(q.locationId)}
                  className="text-sky-700 hover:underline"
                >
                  Lihat lokasi di 3D
                </button>
              </div>

              <p className="mt-2.5 text-sm text-slate-600">{q.scenario}</p>
              <p className="mt-1.5 text-base font-bold text-slate-900">{q.question}</p>

              <div className="mt-4 space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedIdx === optIdx;
                  const isCorrectOpt = q.correctIndex === optIdx;

                  let styleClass =
                    'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/50';
                  if (submitted) {
                    if (isCorrectOpt) {
                      styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    } else if (isSelected && !isCorrectOpt) {
                      styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                    } else {
                      styleClass = 'border-slate-200 bg-slate-50 text-slate-500';
                    }
                  } else if (isSelected) {
                    styleClass = 'border-sky-600 bg-sky-50 text-sky-950';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrectOpt && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {submitted && isSelected && !isCorrectOpt && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-4 rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    review.isCorrect
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-amber-50 text-amber-950'
                  }`}
                >
                  <span className="font-bold">
                    {review.isCorrect ? 'Benar! ' : 'Pembahasan: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sky-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">
            {allAnswered
              ? 'Semua soal sudah dijawab. Klik tombol di kanan untuk melihat nilai!'
              : `Jawab ${EVALUATION_QUESTIONS.length - result.answeredCount} soal lagi sebelum mengirim jawaban.`}
          </p>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
          >
            Kirim Jawaban
          </button>
        </div>
      )}
    </div>
  );
}
