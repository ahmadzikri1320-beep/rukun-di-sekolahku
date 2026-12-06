import { Box, GraduationCap, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { NavSectionId } from '../data/schoolContent';

interface MainNavigationProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
}

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'petunjuk', label: 'Petunjuk' },
  { id: 'tujuan', label: 'Tujuan Pembelajaran' },
  { id: 'miniatur', label: 'Miniatur 3D' },
  { id: 'materi', label: 'Materi' },
  { id: 'evaluasi', label: 'Evaluasi' },
];

export function MainNavigation({ activeSection, onNavigate }: MainNavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavSectionId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header
      className={
        activeSection === 'miniatur'
          ? 'pointer-events-none fixed inset-x-0 top-3 z-30 px-3 sm:px-6'
          : 'pointer-events-none sticky top-3 z-30 px-3 pt-3 sm:px-6'
      }
    >
      <div className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border-2 border-sky-200/90 bg-white/95 px-3 py-1.5 shadow-lg sm:gap-4 sm:px-4 sm:py-2">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('beranda')}
          className="inline-flex items-center gap-2 rounded-full pl-0.5 pr-2 font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:gap-2.5 sm:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-sky-700 sm:h-9 sm:w-9">
            <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          Rukun di Sekolahku
        </button>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100/90 p-1"
        >
          {NAV_ITEMS.filter((item) => item.id !== 'miniatur').map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 xl:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  active
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:bg-white/60 hover:text-sky-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={() => handleSelect('miniatur')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold shadow-sm transition-all duration-200 whitespace-nowrap shrink-0 sm:gap-2 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              activeSection === 'miniatur'
                ? 'bg-sky-700 text-white ring-2 ring-sky-200'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            <Box className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Miniatur 3D
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 lg:hidden transition-colors hover:bg-sky-50 sm:h-10 sm:w-10"
          >
            {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl border-2 border-sky-200/90 bg-white p-3 shadow-xl lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-2xl px-3.5 py-2.5 text-left text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
