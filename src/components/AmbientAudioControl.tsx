import { useState } from 'react';
import {
  Bird,
  Check,
  Music,
  Shirt,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AmbientAudioSnapshot } from '../audio/SchoolAmbientAudio';
import type { AudioAtmosphereMode } from '../utils/ambientAudioLogic';
import {
  resolveShirtColorOption,
  SHIRT_COLOR_OPTIONS,
  type ShirtColorId,
} from '../utils/characterCustomizationLogic';

interface AmbientAudioControlProps {
  audio: AmbientAudioSnapshot;
  shirtColorId: ShirtColorId;
  onToggleMute: () => void;
  onUnlockAudio: () => void;
  onChangeMode: (mode: AudioAtmosphereMode) => void;
  onChangeVolume: (volume: number) => void;
  onChangeShirtColor: (id: ShirtColorId) => void;
}

export function AmbientAudioControl({
  audio,
  shirtColorId,
  onToggleMute,
  onUnlockAudio,
  onChangeMode,
  onChangeVolume,
  onChangeShirtColor,
}: AmbientAudioControlProps) {
  const [panelOpen, setPanelOpen] = useState(false);

  const isPlaying = audio.status === 'playing';
  const isWaiting = audio.status === 'waiting';
  const isMuted = audio.status === 'muted';
  const activeShirt = resolveShirtColorOption(shirtColorId);

  const handlePrimaryClick = () => {
    if (isWaiting) {
      onUnlockAudio();
      return;
    }
    onToggleMute();
  };

  const statusLabel = isMuted
    ? 'Suara Mati'
    : isWaiting
      ? 'Putar Suara'
      : audio.mode === 'ceria'
        ? 'Suasana Ceria'
        : 'Suara Burung';

  const primaryAriaLabel = isMuted
    ? 'Nyalakan audio latar sekolah'
    : isWaiting
      ? 'Putar audio latar burung dan suasana sekolah'
      : 'Matikan audio latar sekolah';

  return (
    <div
      className="pointer-events-auto relative flex flex-col items-start gap-2"
      data-testid="ambient-audio-control"
      data-audio-state={audio.status}
      data-audio-mode={audio.mode}
      data-shirt-color={activeShirt.id}
    >
      <div className="inline-flex items-center gap-1 rounded-full border-2 border-sky-200/90 bg-white/95 p-1 shadow-md">
        <button
          type="button"
          onClick={handlePrimaryClick}
          aria-pressed={isPlaying}
          aria-label={primaryAriaLabel}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-display text-xs font-bold transition-all duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            isPlaying
              ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
              : isWaiting
                ? 'bg-sky-600 text-white shadow-sm hover:bg-sky-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{statusLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          aria-expanded={panelOpen}
          aria-controls="ambient-audio-settings"
          aria-label="Pengaturan miniatur dan suara"
          title="Pengaturan"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-display text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            panelOpen
              ? 'border-sky-300 bg-sky-100 text-sky-800'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
          <span>Pengaturan</span>
        </button>
      </div>

      {panelOpen && (
        <div
          id="ambient-audio-settings"
          role="dialog"
          aria-label="Pengaturan Miniatur Sekolah"
          className="w-72 rounded-3xl border-2 border-sky-200/90 bg-white/95 p-4 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xs font-bold text-slate-900">
              Pengaturan Miniatur
            </p>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Tutup pengaturan"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Student Shirt Color Picker */}
          <div className="mt-3 rounded-2xl border border-slate-100 bg-sky-50/55 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                <Shirt className="h-3.5 w-3.5 text-sky-600" />
                Warna Baju Siswa
              </span>
              <span className="text-[11px] font-bold text-sky-700">{activeShirt.label}</span>
            </div>
            <div
              className="mt-2.5 flex items-center justify-between gap-1.5"
              role="group"
              aria-label="Pilih warna baju siswa"
            >
              {SHIRT_COLOR_OPTIONS.map((opt) => {
                const selected = opt.id === activeShirt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeShirtColor(opt.id)}
                    aria-label={`Warna baju ${opt.label}`}
                    aria-pressed={selected}
                    title={opt.label}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      selected
                        ? 'border-sky-600 ring-2 ring-sky-200 scale-105'
                        : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: opt.swatchHex }}
                  >
                    {selected && (
                      <Check
                        className={`h-4 w-4 ${
                          opt.id === 'putih' || opt.id === 'kuning'
                            ? 'text-slate-800'
                            : 'text-slate-900'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ambient Audio Section */}
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="font-display text-[11px] font-bold text-slate-800">
              Suasana Audio Sekolah
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Pilih suasana audio">
              <button
                type="button"
                onClick={() => {
                  onChangeMode('ceria');
                  if (isWaiting) onUnlockAudio();
                }}
                aria-pressed={audio.mode === 'ceria'}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2 text-[11px] font-bold transition-colors ${
                  audio.mode === 'ceria'
                    ? 'border-sky-500 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-sky-50/60'
                }`}
              >
                <Music className="h-4 w-4 text-sky-600" />
                <span>Sekolah Ceria</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeMode('alam');
                  if (isWaiting) onUnlockAudio();
                }}
                aria-pressed={audio.mode === 'alam'}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2 text-[11px] font-bold transition-colors ${
                  audio.mode === 'alam'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50/60'
                }`}
              >
                <Bird className="h-4 w-4 text-emerald-600" />
                <span>Suara Burung</span>
              </button>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                <label htmlFor="ambient-audio-volume">Kelembutan Suara</label>
                <span className="tabular-nums text-sky-700">
                  {audio.muted ? '0%' : `${Math.round(audio.volume * 100)}%`}
                </span>
              </div>
              <input
                id="ambient-audio-volume"
                type="range"
                min={0}
                max={100}
                step={5}
                value={audio.muted ? 0 : Math.round(audio.volume * 100)}
                onChange={(e) => {
                  const nextPct = Number(e.target.value);
                  if (nextPct === 0) {
                    if (!audio.muted) onToggleMute();
                  } else {
                    onChangeVolume(nextPct / 100);
                  }
                }}
                className="mt-1.5 h-2 w-full cursor-pointer accent-sky-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
