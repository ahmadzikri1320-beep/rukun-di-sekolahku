import {
  ArrowRight,
  BookOpen,
  Box,
  Building2,
  CheckCircle2,
  Flag,
  GraduationCap,
  Trees,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import { SCHOOL_LOCATIONS, type LocationId } from '../data/schoolContent';
import { getLocationById } from '../utils/learningLogic';

interface LearningContentProps {
  initialLocationId?: LocationId | null;
  onFocusIn3D: (locationId: LocationId) => void;
}

const LOCATION_META: Record<LocationId, { icon: typeof Building2; tile: string }> = {
  'gedung-sekolah': { icon: Building2, tile: 'bg-sky-100 text-sky-700' },
  'halaman-sekolah': { icon: Flag, tile: 'bg-emerald-100 text-emerald-700' },
  'ruang-kelas': { icon: GraduationCap, tile: 'bg-amber-100 text-amber-700' },
  perpustakaan: { icon: BookOpen, tile: 'bg-violet-100 text-violet-700' },
  kantin: { icon: Utensils, tile: 'bg-rose-100 text-rose-700' },
  'taman-sekolah': { icon: Trees, tile: 'bg-teal-100 text-teal-700' },
};

export function LearningContent({ initialLocationId, onFocusIn3D }: LearningContentProps) {
  const [selectedId, setSelectedId] = useState<LocationId>(
    initialLocationId ?? SCHOOL_LOCATIONS[0].id,
  );

  const activeLocation = getLocationById(SCHOOL_LOCATIONS, selectedId) ?? SCHOOL_LOCATIONS[0];
  const activeMeta = LOCATION_META[activeLocation.id];
  const ActiveIcon = activeMeta.icon;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-bold text-sky-700">Ringkasan Materi Kelas 2 SD</p>
        <h1 className="mt-1.5 text-3xl font-bold text-slate-900">Materi Hidup Rukun di Sekolah</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Hidup rukun artinya saling menyayangi, menghormati, dan tolong-menolong dengan semua teman dan guru. Pilih lokasi di bawah untuk mempelajari contoh sikapnya.
        </p>
      </div>

      {/* Location Selector Tabs */}
      <div
        role="tablist"
        aria-label="Pilih lokasi materi"
        className="mt-7 flex flex-wrap gap-2 rounded-3xl border border-sky-100 bg-white p-2 shadow-sm"
      >
        {SCHOOL_LOCATIONS.map((loc) => {
          const isActive = loc.id === activeLocation.id;
          const LocIcon = LOCATION_META[loc.id].icon;
          return (
            <button
              key={loc.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedId(loc.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                isActive
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-sky-50 hover:text-sky-800'
              }`}
            >
              <LocIcon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-sky-600'}`} />
              {loc.name}
            </button>
          );
        })}
      </div>

      {/* Active Location Material Detail */}
      <section className="mt-6 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex max-w-2xl items-start gap-4">
            <div
              className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:flex ${activeMeta.tile}`}
            >
              <ActiveIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-sky-700">{activeLocation.pancasilaValue}</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{activeLocation.name}</h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-700">
                {activeLocation.simpleExplanation}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onFocusIn3D(activeLocation.id)}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
          >
            <Box className="h-4 w-4" />
            Lihat di Miniatur 3D
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-sky-600" />
            Contoh Kegiatan Hidup Rukun
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeLocation.activities.map((act) => (
              <article
                key={act.title}
                className="rounded-2xl border border-slate-100 bg-sky-50/45 p-4 transition-colors hover:bg-sky-50/75"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{act.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {act.description}
                    </p>
                    <p className="mt-2 text-xs font-bold text-emerald-700">
                      Nilai: {act.valuePoint}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
