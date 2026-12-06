import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BookOpen,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Flag,
  GraduationCap,
  Orbit,
  RotateCcw,
  Trees,
  Utensils,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AmbientAudioSnapshot } from '../audio/SchoolAmbientAudio';
import { SCHOOL_LOCATIONS, type LocationId } from '../data/schoolContent';
import { createInteractiveLocations } from '../three/InteractiveLocation';
import { createIsometricCamera, type IsometricCameraRig } from '../three/IsometricCamera';
import { createSchoolMaterials, type SchoolMaterials } from '../three/materials';
import { createSchoolActivities } from '../three/SchoolActivity';
import { createSchoolBuilding } from '../three/SchoolBuilding';
import { createSchoolEnvironment } from '../three/SchoolEnvironment';
import { createProceduralTextures } from '../three/textures';
import type { AudioAtmosphereMode } from '../utils/ambientAudioLogic';
import {
  resolveShirtColorOption,
  type ShirtColorId,
} from '../utils/characterCustomizationLogic';
import { getLocationById } from '../utils/learningLogic';
import { AmbientAudioControl } from './AmbientAudioControl';
import { InformationPanel } from './InformationPanel';

interface SchoolDioramaCanvasProps {
  selectedLocationId: LocationId | null;
  visitedLocations: LocationId[];
  onSelectLocation: (id: LocationId | null) => void;
  onOpenMateri: (id: LocationId) => void;
  audioState: AmbientAudioSnapshot;
  shirtColorId: ShirtColorId;
  onToggleAudioMute: () => void;
  onUnlockAudio: () => void;
  onChangeAudioMode: (mode: AudioAtmosphereMode) => void;
  onChangeAudioVolume: (volume: number) => void;
  onChangeShirtColor: (id: ShirtColorId) => void;
}

const LOCATION_ICONS: Record<LocationId, typeof Building2> = {
  'gedung-sekolah': Building2,
  'halaman-sekolah': Flag,
  'ruang-kelas': GraduationCap,
  perpustakaan: BookOpen,
  kantin: Utensils,
  'taman-sekolah': Trees,
};

