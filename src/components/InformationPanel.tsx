import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  GraduationCap,
  Sparkles,
  Trees,
  Utensils,
  X,
} from 'lucide-react';
import type { LocationId, SchoolLocationData } from '../data/schoolContent';

interface InformationPanelProps {
  location: SchoolLocationData | null;
  onResetOverview: () => void;
  onOpenMateri: (locationId: LocationId) => void;
}

const LOCATION_STYLE: Record<
  LocationId,
  { icon: typeof Building2; tileBg: string; iconColor: string }
> = {
  'gedung-sekolah': { icon: Building2, tileBg: 'bg-sky-100', iconColor: 'text-sky-700' },
  'halaman-sekolah': { icon: Flag, tileBg: 'bg-emerald-100', iconColor: 'text-emerald-700' },
  'ruang-kelas': { icon: GraduationCap, tileBg: 'bg-amber-100', iconColor: 'text-amber-700' },
  perpustakaan: { icon: BookOpen, tileBg: 'bg-violet-100', iconColor: 'text-violet-700' },
  kantin: { icon: Utensils, tileBg: 'bg-rose-100', iconColor: 'text-rose-700' },
  'taman-sekolah': { icon: Trees, tileBg: 'bg-teal-100', iconColor: 'text-teal-700' },
};

export function InformationPanel({
  location,
  onResetOverview,
  onOpenMateri,
}: InformationPanelProps) {
  const [showDetails, setShowDetails] = useState(true);
  const [showActivities, setShowActivities] = useState(true);

  useEffect(() => {
    if (location) {
      setShowDetails(true);
    }
  }, [location?.id]);

  if (!location) {
    return null;
  }

  const style = LOCATION_STYLE[location.id];
  const Icon = style.icon;

  return (
    <aside
      aria-label={`Informasi lokasi ${location.name}`}
      className="pointer-events-none absolute top-20 right-3.5 z-20 flex max-h-[calc(100%-11rem)] w-[calc(100vw-1.75rem)] max-w-sm flex-col gap-2 sm:top-[5.25rem] sm:right-4 sm:max-h-[calc(100%-11.5rem)] sm:max-w-[400px]"
    >
      {/* Floating Pill Header */}
      <div className="pointer-events-auto flex shrink-0 items-center justify-between gap-2.5 rounded-full border-2 border-sky-200/90 bg-white/95 py-2 pr-2 pl-2.5 shadow-lg transition-all duration-200">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.tileBg} ${style.iconColor}`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold leading-tight text-sky-700">
              {location.pancasilaValue}
            </p>
            <h2 className="font-display truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              {location.name}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            aria-expanded={showDetails}
            aria-controls="location-explanation-card"
            aria-label={showDetails ? 'Ringkas penjelasan tempat' : 'Buka penjelasan tempat'}
            title={showDetails ? 'Ringkas penjelasan' : 'Lihat penjelasan'}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 text-[11px] font-bold text-sky-700 transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {showDetails ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ringkas</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Detail</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onResetOverview}
            aria-label="Tutup panel informasi"
            title="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Expandable Floating Explanation Card */}
      {showDetails && (
        <div
          id="location-explanation-card"
          className="pointer-events-auto min-h-0 flex-1 overflow-y-auto rounded-[28px] border-2 border-sky-200/90 bg-white/95 p-4 shadow-xl transition-all duration-200 sm:p-5"
        >
          <p className="text-sm leading-relaxed text-slate-700">{location.simpleExplanation}</p>

          <div className="mt-3.5 border-t border-slate-100 pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Contoh Aktivitas Hidup Rukun
              </h3>
              <button
                type="button"
                onClick={() => setShowActivities((prev) => !prev)}
                aria-expanded={showActivities}
                aria-controls="location-activities-list"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                {showActivities ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Sembunyikan
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Tampilkan ({location.activities.length})
                  </>
                )}
              </button>
            </div>

            {showActivities && (
              <ul
                id="location-activities-list"
                className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-1"
              >
                {location.activities.map((activity) => (
                  <li
                    key={activity.title}
                    className="rounded-2xl border border-slate-100 bg-sky-50/45 p-3 transition-colors hover:bg-sky-50/80"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{activity.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {activity.description}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onResetOverview}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Miniatur Utama
            </button>
            <button
              type="button"
              onClick={() => onOpenMateri(location.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-all duration-200 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap sm:text-sm"
            >
              <BookOpen className="h-4 w-4" />
              Materi
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
