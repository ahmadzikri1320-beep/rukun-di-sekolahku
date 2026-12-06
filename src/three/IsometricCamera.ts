import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  computeCameraTransitionDuration,
  computeIsometricCameraOffset,
  easeInOutCubic,
  lerpNumber,
} from '../utils/learningLogic';

export interface IsometricCameraRig {
  camera: THREE.OrthographicCamera;
  controls: OrbitControls;
  resize: (width: number, height: number) => void;
  focusOn: (target: [number, number, number], zoom: number) => void;
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setAutoRotate: (enabled: boolean) => void;
  isAutoRotating: () => boolean;
  getAzimuthDegrees: () => number;
  isTransitioning: () => boolean;
  update: (dt: number) => boolean;
  dispose: () => void;
}

const DEFAULT_TARGET: [number, number, number] = [0, -0.35, 0.45];
const DEFAULT_FRUSTUM = 39.2;
const CAMERA_DISTANCE = 58;
const ISO_OFFSET = computeIsometricCameraOffset(CAMERA_DISTANCE, 35.264, 45);

export function createIsometricCamera(
  domElement: HTMLElement,
  width: number,
  height: number,
  isSoftwareGl: boolean,
): IsometricCameraRig {
  const safeHeight = Math.max(height, 1);
  const aspect = width / safeHeight;
  const halfH = DEFAULT_FRUSTUM / 2;
  const halfW = halfH * aspect;

  const camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 280);
  camera.position.set(
    DEFAULT_TARGET[0] + ISO_OFFSET[0],
    DEFAULT_TARGET[1] + ISO_OFFSET[1],
    DEFAULT_TARGET[2] + ISO_OFFSET[2],
  );
  camera.zoom = aspect < 1.1 ? 0.72 : 1.0;
  camera.updateProjectionMatrix();

  const controls = new OrbitControls(camera, domElement);
  controls.target.set(DEFAULT_TARGET[0], DEFAULT_TARGET[1], DEFAULT_TARGET[2]);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enableRotate = true;
  controls.rotateSpeed = 1.35;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.enableZoom = true;
  controls.minZoom = 0.28;
  controls.maxZoom = 6.0;
  controls.minPolarAngle = Math.PI * 0.08;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 5.5;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };
  controls.update();

  const getDefaultZoom = (w: number, h: number) => {
    const a = w / Math.max(h, 1);
    if (a < 0.7) return 0.36;
    if (a < 1.0) return 0.56;
    if (a < 1.25) return 0.82;
    return 0.94;
  };

  camera.zoom = getDefaultZoom(width, height);
  camera.updateProjectionMatrix();

  // Pre-allocated lerp transition state (zero per-frame allocations)
  let activeTransition = false;
  let transitionElapsed = 0;
  let transitionDuration = 0.85;

  const startTarget = new THREE.Vector3(...DEFAULT_TARGET);
  const desiredTarget = new THREE.Vector3(...DEFAULT_TARGET);
  const startCamPos = new THREE.Vector3().copy(camera.position);
  const desiredCamPos = new THREE.Vector3().copy(camera.position);
  let startZoom = camera.zoom;
  let desiredZoom = camera.zoom;

  const beginTransition = (
    nextTarget: [number, number, number],
    nextCamPos: [number, number, number],
    nextZoom: number,
    explicitDuration?: number,
  ) => {
    startTarget.copy(controls.target);
    startCamPos.copy(camera.position);
    startZoom = camera.zoom;

    desiredTarget.set(nextTarget[0], nextTarget[1], nextTarget[2]);
    desiredCamPos.set(nextCamPos[0], nextCamPos[1], nextCamPos[2]);
    desiredZoom = nextZoom;

    const travelDist = startTarget.distanceTo(desiredTarget);
    const zoomDelta = desiredZoom - startZoom;

    if (
      travelDist < 0.005 &&
      startCamPos.distanceTo(desiredCamPos) < 0.005 &&
      Math.abs(zoomDelta) < 0.004
    ) {
      activeTransition = false;
      return;
    }

    transitionElapsed = 0;
    transitionDuration =
      explicitDuration ?? computeCameraTransitionDuration(travelDist, zoomDelta);
    controls.enableDamping = false;
    activeTransition = true;
  };

  const onUserControlStart = () => {
    activeTransition = false;
    controls.enableDamping = !isSoftwareGl;
  };
  controls.addEventListener('start', onUserControlStart);

  return {
    camera,
    controls,
    resize: (w: number, h: number) => {
      const a = w / Math.max(h, 1);
      const fh = DEFAULT_FRUSTUM / 2;
      camera.left = -fh * a;
      camera.right = fh * a;
      camera.top = fh;
      camera.bottom = -fh;
      camera.updateProjectionMatrix();
    },
    focusOn: (target: [number, number, number], zoom: number) => {
      const clampedZoom = THREE.MathUtils.clamp(zoom, 0.8, 5.5);
      beginTransition(
        target,
        [
          target[0] + ISO_OFFSET[0],
          target[1] + ISO_OFFSET[1],
          target[2] + ISO_OFFSET[2],
        ],
        clampedZoom,
      );
    },
    resetView: () => {
      const rect = domElement.getBoundingClientRect();
      const targetZoom = getDefaultZoom(rect.width || 1280, rect.height || 720);
      controls.autoRotate = false;
      beginTransition(
        DEFAULT_TARGET,
        [
          DEFAULT_TARGET[0] + ISO_OFFSET[0],
          DEFAULT_TARGET[1] + ISO_OFFSET[1],
          DEFAULT_TARGET[2] + ISO_OFFSET[2],
        ],
        targetZoom,
      );
    },
    zoomIn: () => {
      const baseZoom = activeTransition ? desiredZoom : camera.zoom;
      const targetZoom = THREE.MathUtils.clamp(baseZoom * 1.32, 0.55, 6.0);
      const t = activeTransition ? desiredTarget : controls.target;
      const p = activeTransition ? desiredCamPos : camera.position;
      beginTransition([t.x, t.y, t.z], [p.x, p.y, p.z], targetZoom, 0.28);
    },
    zoomOut: () => {
      const baseZoom = activeTransition ? desiredZoom : camera.zoom;
      const targetZoom = THREE.MathUtils.clamp(baseZoom * 0.76, 0.55, 6.0);
      const t = activeTransition ? desiredTarget : controls.target;
      const p = activeTransition ? desiredCamPos : camera.position;
      beginTransition([t.x, t.y, t.z], [p.x, p.y, p.z], targetZoom, 0.28);
    },
    setAutoRotate: (enabled: boolean) => {
      controls.autoRotate = enabled;
      if (enabled) {
        activeTransition = false;
        controls.enableDamping = !isSoftwareGl;
      }
    },
    isAutoRotating: () => controls.autoRotate,
    getAzimuthDegrees: () => Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())),
    isTransitioning: () => activeTransition,
    update: (dt: number) => {
      if (activeTransition) {
        const safeDt = Math.max(0, Math.min(dt, 0.35));
        transitionElapsed = Math.min(transitionDuration, transitionElapsed + safeDt);
        const linearT = transitionDuration > 0 ? transitionElapsed / transitionDuration : 1;
        const easedT = easeInOutCubic(linearT);

        controls.target.lerpVectors(startTarget, desiredTarget, easedT);
        camera.position.lerpVectors(startCamPos, desiredCamPos, easedT);
        camera.zoom = lerpNumber(startZoom, desiredZoom, easedT);
        camera.updateProjectionMatrix();

        if (linearT >= 1) {
          controls.target.copy(desiredTarget);
          camera.position.copy(desiredCamPos);
          camera.zoom = desiredZoom;
          camera.updateProjectionMatrix();
          controls.enableDamping = !isSoftwareGl;
          activeTransition = false;
        }
      }

      controls.update(Math.min(dt, 0.1));
      return activeTransition;
    },
    dispose: () => {
      controls.removeEventListener('start', onUserControlStart);
      controls.dispose();
    },
  };
}
