import * as THREE from 'three';
import type { StudentRig } from '../three/CharacterModel';

export enum CharacterAnimationState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  GREET = 'GREET',
  SWEEP = 'SWEEP',
  HELP = 'HELP',
  READ = 'READ',
  SHARE = 'SHARE',
  WATER = 'WATER',
  CLEAN = 'CLEAN',
  STUDY = 'STUDY',
}

export type ActivityType =
  | 'idle'
  | 'greet'
  | 'walk'
  | 'sweep'
  | 'help'
  | 'read'
  | 'share'
  | 'water'
  | 'clean'
  | 'study';

export type AnimationClipName =
  | 'idle'
  | 'greeting'
  | 'walking'
  | 'sweeping'
  | 'helping'
  | 'reading'
  | 'sharing'
  | 'watering'
  | 'cleaning'
  | 'studying';

export const STATE_TO_ACTIVITY: Record<CharacterAnimationState, ActivityType> = {
  [CharacterAnimationState.IDLE]: 'idle',
  [CharacterAnimationState.WALK]: 'walk',
  [CharacterAnimationState.GREET]: 'greet',
  [CharacterAnimationState.SWEEP]: 'sweep',
  [CharacterAnimationState.HELP]: 'help',
  [CharacterAnimationState.READ]: 'read',
  [CharacterAnimationState.SHARE]: 'share',
  [CharacterAnimationState.WATER]: 'water',
  [CharacterAnimationState.CLEAN]: 'clean',
  [CharacterAnimationState.STUDY]: 'study',
};

export const ACTIVITY_CLIP_MAP: Record<ActivityType, AnimationClipName> = {
  idle: 'idle',
  greet: 'greeting',
  walk: 'walking',
  sweep: 'sweeping',
  help: 'helping',
  read: 'reading',
  share: 'sharing',
  water: 'watering',
  clean: 'cleaning',
  study: 'studying',
};

export const REQUIRED_BONE_NAMES = [
  'Pelvis',
  'Torso',
  'Neck',
  'Head',
  'LeftShoulder',
  'LeftArm',
  'LeftForearm',
  'LeftHand',
  'RightShoulder',
  'RightArm',
  'RightForearm',
  'RightHand',
  'LeftHip',
  'LeftLeg',
  'LeftLowerLeg',
  'LeftFoot',
  'RightHip',
  'RightLeg',
  'RightLowerLeg',
  'RightFoot',
] as const;

export interface RigAuditResult {
  valid: boolean;
  boneCount: number;
  missingBones: string[];
  hasSkeleton: boolean;
  allGroups: boolean;
}

/**
 * Resolves the canonical activity clip name for either an ActivityType or CharacterAnimationState.
 */
export function resolveClipNameForActivity(
  activity: ActivityType | CharacterAnimationState,
): AnimationClipName {
  if (activity in STATE_TO_ACTIVITY) {
    return ACTIVITY_CLIP_MAP[STATE_TO_ACTIVITY[activity as CharacterAnimationState]];
  }
  return ACTIVITY_CLIP_MAP[activity as ActivityType];
}

/**
 * Inspects a built StudentRig to verify the full 20-node THREE.Group parent-child hierarchy.
 */
