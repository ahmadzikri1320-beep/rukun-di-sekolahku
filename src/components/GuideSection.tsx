import { ArrowRight, Box, MousePointerClick, Move, RotateCcw } from 'lucide-react';
import { GUIDE_STEPS } from '../data/schoolContent';

interface GuideSectionProps {
  onOpenMiniatur: () => void;
}

const STEP_VISUALS = [
  { icon: MousePointerClick, tile: 'bg-sky-100 text-sky-700' },
  { icon: Move, tile: 'bg-emerald-100 text-emerald-700' },
  { icon: Box, tile: 'bg-amber-100 text-amber-700' },
  { icon: RotateCcw, tile: 'bg-violet-100 text-violet-700' },
];

export function GuideSection({ onOpenMiniatur }: GuideSectionProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-bold text-sky-700">Panduan Penggunaan Media</p>
        <h1 className="mt-1.5 text-3xl font-bold text-slate-900">Petunjuk Belajar</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Ikuti langkah sederhana berikut untuk mengamati miniatur sekolah 3D dan memahami sikap hidup rukun di setiap sudut sekolah.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {GUIDE_STEPS.map((step, index) => {
          const visual = STEP_VISUALS[index % STEP_VISUALS.length];
          const Icon = visual.icon;
          return (
            <article
              key={step.stepNumber}
              className="flex flex-col justify-between rounded-3xl border border-sky-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-sky-700 tabular-nums">
                    Langkah 0{step.stepNumber}
                  </span>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${visual.tile}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h2 className="mt-3.5 text-lg font-bold text-slate-900">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
                {step.controlHint}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex justify-start">
        <button
          type="button"
          onClick={onOpenMiniatur}
          className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
        >
          Buka Miniatur 3D Sekarang
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
