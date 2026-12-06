import { ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { LEARNING_OBJECTIVES } from '../data/schoolContent';

interface ObjectivesSectionProps {
  onOpenMiniatur: () => void;
}

const OBJECTIVE_TILES = [
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-teal-100 text-teal-700',
];

export function ObjectivesSection({ onOpenMiniatur }: ObjectivesSectionProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-bold text-sky-700">Kurikulum Kelas 2 SD · Pendidikan Pancasila</p>
        <h1 className="mt-1.5 text-3xl font-bold text-slate-900">Tujuan Pembelajaran</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Setelah mengamati miniatur sekolah 3D dan mempelajari materinya, kamu diharapkan mampu mencapai tujuan berikut ini.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {LEARNING_OBJECTIVES.map((obj, idx) => (
          <article
            key={obj.code}
            className="flex flex-col gap-3 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md sm:flex-row sm:items-start sm:gap-5"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${OBJECTIVE_TILES[idx % OBJECTIVE_TILES.length]}`}
            >
              <Target className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 tabular-nums">
                <span>{obj.code}</span>
                <span aria-hidden="true">·</span>
                <span>Capaian Siswa</span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{obj.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{obj.description}</p>
            </div>
            <CheckCircle2 className="hidden h-5 w-5 shrink-0 text-emerald-600 sm:block" />
          </article>
        ))}
      </div>

      <div className="mt-8 flex justify-start">
        <button
          type="button"
          onClick={onOpenMiniatur}
          className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
        >
          Amati Aktivitas di Miniatur 3D
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