export function auditCharacterRig(rig: StudentRig): RigAuditResult {
  const presentNames = new Set(rig.bones.map((b) => b.name));
  const missingBones = REQUIRED_BONE_NAMES.filter((name) => !presentNames.has(name));
  const allGroups = rig.bones.every((joint) => joint instanceof THREE.Group);
  const hierarchyValid =
    rig.pelvis.parent === rig.root &&
    rig.torso.parent === rig.pelvis &&
    rig.neck.parent === rig.torso &&
    rig.head.parent === rig.neck &&
    rig.leftShoulder.parent === rig.torso &&
    rig.leftArm.parent === rig.leftShoulder &&
    rig.leftForearm.parent === rig.leftArm &&
    rig.leftHand.parent === rig.leftForearm &&
    rig.rightShoulder.parent === rig.torso &&
    rig.rightArm.parent === rig.rightShoulder &&
    rig.rightForearm.parent === rig.rightArm &&
    rig.rightHand.parent === rig.rightForearm &&
    rig.leftHip.parent === rig.pelvis &&
    rig.leftLeg.parent === rig.leftHip &&
    rig.leftLowerLeg.parent === rig.leftLeg &&
    rig.leftFoot.parent === rig.leftLowerLeg &&
    rig.rightHip.parent === rig.pelvis &&
    rig.rightLeg.parent === rig.rightHip &&
    rig.rightLowerLeg.parent === rig.rightLeg &&
    rig.rightFoot.parent === rig.rightLowerLeg;

  return {
    valid: Boolean(rig.skeleton) && missingBones.length === 0 && allGroups && hierarchyValid,
    boneCount: rig.bones.length,
    missingBones,
    hasSkeleton: Boolean(rig.skeleton),
    allGroups,
  };
}

/**
 * Frame-rate independent smooth angle interpolation for procedural skeletal states.
 */
export function lerpJointAngle(current: number, target: number, speed: number, dt: number): number {
  const alpha = 1 - Math.exp(-speed * Math.max(dt, 0));
  return current + (target - current) * alpha;
}

export type PropTransferStage = 'restA' | 'liftingA' | 'extendingToB' | 'heldByB' | 'returning';

/**
 * Deterministic normalized cycle [0..1) helper governing smooth object transfer between two characters.
 */
export function computePropTransferStage(normalizedPhase: number): {
  stage: PropTransferStage;
  blendToB: number;
} {
  const p = ((normalizedPhase % 1) + 1) % 1;
  if (p < 0.18) {
    return { stage: 'restA', blendToB: 0 };
  }
  if (p < 0.36) {
    return { stage: 'liftingA', blendToB: 0 };
  }
  if (p < 0.56) {
    const t = (p - 0.36) / 0.2;
    return { stage: 'extendingToB', blendToB: t * t * (3 - 2 * t) };
  }
  if (p < 0.82) {
    return { stage: 'heldByB', blendToB: 1 };
  }
  const back = (p - 0.82) / 0.18;
  return { stage: 'returning', blendToB: 1 - back * back * (3 - 2 * back) };
}

export const TRIANGLE_PASS_DURATION_SEC = 6.0;

export interface TrianglePassState {
  fromPlayer: 0 | 1 | 2;
  toPlayer: 0 | 1 | 2;
  legPhase: number;
  travelAlpha: number;
  bounceHeight: number;
}

/**
 * Deterministic 3-player triangle passing loop (P0 -> P1 -> P2 -> P0) over TRIANGLE_PASS_DURATION_SEC.
 */
export function computeTrianglePassState(elapsedSec: number): TrianglePassState {
  const safeElapsed = Number.isFinite(elapsedSec) ? elapsedSec : 0;
  const normalized =
    (((safeElapsed % TRIANGLE_PASS_DURATION_SEC) + TRIANGLE_PASS_DURATION_SEC) %
      TRIANGLE_PASS_DURATION_SEC) /
    TRIANGLE_PASS_DURATION_SEC;

  const legFloat = normalized * 3;
  const fromPlayer = (Math.floor(legFloat) % 3) as 0 | 1 | 2;
  const toPlayer = ((fromPlayer + 1) % 3) as 0 | 1 | 2;
  const legPhase = legFloat - Math.floor(legFloat);

  let travelAlpha = 0;
  if (legPhase < 0.14) {
    travelAlpha = 0;
  } else if (legPhase < 0.8) {
    const u = (legPhase - 0.14) / 0.66;
    travelAlpha = 1 - Math.pow(1 - u, 1.75);
  } else {
    travelAlpha = 1;
  }

  const bounceHeight =
    travelAlpha > 0 && travelAlpha < 1 ? Math.sin(travelAlpha * Math.PI) * 0.065 : 0;

  return {
    fromPlayer,
    toPlayer,
    legPhase,
    travelAlpha,
    bounceHeight,
  };
}