const LOCATION_BADGE_STYLES: Record<LocationId, { activeBtn: string; idleIcon: string; tileBg: string }> = {
  'gedung-sekolah': { activeBtn: 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-200', idleIcon: 'text-sky-600', tileBg: 'bg-sky-100 text-sky-700' },
  'halaman-sekolah': { activeBtn: 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-200', idleIcon: 'text-emerald-600', tileBg: 'bg-emerald-100 text-emerald-700' },
  'ruang-kelas': { activeBtn: 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-200', idleIcon: 'text-amber-600', tileBg: 'bg-amber-100 text-amber-700' },
  perpustakaan: { activeBtn: 'bg-violet-600 text-white shadow-sm ring-2 ring-violet-200', idleIcon: 'text-violet-600', tileBg: 'bg-violet-100 text-violet-700' },
  kantin: { activeBtn: 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-200', idleIcon: 'text-rose-600', tileBg: 'bg-rose-100 text-rose-700' },
  'taman-sekolah': { activeBtn: 'bg-teal-600 text-white shadow-sm ring-2 ring-teal-200', idleIcon: 'text-teal-600', tileBg: 'bg-teal-100 text-teal-700' },
};

export function SchoolDioramaCanvas({
  selectedLocationId,
  visitedLocations,
  onSelectLocation,
  onOpenMateri,
  audioState,
  shirtColorId,
  onToggleAudioMute,
  onUnlockAudio,
  onChangeAudioMode,
  onChangeAudioVolume,
  onChangeShirtColor,
}: SchoolDioramaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRigRef = useRef<IsometricCameraRig | null>(null);
  const interactiveRef = useRef<ReturnType<typeof createInteractiveLocations> | null>(null);
  const materialsRef = useRef<SchoolMaterials | null>(null);
  const didMountSelectionRef = useRef(false);
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;
  const shirtColorRef = useRef(shirtColorId);
  shirtColorRef.current = shirtColorId;

  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [autoRotating, setAutoRotating] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Mount Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const host = container;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let envTex: THREE.Texture | null = null;
    let textures: ReturnType<typeof createProceduralTextures> | null = null;
    let materials: SchoolMaterials | null = null;
    let environment: ReturnType<typeof createSchoolEnvironment> | null = null;
    let building: ReturnType<typeof createSchoolBuilding>;
    let activities: ReturnType<typeof createSchoolActivities>;
    let interactive: ReturnType<typeof createInteractiveLocations>;
    let cameraRig: IsometricCameraRig;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'auto';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.userSelect = 'none';
    renderer.domElement.style.outline = 'none';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    const onDragStart = (e: DragEvent) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    renderer.domElement.addEventListener('dragstart', onDragStart);

    try {
      scene = new THREE.Scene();
      const skyColor = 0x9adbfa;
      scene.background = new THREE.Color(skyColor);
      scene.fog = new THREE.FogExp2(skyColor, 0.0022);

      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        pmremGenerator.dispose();
      } catch {
        envTex = null;
      }

      // Bright Stylized Educational Daylight Rig with Sky/Grass Bounce Fill
      const hemiLight = new THREE.HemisphereLight(0xbde9ff, 0x8edb87, 0.58);
      hemiLight.position.set(0, 35, 0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff2d6, 1.34);
      sunLight.position.set(22, 32, 18);
      sunLight.castShadow = !isSoftwareGl;
      sunLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 90;
      sunLight.shadow.camera.left = -24;
      sunLight.shadow.camera.right = 24;
      sunLight.shadow.camera.top = 24;
      sunLight.shadow.camera.bottom = -24;
      sunLight.shadow.radius = 3;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.018;
      scene.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0xc8ebff, 0.42);
      fillLight.position.set(-20, 14, -18);
      scene.add(fillLight);

      const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textures = createProceduralTextures(maxAnisotropy);
      materials = createSchoolMaterials(textures, isSoftwareGl);
      materialsRef.current = materials;

      const initialShirt = resolveShirtColorOption(shirtColorRef.current);
      materials.uniformShirt.color.setHex(initialShirt.hex);
      materials.uniformShirt.sheenColor.setHex(initialShirt.sheenHex);

      // Assemble unified 3D school diorama
      environment = createSchoolEnvironment(materials);
      building = createSchoolBuilding(materials);
      activities = createSchoolActivities(materials);
      interactive = createInteractiveLocations();
      interactiveRef.current = interactive;

      scene.add(environment.group);
      scene.add(building.group);
      scene.add(activities.group);
      scene.add(interactive.group);

      cameraRig = createIsometricCamera(renderer.domElement, width, height, isSoftwareGl);
      const orbitControls = cameraRig.controls;
      orbitControls.enableRotate = true;
      orbitControls.enableZoom = true;
      orbitControls.enablePan = true;
      orbitControls.enableDamping = !isSoftwareGl;
      orbitControls.dampingFactor = 0.08;
      orbitControls.rotateSpeed = 1.35;
      orbitControls.minAzimuthAngle = -Infinity;
      orbitControls.maxAzimuthAngle = Infinity;
      orbitControls.minPolarAngle = Math.PI * 0.08;
      orbitControls.maxPolarAngle = Math.PI * 0.47;
      orbitControls.listenToKeyEvents(renderer.domElement);
      orbitControls.update();
      cameraRigRef.current = cameraRig;

      if (!isSoftwareGl) {
        renderer.compile(scene, cameraRig.camera);
      }
    } catch {
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('dragstart', onDragStart);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      environment?.dispose();
      envTex?.dispose();
      materials?.dispose();
      materialsRef.current = null;
      textures?.dispose();
      renderer.dispose();
      setWebglError(true);
      return;
    }

    const orbitControls = cameraRig.controls;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let isPointerDown = false;
    let activePointerId: number | null = null;
    let downButton = 0;
    let hadMultiTouch = false;
    let lastMoveRaycast = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (ev: PointerEvent) => {
      if (activePointerId === null) {
        activePointerId = ev.pointerId;
        downPos = { x: ev.clientX, y: ev.clientY };
        downButton = ev.button;
        hadMultiTouch = false;
      } else if (ev.pointerId !== activePointerId) {
        hadMultiTouch = true;
      }
      isPointerDown = true;
      if (cameraRig.isAutoRotating()) {
        cameraRig.setAutoRotate(false);
        setAutoRotating(false);
      }
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (isPointerDown || ev.buttons !== 0) {
        const moved = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
        if (moved > 4) {
          renderer.domElement.style.cursor = 'grabbing';
        }
        return;
      }

      const now = performance.now();
      if (now - lastMoveRaycast < 60) return;
      lastMoveRaycast = now;

      updatePointer(ev);
      raycaster.setFromCamera(pointer, cameraRig.camera);
      const hits = raycaster.intersectObjects(interactive.hitboxes, false);
      const hitId = (hits[0]?.object.userData.locationId as LocationId | undefined) ?? null;

      interactive.setHovered(hitId);
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      const loc = getLocationById(SCHOOL_LOCATIONS, hitId);
      const nextName = loc ? loc.name : null;
      setHoveredName((prev) => (prev === nextName ? prev : nextName));
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;

      const isPrimaryAction = !hadMultiTouch && (ev.pointerType !== 'mouse' || downButton === 0);
      const moved = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);

      isPointerDown = false;
      activePointerId = null;
      hadMultiTouch = false;
      renderer.domElement.style.cursor = 'grab';

      if (!isPrimaryAction || moved > 8) return;

      updatePointer(ev);
      raycaster.setFromCamera(pointer, cameraRig.camera);
      const hits = raycaster.intersectObjects(interactive.hitboxes, false);
      const hitId = (hits[0]?.object.userData.locationId as LocationId | undefined) ?? null;
      if (hitId) {
        onSelectRef.current(hitId);
      }
    };

    const animStats = activities.getAnimationStats();
    container.dataset.mixers = String(animStats.controllerCount);
    container.dataset.controllers = String(animStats.controllerCount);
    container.dataset.validRigs = String(animStats.validRigCount);
    container.dataset.azimuthDeg = String(cameraRig.getAzimuthDegrees());
    container.dataset.cameraTransitioning = 'false';

    const onControlsChange = () => {
      host.dataset.azimuthDeg = String(cameraRig.getAzimuthDegrees());
    };
    orbitControls.addEventListener('change', onControlsChange);

    const handlePointerCancel = (ev: PointerEvent) => {
      if (ev.pointerId === activePointerId) {
        isPointerDown = false;
        activePointerId = null;
        hadMultiTouch = false;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handlePointerLeave = () => {
      interactive.setHovered(null);
      setHoveredName(null);
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerCancel);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        renderer.setSize(w, h);
        cameraRig.resize(w, h);
      }
    });
    resizeObserver.observe(container);

    const flagGeo = building.flagMesh.geometry;
    const flagBaseZ = new Float32Array(flagGeo.attributes.position.count);
    for (let i = 0; i < flagGeo.attributes.position.count; i++) {
      flagBaseZ[i] = flagGeo.attributes.position.getZ(i);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.35);
      const elapsed = clock.elapsedTime;

      const transitioning = cameraRig.update(dt);
      const nextTransStr = transitioning ? 'true' : 'false';
      if (host.dataset.cameraTransitioning !== nextTransStr) {
        host.dataset.cameraTransitioning = nextTransStr;
      }
      const nextAzStr = String(cameraRig.getAzimuthDegrees());
      if (host.dataset.azimuthDeg !== nextAzStr) {
        host.dataset.azimuthDeg = nextAzStr;
      }

      environment?.update(elapsed);
      activities.update(dt, elapsed);
      interactive.update(elapsed);

      const posAttr = flagGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const distFromPole = Math.max(0, px + 0.675);
        posAttr.setZ(i, flagBaseZ[i] + Math.sin(elapsed * 3.2 - px * 4.5) * 0.055 * distFromPole);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, cameraRig.camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      orbitControls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('dragstart', onDragStart);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerCancel);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);

      cameraRig.dispose();
      interactive.dispose();
      activities.dispose();
      environment?.dispose();
      materials?.dispose();
      materialsRef.current = null;
      textures?.dispose();
      envTex?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update shared student shirt material tint smoothly without rebuilding the 3D scene
  useEffect(() => {
    const materials = materialsRef.current;
    if (!materials) return;
    const option = resolveShirtColorOption(shirtColorId);
    materials.uniformShirt.color.setHex(option.hex);
    materials.uniformShirt.sheenColor.setHex(option.sheenHex);
  }, [shirtColorId]);

  // Sync smooth camera lerp focus & highlight state on location selection change
  useEffect(() => {
    const rig = cameraRigRef.current;
    const interactive = interactiveRef.current;
    if (!rig || !interactive) return;

    setHoveredName(null);
    interactive.setHovered(null);
    interactive.setSelected(selectedLocationId);

    if (!didMountSelectionRef.current) {
      didMountSelectionRef.current = true;
      if (!selectedLocationId) return;
    }

    setAutoRotating(false);
    rig.setAutoRotate(false);
    const loc = getLocationById(SCHOOL_LOCATIONS, selectedLocationId);
    if (loc) {
      rig.focusOn(loc.cameraTarget, loc.cameraZoom);
    } else {
      rig.resetView();
    }
  }, [selectedLocationId]);

  const handleToggleAutoRotate = () => {
    const rig = cameraRigRef.current;
    if (!rig) return;
    const next = !autoRotating;
    setAutoRotating(next);
    rig.setAutoRotate(next);
  };

  const activeLocation = getLocationById(SCHOOL_LOCATIONS, selectedLocationId);
  const ActiveIcon = activeLocation ? LOCATION_ICONS[activeLocation.id] : Compass;
  const activeBadge = activeLocation
    ? LOCATION_BADGE_STYLES[activeLocation.id].tileBg
    : 'bg-sky-100 text-sky-700';
  const progressPct = Math.round((visitedLocations.length / SCHOOL_LOCATIONS.length) * 100);

  return (
    <section
      aria-label="Miniatur Sekolah 3D Interaktif"
      className="relative flex-1 w-full h-full min-h-[540px] overflow-hidden bg-[#9adbfa]"
    >
      {/* WebGL Canvas Container */}
      <div
        ref={mountRef}
        data-testid="school-3d-canvas"
        data-selected-location={selectedLocationId ?? 'overview'}
        data-shirt-color={shirtColorId}
        className="absolute inset-0 h-full w-full touch-none select-none"
      />

      {webglError && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-sky-50 p-6 text-center">
          <div className="max-w-md rounded-3xl border border-sky-200 bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-slate-900">Tampilan 3D Tidak Tersedia</h2>
            <p className="mt-2 text-sm text-slate-600">
              Peramban tidak dapat memuat WebGL. Kamu tetap dapat mempelajari seluruh lokasi dan contoh hidup rukun di menu Materi.
            </p>
          </div>
        </div>
      )}

      {/* Top-Left Context Pill + Ambient Audio & Settings Floating Pill */}
      <div
        className={`pointer-events-none absolute top-20 left-3.5 z-20 flex flex-col items-start gap-2 sm:top-[5.25rem] sm:left-4 ${
          activeLocation ? 'hidden sm:flex' : ''
        }`}
      >
        <div className="max-w-xs rounded-full border-2 border-sky-200/90 bg-white/95 py-2.5 pr-4 pl-3 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${activeBadge}`}>
              <ActiveIcon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-xs font-bold tracking-tight text-slate-900">
                {hoveredName
                  ? `Lokasi: ${hoveredName}`
                  : activeLocation
                    ? activeLocation.name
                    : 'Miniatur SDN Indonesia Emas'}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                {visitedLocations.length}/{SCHOOL_LOCATIONS.length} area dikunjungi · Seret 360° &amp; Zoom
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <AmbientAudioControl
          audio={audioState}
          shirtColorId={shirtColorId}
          onToggleMute={onToggleAudioMute}
          onUnlockAudio={onUnlockAudio}
          onChangeMode={onChangeAudioMode}
          onChangeVolume={onChangeAudioVolume}
          onChangeShirtColor={onChangeShirtColor}
        />
      </div>

      {/* Location Detail Slide-Over Floating Pill & Card */}
      <InformationPanel
        location={activeLocation}
        onResetOverview={() => onSelectLocation(null)}
        onOpenMateri={onOpenMateri}
      />

      {/* Collapsible Unified Bottom Floating Pill Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full border-2 border-sky-200/90 bg-white/95 px-4 py-1 font-display text-xs font-bold text-slate-700 shadow-sm transition-all duration-200 hover:bg-sky-50"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-sky-600" />
              Tampilkan Lokasi
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-sky-600" />
              Sembunyikan Kontrol
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[1040px] items-center justify-between gap-2 rounded-full border-2 border-sky-200/90 bg-white/95 px-2.5 py-1.5 shadow-lg">
            {/* Quick Location Selectors with Illustrative Color-Coded Icons */}
            <div
              className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0"
              role="group"
              aria-label="Pilih lokasi sekolah"
            >
              {SCHOOL_LOCATIONS.map((loc) => {
                const active = selectedLocationId === loc.id;
                const visited = visitedLocations.includes(loc.id);
                const LocIcon = LOCATION_ICONS[loc.id];
                const style = LOCATION_BADGE_STYLES[loc.id];
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelectLocation(loc.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      active
                        ? style.activeBtn
                        : visited
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border border-slate-200/80 bg-slate-50 text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800'
                    }`}
                  >
                    <LocIcon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-white' : visited ? 'text-emerald-600' : style.idleIcon
                      }`}
                    />
                    {loc.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Camera Controls */}
            <div className="flex shrink-0 items-center gap-1.5 border-l-2 border-slate-100 pl-2">
              <button
                type="button"
                onClick={handleToggleAutoRotate}
                aria-pressed={autoRotating}
                aria-label="Putar otomatis 360 derajat"
                title="Putar 360°"
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 sm:px-3 font-display text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  autoRotating
                    ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700'
                }`}
              >
                <Orbit className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Putar 360°</span>
              </button>
              <button
                type="button"
                onClick={() => cameraRigRef.current?.zoomIn()}
                aria-label="Perbesar kamera"
                title="Perbesar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-200 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => cameraRigRef.current?.zoomOut()}
                aria-label="Perkecil kamera"
                title="Perkecil"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-200 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoRotating(false);
                  onSelectLocation(null);
                  cameraRigRef.current?.resetView();
                }}
                aria-label="Reset kamera"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 font-display text-xs font-bold text-slate-700 transition-all duration-200 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
