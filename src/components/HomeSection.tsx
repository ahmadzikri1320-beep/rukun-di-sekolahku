import {
  ArrowRight,
  BookOpen,
  Box,
  Building2,
  Flag,
  GraduationCap,
  HelpCircle,
  Trees,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import {
  HERO_IMAGE_PATH,
  SCHOOL_LOCATIONS,
  type LocationId,
  type NavSectionId,
} from '../data/schoolContent';

interface HomeSectionProps {
  onOpenMiniatur: (locationId?: LocationId) => void;
  onNavigate: (section: NavSectionId) => void;
}

const LOCATION_VISUALS: Record<
  LocationId,
  { icon: typeof Building2; tileClass: string; borderHover: string }
> = {
  'gedung-sekolah': {
    icon: Building2,
    tileClass: 'bg-sky-100 text-sky-700',
    borderHover: 'hover:border-sky-300',
  },
  'halaman-sekolah': {
    icon: Flag,
    tileClass: 'bg-emerald-100 text-emerald-700',
    borderHover: 'hover:border-emerald-300',
  },
  'ruang-kelas': {
    icon: GraduationCap,
    tileClass: 'bg-amber-100 text-amber-700',
    borderHover: 'hover:border-amber-300',
  },
  perpustakaan: {
    icon: BookOpen,
    tileClass: 'bg-violet-100 text-violet-700',
    borderHover: 'hover:border-violet-300',
  },
  kantin: {
    icon: Utensils,
    tileClass: 'bg-rose-100 text-rose-700',
    borderHover: 'hover:border-rose-300',
  },
  'taman-sekolah': {
    icon: Trees,
    tileClass: 'bg-teal-100 text-teal-700',
    borderHover: 'hover:border-teal-300',
  },
};

export function HomeSection({ onOpenMiniatur, onNavigate }: HomeSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Main Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-bold tracking-wide text-sky-700">
            PPKn Kelas 2 SD · Hidup Rukun di Sekolah
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl lg:text-[2.45rem] [text-wrap:balance]">
            Jelajahi Miniatur Sekolah 3D
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600">
            Amati suasana rukun teman-teman di gedung sekolah, halaman, kelas, perpustakaan, kantin, dan taman dalam maket interaktif.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="start-miniatur-btn"
              onClick={() => onOpenMiniatur()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3.5 text-base font-bold text-white shadow-sm transition-all duration-200 hover:bg-sky-700 hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
            >
              <Box className="h-5 w-5" />
              Mulai Jelajahi Miniatur 3D
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('petunjuk')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-bold text-slate-700 transition-all duration-200 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
            >
              <HelpCircle className="h-4 w-4 text-sky-600" />
              Cara Menggunakan
            </button>
          </div>
        </div>

        {/* Visual Showcase */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[240px] max-h-[340px] overflow-hidden rounded-3xl border border-sky-100 bg-sky-50 shadow-sm lg:max-h-none">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Ilustrasi miniatur sekolah dasar 3D dengan halaman, gedung sekolah, taman, dan siswa hidup rukun"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-emerald-50 p-8 text-center">
                <Box className="h-12 w-12 text-sky-600" />
                <p className="mt-3 font-display text-lg font-bold text-slate-900">
                  Miniatur SDN Indonesia Emas
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  6 area sekolah terhubung dalam satu diorama 3D isometrik.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Compact 6-Location Shortcut Bar */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-700">
            Langsung ke Lokasi Sekolah
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-50 whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Lihat Materi
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {SCHOOL_LOCATIONS.map((loc) => {
            const visual = LOCATION_VISUALS[loc.id];
            const Icon = visual.icon;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onOpenMiniatur(loc.id)}
                className={`group flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-3 text-left shadow-sm transition-all duration-150 ${visual.borderHover} hover:-translate-y-0.5 hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.tileClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold leading-snug text-slate-800 group-hover:text-sky-700">
                  {loc.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
