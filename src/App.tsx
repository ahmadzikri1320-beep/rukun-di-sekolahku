import { useCallback, useEffect, useRef, useState } from 'react';
import { SchoolAmbientAudioEngine, type AmbientAudioSnapshot } from './audio/SchoolAmbientAudio';
import { EvaluationSection } from './components/EvaluationSection';
import { GuideSection } from './components/GuideSection';
import { HomeSection } from './components/HomeSection';
import { LearningContent } from './components/LearningContent';
import { MainNavigation } from './components/MainNavigation';
import { ObjectivesSection } from './components/ObjectivesSection';
import { SchoolDioramaCanvas } from './components/SchoolDioramaCanvas';
import type { LocationId, NavSectionId } from './data/schoolContent';
import {
  DEFAULT_AUDIO_MODE,
  DEFAULT_AUDIO_VOLUME,
  type AudioAtmosphereMode,
} from './utils/ambientAudioLogic';
import {
  loadSavedShirtColorId,
  saveShirtColorId,
  type ShirtColorId,
} from './utils/characterCustomizationLogic';

function getInitialSection(): NavSectionId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'miniatur';
    }
  }
  return 'beranda';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>(getInitialSection);
  const [selectedLocationId, setSelectedLocationId] = useState<LocationId | null>(null);
  const [materiFocusId, setMateriFocusId] = useState<LocationId | null>(null);
  const [visitedLocations, setVisitedLocations] = useState<LocationId[]>([]);
  const [shirtColorId, setShirtColorId] = useState<ShirtColorId>(() => loadSavedShirtColorId());
  const [audioState, setAudioState] = useState<AmbientAudioSnapshot>({
    status: 'waiting',
    mode: DEFAULT_AUDIO_MODE,
    volume: DEFAULT_AUDIO_VOLUME,
    muted: false,
  });

  const audioEngineRef = useRef<SchoolAmbientAudioEngine | null>(null);

  useEffect(() => {
    const engine = new SchoolAmbientAudioEngine();
    audioEngineRef.current = engine;
    engine.setStateListener(setAudioState);
    return () => {
      engine.dispose();
      if (audioEngineRef.current === engine) {
        audioEngineRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    try {
      audioEngineRef.current?.setActive(activeSection === 'miniatur');
    } catch {
      // Ignore audio errors so navigation never fails
    }
  }, [activeSection]);

  useEffect(() => {
    try {
      audioEngineRef.current?.setLocation(selectedLocationId);
    } catch {
      // Ignore audio errors
    }
  }, [selectedLocationId]);

  useEffect(() => {
    if (
      activeSection !== 'miniatur' ||
      audioState.muted ||
      audioState.status !== 'waiting'
    ) {
      return;
    }

    const handleFirstInteraction = () => {
      try {
        audioEngineRef.current?.unlockAndStart();
      } catch {
        // Ignore audio errors
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [activeSection, audioState.muted, audioState.status]);

  const handleSelectLocation = useCallback((id: LocationId | null) => {
    setSelectedLocationId(id);
    if (id) {
      setVisitedLocations((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  }, []);

  const handleNavigate = useCallback((section: NavSectionId) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (section === 'miniatur') {
      try {
        audioEngineRef.current?.setActive(true);
        audioEngineRef.current?.unlockAndStart();
      } catch {
        // Ignore audio errors so Miniatur 3D still opens
      }
    }
  }, []);

  const handleOpenMiniatur = useCallback(
    (locationId?: LocationId) => {
      setActiveSection('miniatur');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      if (locationId) {
        handleSelectLocation(locationId);
      } else {
        setSelectedLocationId(null);
      }
      try {
        audioEngineRef.current?.setActive(true);
        audioEngineRef.current?.unlockAndStart();
      } catch {
        // Ignore audio errors so Miniatur 3D still opens
      }
    },
    [handleSelectLocation],
  );

  const handleOpenMateri = useCallback((locationId: LocationId) => {
    setMateriFocusId(locationId);
    setActiveSection('materi');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleToggleAudioMute = useCallback(() => {
    audioEngineRef.current?.toggleMuted();
  }, []);

  const handleUnlockAudio = useCallback(() => {
    try {
      audioEngineRef.current?.setActive(true);
      audioEngineRef.current?.unlockAndStart();
    } catch {
      // Ignore audio errors
    }
  }, []);

  const handleChangeAudioMode = useCallback((mode: AudioAtmosphereMode) => {
    audioEngineRef.current?.setMode(mode);
  }, []);

  const handleChangeAudioVolume = useCallback((volume: number) => {
    audioEngineRef.current?.setVolume(volume);
  }, []);

  const handleChangeShirtColor = useCallback((id: ShirtColorId) => {
    setShirtColorId(id);
    saveShirtColorId(id);
  }, []);

  return (
    <div
      className="flex min-h-screen flex-col bg-[#f4f9ff] text-slate-900"
      data-active-section={activeSection}
    >
      <MainNavigation activeSection={activeSection} onNavigate={handleNavigate} />

      <main className={activeSection === 'miniatur' ? 'flex flex-1 flex-col min-h-0' : 'flex-1'}>
        {activeSection === 'beranda' && (
          <HomeSection onOpenMiniatur={handleOpenMiniatur} onNavigate={handleNavigate} />
        )}
        {activeSection === 'petunjuk' && (
          <GuideSection onOpenMiniatur={() => handleOpenMiniatur()} />
        )}
        {activeSection === 'tujuan' && (
          <ObjectivesSection onOpenMiniatur={() => handleOpenMiniatur()} />
        )}
        {activeSection === 'miniatur' && (
          <SchoolDioramaCanvas
            selectedLocationId={selectedLocationId}
            visitedLocations={visitedLocations}
            onSelectLocation={handleSelectLocation}
            onOpenMateri={handleOpenMateri}
            audioState={audioState}
            shirtColorId={shirtColorId}
            onToggleAudioMute={handleToggleAudioMute}
            onUnlockAudio={handleUnlockAudio}
            onChangeAudioMode={handleChangeAudioMode}
            onChangeAudioVolume={handleChangeAudioVolume}
            onChangeShirtColor={handleChangeShirtColor}
          />
        )}
        {activeSection === 'materi' && (
          <LearningContent
            initialLocationId={materiFocusId}
            onFocusIn3D={(locId) => handleOpenMiniatur(locId)}
          />
        )}
        {activeSection === 'evaluasi' && (
          <EvaluationSection onOpenLocationIn3D={(locId) => handleOpenMiniatur(locId)} />
        )}
      </main>
    </div>
  );
}
