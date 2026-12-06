import * as THREE from 'three';
import { SCHOOL_LOCATIONS, type LocationId } from '../data/schoolContent';

export interface InteractiveZone {
  id: LocationId;
  hitbox: THREE.Mesh;
  highlightRing: THREE.Mesh;
  pinGroup: THREE.Group;
  basePinY: number;
  accentColor: THREE.Color;
}

export interface InteractiveLocationManager {
  group: THREE.Group;
  hitboxes: THREE.Object3D[];
  zones: Map<LocationId, InteractiveZone>;
  setHovered: (id: LocationId | null) => void;
  setSelected: (id: LocationId | null) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface ZoneBounds {
  id: LocationId;
  center: [number, number, number];
  size: [number, number, number];
  ringRadius: number;
}

const ZONE_BOUNDS: ZoneBounds[] = [
  { id: 'gedung-sekolah', center: [-4.5, 2.0, -8.2], size: [19.8, 3.8, 6.8], ringRadius: 4.2 },
  { id: 'halaman-sekolah', center: [0.4, 0.8, 1.8], size: [10.8, 2.0, 11.8], ringRadius: 4.5 },
  { id: 'ruang-kelas', center: [-10.5, 1.5, 0.4], size: [10.0, 2.8, 10.0], ringRadius: 4.2 },
  { id: 'perpustakaan', center: [10.8, 1.5, -5.5], size: [9.4, 2.8, 9.8], ringRadius: 4.1 },
  { id: 'kantin', center: [11.0, 1.4, 6.8], size: [9.0, 2.8, 9.2], ringRadius: 4.0 },
  { id: 'taman-sekolah', center: [-10.5, 1.0, 9.6], size: [10.4, 2.2, 7.6], ringRadius: 4.1 },
];

export function createInteractiveLocations(): InteractiveLocationManager {
  const group = new THREE.Group();
  group.name = 'interactive-locations';

  const zones = new Map<LocationId, InteractiveZone>();
  const hitboxes: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  let hoveredId: LocationId | null = null;
  let selectedId: LocationId | null = null;

  const invisibleHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materials.push(invisibleHitMat);

  SCHOOL_LOCATIONS.forEach((loc) => {
    const bounds = ZONE_BOUNDS.find((b) => b.id === loc.id)!;
    const accentColor = new THREE.Color(loc.accentColor);

    // 1. Proxy Raycaster Hitbox (Layer 1 + explicit array for super-fast raycasting)
    const boxGeo = new THREE.BoxGeometry(bounds.size[0], bounds.size[1], bounds.size[2]);
    geometries.push(boxGeo);
    const hitbox = new THREE.Mesh(boxGeo, invisibleHitMat);
    hitbox.position.set(bounds.center[0], bounds.center[1], bounds.center[2]);
    hitbox.userData.locationId = loc.id;
    group.add(hitbox);
    hitboxes.push(hitbox);

    // 2. Highlight Ring flush above ground/plaza for clear architectural selection feedback
    const ringGeo = new THREE.RingGeometry(bounds.ringRadius - 0.16, bounds.ringRadius, 48);
    geometries.push(ringGeo);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    materials.push(ringMat);
    const highlightRing = new THREE.Mesh(ringGeo, ringMat);
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.set(loc.hotspotPosition[0], 0.42, loc.hotspotPosition[2]);
    group.add(highlightRing);

    // 3. Consistent Architectural 3D Hotspot Marker Pin
    const pinGroup = new THREE.Group();
    const basePinY = loc.hotspotPosition[1];
    pinGroup.position.set(loc.hotspotPosition[0], basePinY, loc.hotspotPosition[2]);

    const pinMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.3,
      metalness: 0.15,
      emissive: accentColor,
      emissiveIntensity: 0.18,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
    });
    materials.push(pinMat, innerMat);

    const sphereGeo = new THREE.SphereGeometry(0.28, 16, 14);
    const coneGeo = new THREE.ConeGeometry(0.18, 0.38, 14);
    const dotGeo = new THREE.SphereGeometry(0.11, 12, 10);
    geometries.push(sphereGeo, coneGeo, dotGeo);

    const head = new THREE.Mesh(sphereGeo, pinMat);
    head.userData.locationId = loc.id;
    const tip = new THREE.Mesh(coneGeo, pinMat);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.34;
    tip.userData.locationId = loc.id;
    const inner = new THREE.Mesh(dotGeo, innerMat);
    inner.position.set(0, 0.02, 0.21);
    inner.userData.locationId = loc.id;

    pinGroup.add(head, tip, inner);
    group.add(pinGroup);
    hitboxes.push(head, tip);

    zones.set(loc.id, {
      id: loc.id,
      hitbox,
      highlightRing,
      pinGroup,
      basePinY,
      accentColor,
    });
  });

  const refreshVisualStates = () => {
    zones.forEach((zone, id) => {
      const isSelected = selectedId === id;
      const isHovered = hoveredId === id;
      const ringMat = zone.highlightRing.material as THREE.MeshBasicMaterial;
      ringMat.opacity = isSelected ? 0.85 : isHovered ? 0.55 : 0.0;
      const targetScale = isSelected ? 1.24 : isHovered ? 1.15 : 1.0;
      zone.pinGroup.scale.setScalar(targetScale);
    });
  };

  return {
    group,
    hitboxes,
    zones,
    setHovered: (id) => {
      if (hoveredId !== id) {
        hoveredId = id;
        refreshVisualStates();
      }
    },
    setSelected: (id) => {
      if (selectedId !== id) {
        selectedId = id;
        refreshVisualStates();
      }
    },
    update: (elapsed: number) => {
      let idx = 0;
      zones.forEach((zone, id) => {
        const isSelected = selectedId === id;
        const bob = Math.sin(elapsed * 2.2 + idx * 0.9) * 0.09;
        zone.pinGroup.position.y = zone.basePinY + bob + (isSelected ? 0.15 : 0);
        zone.pinGroup.rotation.y = elapsed * 0.7 + idx * 0.5;
        idx += 1;
      });
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
