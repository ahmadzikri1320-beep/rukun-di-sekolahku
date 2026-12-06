import * as THREE from 'three';
import type { StudentRig } from './CharacterModel';
import {
  CharacterAnimationState,
  STATE_TO_ACTIVITY,
  computePropTransferStage,
  computeTrianglePassState,
  lerpJointAngle,
  resolveClipNameForActivity,
  type ActivityType,
} from '../utils/characterAnimationLogic';

export type BasePosture = 'standing' | 'seated-chair' | 'seated-bench' | 'bersila';

export type GreetVariant =
  | 'wave-right'
  | 'bow-salam'
  | 'handshake'
  | 'invite-wave'
  | 'bench-accept'
  | 'librarian-desk'
  | 'canteen-serve';
export type WalkVariant =
  | 'kick-right'
  | 'kick-left'
  | 'cheer-watch'
  | 'pass-trio-1'
  | 'pass-trio-2'
  | 'pass-trio-3'
  | 'return-walk';
export type HelpVariant = 'shelf-helper' | 'shelf-beneficiary';
export type ReadVariant = 'desk-page-turn' | 'rug-left' | 'rug-right';
export type ShareVariant = 'pencil-giver' | 'pencil-receiver' | 'tray-giver' | 'tray-receiver';
export type StudyVariant = 'pointer' | 'listener-a' | 'listener-b';
export type CleanVariant = 'crouch-pickup' | 'bin-dispose';
export type QueueVariant = 'queue-front' | 'queue-wait' | 'eat-right' | 'eat-left';

export interface CharacterAnimationConfig {
  activity: ActivityType;
  basePosture?: BasePosture;
  variant?:
    | GreetVariant
    | WalkVariant
    | HelpVariant
    | ReadVariant
    | ShareVariant
    | StudyVariant
    | CleanVariant
    | QueueVariant
    | 'default';
  phaseOffsetSeconds?: number;
  idleToggleInterval?: number;
}

interface JointAngles {
  pelvisY: number;
  pelvisZ: number;
  pelvisRotY: number;
  torsoX: number;
  torsoY: number;
  torsoZ: number;
  neckX: number;
  neckY: number;
  headX: number;
  headY: number;
  headZ: number;
  leftArmX: number;
  leftArmY: number;
  leftArmZ: number;
  leftForearmX: number;
  leftForearmZ: number;
  leftHandX: number;
  leftHandZ: number;
  rightArmX: number;
  rightArmY: number;
  rightArmZ: number;
  rightForearmX: number;
  rightForearmZ: number;
  rightHandX: number;
  rightHandY: number;
  rightHandZ: number;
  leftLegX: number;
  leftLegY: number;
  leftLowerLegX: number;
  leftLowerLegZ: number;
  leftFootX: number;
  rightLegX: number;
  rightLegY: number;
  rightLowerLegX: number;
  rightLowerLegZ: number;
  rightFootX: number;
}

export interface AnimatedCharacterController {
  readonly id: string;
  readonly rig: StudentRig;
  readonly config: CharacterAnimationConfig;
  state: CharacterAnimationState;
  time: number;
  toggleTimer: number;
  inIdleSubPhase: boolean;
  isFirstFrame: boolean;
  currentPose: JointAngles;
  targetPose: JointAngles;
  readonly setState: (nextState: CharacterAnimationState) => void;
  readonly getActivityType: () => ActivityType;
  readonly getClipName: () => string;
}

const TORSO_OFFSET_Y = 0.048;

function createBasePose(posture: BasePosture): JointAngles {
  if (posture === 'seated-chair' || posture === 'seated-bench') {
    const pelvisY = posture === 'seated-bench' ? 0.375 : 0.345;
    return {
      pelvisY,
      pelvisZ: 0,
      pelvisRotY: 0,
      torsoX: 0.05,
      torsoY: 0,
      torsoZ: 0,
      neckX: 0,
      neckY: 0,
      headX: 0.04,
      headY: 0,
      headZ: 0,
      leftArmX: -0.62,
      leftArmY: 0,
      leftArmZ: 0.08,
      leftForearmX: -0.68,
      leftForearmZ: 0,
      leftHandX: 0,
      leftHandZ: 0,
      rightArmX: -0.62,
      rightArmY: 0,
      rightArmZ: -0.08,
      rightForearmX: -0.68,
      rightForearmZ: 0,
      rightHandX: 0,
      rightHandY: 0,
      rightHandZ: 0,
      leftLegX: -Math.PI / 2.05,
      leftLegY: 0,
      leftLowerLegX: Math.PI / 2.05,
      leftLowerLegZ: 0,
      leftFootX: 0,
      rightLegX: -Math.PI / 2.05,
      rightLegY: 0,
      rightLowerLegX: Math.PI / 2.05,
      rightLowerLegZ: 0,
      rightFootX: 0,
    };
  }

  if (posture === 'bersila') {
    return {
      pelvisY: 0.068,
      pelvisZ: 0,
      pelvisRotY: 0,
      torsoX: 0.16,
      torsoY: 0,
      torsoZ: 0,
      neckX: 0,
      neckY: 0,
      headX: 0.12,
      headY: 0,
      headZ: 0,
      leftArmX: -0.65,
      leftArmY: 0,
      leftArmZ: 0.08,
      leftForearmX: -0.52,
      leftForearmZ: 0,
      leftHandX: 0,
      leftHandZ: 0,
      rightArmX: -0.65,
      rightArmY: 0,
      rightArmZ: -0.08,
      rightForearmX: -0.52,
      rightForearmZ: 0,
      rightHandX: 0,
      rightHandY: 0,
      rightHandZ: 0,
      leftLegX: -1.46,
      leftLegY: -0.46,
      leftLowerLegX: 0.05,
      leftLowerLegZ: 1.38,
      leftFootX: 0,
      rightLegX: -1.46,
      rightLegY: 0.46,
      rightLowerLegX: 0.05,
      rightLowerLegZ: -1.38,
      rightFootX: 0,
    };
  }

  return {
    pelvisY: 0.535,
    pelvisZ: 0,
    pelvisRotY: 0,
    torsoX: 0.02,
    torsoY: 0,
    torsoZ: 0,
    neckX: 0,
    neckY: 0,
    headX: 0.03,
    headY: 0,
    headZ: 0,
    leftArmX: -0.06,
    leftArmY: 0,
    leftArmZ: 0.08,
    leftForearmX: -0.14,
    leftForearmZ: 0,
    leftHandX: 0,
    leftHandZ: 0,
    rightArmX: -0.06,
    rightArmY: 0,
    rightArmZ: -0.08,
    rightForearmX: -0.14,
    rightForearmZ: 0,
    rightHandX: 0,
    rightHandY: 0,
    rightHandZ: 0,
    leftLegX: 0,
    leftLegY: 0,
    leftLowerLegX: 0.02,
    leftLowerLegZ: 0,
    leftFootX: 0,
    rightLegX: 0,
    rightLegY: 0,
    rightLowerLegX: 0.02,
    rightLowerLegZ: 0,
    rightFootX: 0,
  };
}

export function activityToAnimationState(activity: ActivityType): CharacterAnimationState {
  switch (activity) {
    case 'idle':
      return CharacterAnimationState.IDLE;
    case 'walk':
      return CharacterAnimationState.WALK;
    case 'greet':
      return CharacterAnimationState.GREET;
    case 'sweep':
      return CharacterAnimationState.SWEEP;
    case 'help':
      return CharacterAnimationState.HELP;
    case 'read':
      return CharacterAnimationState.READ;
    case 'share':
      return CharacterAnimationState.SHARE;
    case 'water':
      return CharacterAnimationState.WATER;
    case 'clean':
      return CharacterAnimationState.CLEAN;
    case 'study':
      return CharacterAnimationState.STUDY;
  }
}

/**
 * Evaluates procedural target joint angles for the character's current active state
 * using smooth continuous Math.sin() / Math.cos() functions of time.
 */
function computeStateTargetPose(
  state: CharacterAnimationState,
  config: CharacterAnimationConfig,
  t: number,
  out: JointAngles,
): void {
  const posture = config.basePosture ?? 'standing';
  const variant = config.variant ?? 'default';
  Object.assign(out, createBasePose(posture));

  switch (state) {
    case CharacterAnimationState.IDLE: {
      const breathe = Math.sin(t * 2.1);
      const look = Math.sin(t * 0.95);
      out.torsoX += breathe * 0.028;
      out.headY = look * 0.14;
      out.headZ = look * 0.04;
      if (variant === 'queue-front' || variant === 'queue-wait') {
        out.leftArmX = -0.48 + breathe * 0.04;
        out.leftForearmX = -0.9;
        out.rightArmX = -0.48 - breathe * 0.04;
        out.rightForearmX = -0.9;
      } else if (posture === 'standing') {
        out.leftArmX += Math.sin(t * 1.4) * 0.04;
        out.rightArmX -= Math.sin(t * 1.4) * 0.04;
      }
      return;
    }

    case CharacterAnimationState.GREET: {
      if (variant === 'bench-accept') {
        const nod = Math.sin(t * 3.0);
        out.torsoX = 0.08 + Math.sin(t * 1.8) * 0.04;
        out.torsoY = -0.14;
        out.headY = -0.22 + Math.sin(t * 1.4) * 0.08;
        out.headX = 0.04 + nod * 0.08;
        out.rightArmX = -1.25 + Math.sin(t * 4.2) * 0.18;
        out.rightArmZ = -0.22 + Math.cos(t * 4.2) * 0.12;
        out.rightForearmX = -0.68 + Math.sin(t * 4.2) * 0.18;
        out.rightHandZ = Math.sin(t * 4.2) * 0.25;
        return;
      }

      if (variant === 'handshake') {
        const shake = Math.sin(t * 4.4);
        const nod = Math.sin(t * 2.4);
        out.torsoX = 0.1 + nod * 0.04;
        out.headX = 0.04 + nod * 0.09;
        out.headY = Math.sin(t * 1.4) * 0.06;
        out.rightArmX = -0.94 + shake * 0.12;
        out.rightArmZ = -0.26;
        out.rightForearmX = -0.34 - shake * 0.1;
        out.leftLegX = -0.07;
        out.rightLegX = 0.06;
        out.leftLowerLegX = 0.08;
        return;
      }

      if (variant === 'bow-salam') {
        const bow = (Math.sin(t * 2.2) + 1) * 0.5;
        out.torsoX = 0.08 + bow * 0.14;
        out.headX = 0.04 + bow * 0.12;
        out.headY = Math.sin(t * 1.1) * 0.08;
        out.leftArmX = -0.72 - bow * 0.16;
        out.rightArmX = -0.72 - bow * 0.16;
        out.leftArmZ = 0.06;
        out.rightArmZ = -0.06;
        out.leftForearmX = -1.22;
        out.rightForearmX = -1.22;
        return;
      }

      if (variant === 'invite-wave') {
        const wave = Math.sin(t * 4.8);
        out.torsoX = 0.1;
        out.torsoY = Math.sin(t * 1.6) * 0.14;
        out.headY = Math.sin(t * 1.6) * 0.18;
        out.headX = Math.sin(t * 3.2) * 0.06;
        out.rightArmX = -1.55 + Math.cos(t * 2.4) * 0.18;
        out.rightArmZ = -0.28 + wave * 0.22;
        out.rightForearmX = -0.75;
        out.rightForearmZ = wave * 0.34;
        out.rightHandZ = wave * 0.25;
        out.leftArmX = -0.64 + Math.sin(t * 2.0) * 0.1;
        out.leftArmZ = 0.48;
        out.leftForearmX = -0.24;
        return;
      }

      if (variant === 'queue-front') {
        const point = (Math.sin(t * 2.0) + 1) * 0.5;
        out.torsoX = 0.05 + point * 0.05;
        out.headY = Math.sin(t * 1.6) * 0.14;
        out.headX = Math.sin(t * 3.0) * 0.06;
        out.rightArmX = -1.06 - point * 0.22;
        out.rightArmZ = -0.1;
        out.rightForearmX = -0.34;
        out.leftArmX = -0.3;
        out.leftForearmX = -0.65;
        return;
      }

      if (variant === 'queue-wait') {
        out.torsoY = Math.sin(t * 1.4) * 0.06;
        out.headY = Math.sin(t * 1.3) * 0.18;
        out.headX = Math.sin(t * 2.2) * 0.04;
        out.rightArmX = -0.5 + Math.sin(t * 1.8) * 0.06;
        out.rightForearmX = -0.92;
        out.leftArmX = -0.48;
        out.leftForearmX = -0.9;
        return;
      }

      if (variant === 'librarian-desk') {
        const stamp = (Math.sin(t * 2.3) + 1) * 0.5;
        out.torsoX = 0.09 + Math.sin(t * 1.4) * 0.03;
        out.torsoY = Math.sin(t * 0.9) * 0.14;
        out.headY = Math.sin(t * 0.9) * 0.18;
        out.headX = 0.06 + Math.sin(t * 2.2) * 0.07;
        out.leftArmX = -0.68;
        out.leftArmZ = 0.08;
        out.leftForearmX = -0.78;
        out.rightArmX = -0.76 - stamp * 0.28;
        out.rightArmZ = -0.1;
        out.rightForearmX = -0.64 + stamp * 0.2;
        out.rightHandX = -stamp * 0.22;
        return;
      }

      if (variant === 'canteen-serve') {
        const serve = (Math.sin(t * 2.2) + 1) * 0.5;
        out.torsoX = 0.08 + Math.sin(t * 1.5) * 0.03;
        out.torsoY = Math.sin(t * 1.1) * 0.16;
        out.headY = Math.sin(t * 1.1) * 0.18;
        out.headX = 0.03 + Math.sin(t * 2.4) * 0.07;
        out.leftArmX = -0.62;
        out.leftArmZ = 0.1;
        out.leftForearmX = -0.72;
        out.rightArmX = -0.82 - serve * 0.3;
        out.rightArmZ = -0.12;
        out.rightForearmX = -0.52 + serve * 0.2;
        return;
      }

      if (variant === 'eat-right' || variant === 'eat-left') {
        const useRight = variant === 'eat-right';
        const lift = (Math.sin(t * 2.1) + 1) * 0.5;
        out.torsoX = 0.08 + Math.sin(t * 1.1) * 0.03;
        out.headX = 0.12 - lift * 0.08;
        out.headY = Math.sin(t * 1.2) * 0.14;
        if (useRight) {
          out.rightArmX = -0.78 - lift * 0.26;
          out.rightForearmX = -0.82 - lift * 0.54;
          out.leftArmX = -0.74;
          out.leftForearmX = -0.64;
        } else {
          out.leftArmX = -0.78 - lift * 0.26;
          out.leftForearmX = -0.82 - lift * 0.54;
          out.rightArmX = -0.74;
          out.rightForearmX = -0.64;
        }
        return;
      }

      // Default 'wave-right': cheerful overhead Indonesian child wave!
      const wave = Math.sin(t * 5.2);
      out.torsoX = 0.04;
      out.torsoZ = wave * 0.05;
      out.headY = Math.sin(t * 2.1) * 0.18;
      out.headZ = wave * 0.06;
      out.rightArmX = -2.05;
      out.rightArmZ = -0.42 + wave * 0.24;
      out.rightForearmX = -0.62;
      out.rightForearmZ = wave * 0.36;
      out.rightHandZ = wave * 0.3;
      out.leftArmX = -0.14;
      out.leftArmZ = 0.12;
      out.leftForearmX = -0.24;
      return;
    }

    case CharacterAnimationState.WALK: {
      if (
        variant === 'pass-trio-1' ||
        variant === 'pass-trio-2' ||
        variant === 'pass-trio-3'
      ) {
        const playerIdx: 0 | 1 | 2 =
          variant === 'pass-trio-1' ? 0 : variant === 'pass-trio-2' ? 1 : 2;
        const pass = computeTrianglePassState(t);
        const jog = Math.sin(t * 5.0 + playerIdx * 1.1);
        const isKicker = pass.fromPlayer === playerIdx;
        const isReceiver = pass.toPlayer === playerIdx;
        const useLeftKick = playerIdx === 1;

        let kickSwing = jog * 0.2;
        let kickKnee = Math.max(0.06, -Math.cos(t * 5.0 + playerIdx * 1.1) * 0.28);

        if (isKicker) {
          if (pass.legPhase < 0.08) {
            const w = pass.legPhase / 0.08;
            kickSwing = 0.36 * w; // wind up kicking leg back
            kickKnee = 0.56 * w;
          } else if (pass.legPhase < 0.2) {
            const s = (pass.legPhase - 0.08) / 0.12;
            kickSwing = THREE.MathUtils.lerp(0.36, -0.6, s); // clean follow-through kick
            kickKnee = THREE.MathUtils.lerp(0.56, 0.08, s);
          } else if (pass.legPhase < 0.34) {
            const r = (pass.legPhase - 0.2) / 0.14;
            kickSwing = THREE.MathUtils.lerp(-0.6, jog * 0.2, r);
            kickKnee = 0.14;
          }
        } else if (isReceiver && pass.legPhase > 0.65) {
          // Cushion / control incoming pass smoothly with receiving foot
          const cushion = Math.sin(((pass.legPhase - 0.65) / 0.35) * Math.PI);
          kickSwing = -0.24 * cushion;
          kickKnee = 0.38 * cushion + 0.08;
        }

        if (useLeftKick) {
          out.leftLegX = kickSwing;
          out.leftLowerLegX = kickKnee;
          out.rightLegX = -jog * 0.18;
          out.rightLowerLegX = Math.max(0.05, Math.cos(t * 5.0 + playerIdx * 1.1) * 0.26);
        } else {
          out.rightLegX = kickSwing;
          out.rightLowerLegX = kickKnee;
          out.leftLegX = -jog * 0.18;
          out.leftLowerLegX = Math.max(0.05, Math.cos(t * 5.0 + playerIdx * 1.1) * 0.26);
        }

        // Turn torso & head gently toward whoever is passing or receiving so all 3 stay visually connected
        let gazeYaw = 0;
        if (isKicker) {
          gazeYaw = -0.22;
        } else if (isReceiver) {
          gazeYaw = 0.2;
        } else {
          gazeYaw = Math.sin(pass.legPhase * Math.PI) * 0.24;
        }

        out.pelvisY = 0.535 + Math.abs(jog) * 0.018;
        out.torsoX = isKicker && pass.legPhase < 0.22 ? 0.12 : 0.08;
        out.torsoY = gazeYaw * 0.45 + jog * 0.08;
        out.headX = 0.15;
        out.headY = gazeYaw * 0.75;
        out.leftArmX = -0.24 + jog * 0.34;
        out.leftArmZ = 0.24;
        out.rightArmX = -0.24 - jog * 0.34;
        out.rightArmZ = -0.24;
        out.leftForearmX = -0.58;
        out.rightForearmX = -0.58;
        return;
      }

      if (variant === 'kick-right' || variant === 'kick-left') {
        // 4.0s soccer cycle synced to soccerBall travel across play court
        const cycle = (t % 4.0) / 4.0;
        const shifted = variant === 'kick-right' ? cycle : (cycle + 0.5) % 1;
        const jog = Math.sin(t * 5.0);

        // Kick strike happens cleanly at shifted in [0.0..0.16]
        let kickSwing = 0;
        let kickKnee = 0;
        if (shifted < 0.06) {
          const w = shifted / 0.06;
          kickSwing = 0.34 * w; // wind up leg back
          kickKnee = 0.55 * w;
        } else if (shifted < 0.16) {
          const s = (shifted - 0.06) / 0.1;
          kickSwing = THREE.MathUtils.lerp(0.34, -0.58, s); // kick through!
          kickKnee = THREE.MathUtils.lerp(0.55, 0.08, s);
        } else if (shifted < 0.28) {
          const r = (shifted - 0.16) / 0.12;
          kickSwing = THREE.MathUtils.lerp(-0.58, jog * 0.24, r);
          kickKnee = 0.15;
        } else {
          kickSwing = jog * 0.24;
          kickKnee = Math.max(0.05, -Math.cos(t * 5.0) * 0.32);
        }

        if (variant === 'kick-right') {
          out.rightLegX = kickSwing;
          out.rightLowerLegX = kickKnee;
          out.leftLegX = -jog * 0.22;
          out.leftLowerLegX = Math.max(0.05, Math.cos(t * 5.0) * 0.3);
        } else {
          out.leftLegX = kickSwing;
          out.leftLowerLegX = kickKnee;
          out.rightLegX = -jog * 0.22;
          out.rightLowerLegX = Math.max(0.05, Math.cos(t * 5.0) * 0.3);
        }

        out.pelvisY = 0.535 + Math.abs(Math.sin(t * 5.0)) * 0.018;
        out.torsoX = 0.09;
        out.torsoY = jog * 0.12;
        out.headX = 0.14;
        out.headY = Math.sin(t * 2.5) * 0.1;
        out.leftArmX = -0.22 + jog * 0.38;
        out.leftArmZ = 0.24;
        out.rightArmX = -0.22 - jog * 0.38;
        out.rightArmZ = -0.24;
        out.leftForearmX = -0.62;
        out.rightForearmX = -0.62;
        return;
      }

      if (variant === 'cheer-watch') {
        const bounce = Math.abs(Math.sin(t * 4.4));
        const track = Math.sin((t / 4.0) * Math.PI * 2);
        out.pelvisY = 0.525 + bounce * 0.025;
        out.leftLegX = -0.14 + Math.sin(t * 4.4) * 0.16;
        out.rightLegX = -0.14 - Math.sin(t * 4.4) * 0.16;
        out.leftLowerLegX = 0.22;
        out.rightLowerLegX = 0.22;
        out.headY = -track * 0.38;
        out.headX = 0.1;
        out.torsoY = -track * 0.12;
        out.rightArmX = -1.25 - bounce * 0.45;
        out.rightArmZ = -0.32;
        out.leftArmX = -1.05 - bounce * 0.35;
        out.leftArmZ = 0.3;
        out.leftForearmX = -0.48;
        out.rightForearmX = -0.48;
        return;
      }

      if (variant === 'return-walk') {
        // 5.2s full library cycle: walk forward to bookcase -> lift & place book -> step smoothly back
        const cycle = (t % 5.2) / 5.2;
        const stepWave = Math.sin(t * 5.6);
        const stepCos = Math.cos(t * 5.6);

        let walkBlend = 0;
        let liftBlend = 0;
        let zOffset = -0.32;

        if (cycle < 0.38) {
          const p = cycle / 0.38;
          zOffset = THREE.MathUtils.lerp(-0.32, 0.24, p);
          walkBlend = Math.sin(p * Math.PI);
        } else if (cycle < 0.65) {
          zOffset = 0.24;
          const p = (cycle - 0.38) / 0.27;
          liftBlend = Math.sin(p * Math.PI);
        } else {
          const p = (cycle - 0.65) / 0.35;
          zOffset = THREE.MathUtils.lerp(0.24, -0.32, p);
          walkBlend = Math.sin(p * Math.PI);
        }

        out.pelvisZ = zOffset;
        out.pelvisY = 0.535 + Math.abs(stepWave) * 0.016 * walkBlend;
        out.leftLegX = stepWave * 0.44 * walkBlend;
        out.rightLegX = -stepWave * 0.44 * walkBlend;
        out.leftLowerLegX = (Math.max(0, -stepCos) * 0.56 + 0.06) * walkBlend;
        out.rightLowerLegX = (Math.max(0, stepCos) * 0.56 + 0.06) * walkBlend;
        out.leftFootX = -out.leftLegX * 0.25;
        out.rightFootX = -out.rightLegX * 0.25;

        out.torsoX = 0.05 + liftBlend * 0.06;
        out.torsoY = -stepWave * 0.08 * walkBlend;
        out.headX = 0.05 - liftBlend * 0.16;

        // Cradling green book & raising smoothly to shelf height
        out.rightArmX = THREE.MathUtils.lerp(-0.62, -1.52, liftBlend);
        out.rightForearmX = THREE.MathUtils.lerp(-0.88, -0.22, liftBlend);
        out.leftArmX = THREE.MathUtils.lerp(-0.56, -1.38, liftBlend);
        out.leftForearmX = THREE.MathUtils.lerp(-0.92, -0.26, liftBlend);
        return;
      }

      // Generic natural walk cycle
      const w = t * 5.2;
      const stride = Math.sin(w);
      const lift = Math.cos(w);
      out.pelvisY = 0.535 + Math.abs(stride) * 0.018;
      out.torsoX = 0.05;
      out.torsoY = -stride * 0.08;
      out.headX = 0.03;
      out.neckX = -0.03;
      out.leftLegX = stride * 0.46;
      out.rightLegX = -stride * 0.46;
      out.leftLowerLegX = Math.max(0.04, -lift * 0.55);
      out.rightLowerLegX = Math.max(0.04, lift * 0.55);
      out.leftFootX = -stride * 0.18;
      out.rightFootX = stride * 0.18;
      out.rightArmX = stride * 0.38;
      out.leftArmX = -stride * 0.38;
      out.leftForearmX = -0.28;
      out.rightForearmX = -0.28;
      return;
    }

    case CharacterAnimationState.SWEEP: {
      // Rhythmic two-handed horizontal sweep keeping broom bristles smoothly across floor (y = 0)
      const sweep = Math.sin(t * 3.2);
      const push = Math.cos(t * 3.2);
      out.pelvisY = 0.526;
      out.leftLegX = -0.14 - sweep * 0.05;
      out.rightLegX = 0.08 + sweep * 0.05;
      out.leftLowerLegX = 0.16;
      out.rightLowerLegX = 0.12;
      out.torsoX = 0.2;
      out.torsoY = sweep * 0.28;
      out.headX = 0.28 + push * 0.04;
      out.headY = sweep * 0.16;
      out.rightArmX = -0.68 + push * 0.1;
      out.rightArmZ = -0.2 + sweep * 0.16;
      out.rightForearmX = -0.52 - push * 0.1;
      out.rightHandY = sweep * 0.2;
      out.leftArmX = -0.96 + push * 0.1;
      out.leftArmZ = 0.22 + sweep * 0.14;
      out.leftForearmX = -0.44 - push * 0.1;
      return;
    }

    case CharacterAnimationState.WATER: {
      // Both hands hold & sweep watering can, tilting wrists clearly to pour water over flowers
      const cycle = (t % 3.6) / 3.6;
      const sway = Math.sin(t * 2.1);
      // Lift up smoothly, hold pour tilt for middle 55% of cycle, then recover upright
      const pour = cycle > 0.15 && cycle < 0.78 ? Math.sin(((cycle - 0.15) / 0.63) * Math.PI) : 0;

      out.pelvisY = 0.528;
      out.leftLegX = -0.07;
      out.rightLegX = 0.07;
      out.leftLowerLegX = 0.09;
      out.rightLowerLegX = 0.06;
      out.torsoX = 0.14 + pour * 0.08;
      out.torsoY = sway * 0.24;
      out.headX = 0.2 + pour * 0.06;
      out.headY = sway * 0.16;

      // Both arms grip watering can together in front of torso
      out.rightArmX = -0.82 - pour * 0.22;
      out.rightArmZ = -0.06 + sway * 0.1;
      out.rightForearmX = -0.44 + pour * 0.12;
      out.rightHandX = pour * 0.42;

      out.leftArmX = -0.86 - pour * 0.2;
      out.leftArmZ = 0.34 + sway * 0.08;
      out.leftForearmX = -0.54 + pour * 0.1;
      out.leftHandX = pour * 0.36;
      return;
    }

    case CharacterAnimationState.HELP: {
      // 4.4s synced pick-up -> lift -> hand-to-hand offer -> friend receive -> return
      const phase = (t % 4.4) / 4.4;

      if (variant === 'shelf-beneficiary') {
        const reach =
          phase > 0.3 && phase < 0.78 ? Math.sin(((phase - 0.3) / 0.48) * Math.PI) : 0;
        const cradle =
          phase > 0.54 && phase < 0.86 ? Math.sin(((phase - 0.54) / 0.32) * Math.PI) : 0;

        out.torsoX = 0.06 + reach * 0.12;
        out.headX = -0.08 + reach * 0.16;
        out.headY = Math.sin(t * 1.4) * 0.06;
        out.leftArmX = -0.48 - reach * 0.64;
        out.rightArmX = -0.48 - reach * 0.64;
        out.leftArmZ = 0.1;
        out.rightArmZ = -0.1;
        out.leftForearmX = -0.55 + reach * 0.2 - cradle * 0.55;
        out.rightForearmX = -0.55 + reach * 0.2 - cradle * 0.55;
        return;
      }

      // 'shelf-helper': bends down cleanly at phase 0.08..0.34 -> lifts up & turns to friend at 0.36..0.72
      let bend = 0;
      let turnToFriend = 0;
      let raiseBook = 0;
      if (phase < 0.32) {
        bend = Math.sin((phase / 0.32) * Math.PI);
      } else if (phase < 0.78) {
        const p = (phase - 0.32) / 0.46;
        turnToFriend = Math.sin(p * Math.PI);
        raiseBook = Math.sin(p * Math.PI);
      }

      out.pelvisY = 0.535 - bend * 0.09;
      out.leftLegX = -bend * 0.42;
      out.rightLegX = -bend * 0.36;
      out.leftLowerLegX = bend * 0.76;
      out.rightLowerLegX = bend * 0.66;

      out.torsoX = 0.08 + bend * 0.44 + turnToFriend * 0.08;
      out.torsoY = turnToFriend * 0.56;
      out.headX = 0.06 + bend * 0.16 - raiseBook * 0.08;
      out.headY = turnToFriend * 0.36;

      out.rightArmX = -0.78 - bend * 0.45 - raiseBook * 0.48;
      out.rightArmZ = -0.06 - turnToFriend * 0.12;
      out.rightForearmX = -0.44 + raiseBook * 0.18;

      out.leftArmX = -0.46 - bend * 0.65 - raiseBook * 0.54;
      out.leftArmZ = 0.12;
      out.leftForearmX = -0.48 + raiseBook * 0.16;
      return;
    }

    case CharacterAnimationState.READ: {
      // Seated reading with periodic smooth page-turn sweep synchronized with turningPage leaf
      const cycle = (t % 4.2) / 4.2;
      const scan = Math.sin(t * 1.45);
      const turn = cycle > 0.2 && cycle < 0.68 ? Math.sin(((cycle - 0.2) / 0.48) * Math.PI) : 0;
      const swipeLeft = cycle > 0.2 && cycle < 0.68 ? Math.cos(((cycle - 0.2) / 0.48) * Math.PI) : -1;

      out.torsoX += Math.sin(t * 1.5) * 0.03;
      out.headX = (posture === 'bersila' ? 0.28 : 0.26) + Math.sin(t * 1.8) * 0.03;
      out.headY =
        (variant === 'rug-left' ? -0.14 : variant === 'rug-right' ? 0.14 : 0) + scan * 0.14;

      if (variant === 'rug-right') {
        out.leftArmX = -0.84 - turn * 0.24;
        out.leftArmZ = 0.06 + turn * 0.14 * swipeLeft;
        out.leftForearmX = -0.38 - turn * 0.14;
        out.leftHandZ = turn * 0.22;
        out.rightArmX = -0.66;
        out.rightForearmX = -0.48;
      } else {
        out.rightArmX = -0.82 - turn * 0.28;
        out.rightArmZ = -0.1 + turn * 0.28 * -swipeLeft;
        out.rightForearmX = -0.56 + turn * 0.22;
        out.rightHandZ = -turn * 0.26;
        out.leftArmX = -0.78;
        out.leftForearmX = -0.54;
      }
      return;
    }

    case CharacterAnimationState.SHARE: {
      const phase = (t % 4.4) / 4.4;
      const { blendToB } = computePropTransferStage(phase);
      const extend = Math.sin(phase * Math.PI);

      if (variant === 'pencil-giver') {
        out.torsoX = 0.04 + extend * 0.1;
        out.torsoY = blendToB * 0.16;
        out.headX = 0.1 + Math.sin(t * 2.0) * 0.04;
        out.headY = 0.18 + extend * 0.16;
        out.leftArmX = -0.72 - extend * 0.36;
        out.leftArmZ = 0.14 + extend * 0.3;
        out.leftForearmX = -0.58 + extend * 0.34;
        out.rightArmX = -0.68;
        out.rightForearmX = -0.74;
        return;
      }

      if (variant === 'pencil-receiver') {
        out.torsoX = 0.04 + extend * 0.1;
        out.torsoY = -extend * 0.14;
        out.headX = 0.1 + Math.sin(t * 2.2) * 0.05;
        out.headY = -0.18 - extend * 0.14;
        out.rightArmX = -0.7 - extend * 0.36;
        out.rightArmZ = -0.12 - extend * 0.3;
        out.rightForearmX = -0.62 + extend * 0.36 - blendToB * 0.45;
        out.leftArmX = -0.68;
        out.leftForearmX = -0.74;
        return;
      }

      if (variant === 'tray-giver') {
        out.torsoX = 0.04 + extend * 0.12;
        out.headX = 0.06 + Math.sin(t * 2.2) * 0.06;
        out.rightArmX = -0.78 - extend * 0.3;
        out.leftArmX = -0.78 - extend * 0.3;
        out.rightForearmX = -0.62 + extend * 0.32;
        out.leftForearmX = -0.62 + extend * 0.32;
        return;
      }

      // 'tray-receiver'
      out.torsoX = 0.04 + extend * 0.12;
      out.headX = 0.06 + Math.sin(t * 2.2 + 0.5) * 0.07;
      out.rightArmX = -0.72 - extend * 0.32;
      out.leftArmX = -0.72 - extend * 0.32;
      out.rightForearmX = -0.66 + extend * 0.34 - blendToB * 0.25;
      out.leftForearmX = -0.66 + extend * 0.34 - blendToB * 0.25;
      return;
    }

    case CharacterAnimationState.CLEAN: {
      const phase = (t % 4.6) / 4.6;
      if (variant === 'bin-dispose') {
        // Lift plastic bottle cleanly over Anorganik bin & tilt to drop, then glance warmly at friend
        const drop = phase < 0.55 ? Math.sin((phase / 0.55) * Math.PI) : 0;
        const glance = phase >= 0.55 ? Math.sin(((phase - 0.55) / 0.45) * Math.PI) : 0;
        out.torsoX = 0.08 + drop * 0.14;
        out.torsoY = glance * 0.28;
        out.headX = 0.1 + drop * 0.08;
        out.headY = glance * 0.36;
        out.rightArmX = -0.76 - drop * 0.48;
        out.rightForearmX = -0.44 + drop * 0.24;
        out.rightHandX = drop * 0.42;
        out.leftArmX = -0.22;
        out.leftForearmX = -0.36;
        return;
      }

      // 'crouch-pickup': stands -> squats deep -> reaches down to grass -> stands & turns to bin
      let squat = 0;
      let toss = 0;
      if (phase < 0.48) {
        squat = Math.sin((phase / 0.48) * Math.PI);
      } else if (phase < 0.85) {
        toss = Math.sin(((phase - 0.48) / 0.37) * Math.PI);
      }

      out.pelvisY = 0.535 - squat * 0.135;
      out.leftLegX = -squat * 0.78;
      out.leftLowerLegX = squat * 1.28;
      out.rightLegX = -squat * 0.66;
      out.rightLowerLegX = squat * 1.08;

      out.torsoX = 0.12 + squat * 0.48 + toss * 0.08;
      out.torsoY = -toss * 0.42;
      out.headX = 0.14 + squat * 0.08;
      out.headY = -toss * 0.26;

      out.rightArmX = -0.42 - squat * 0.72 - toss * 0.72;
      out.rightForearmX = -0.34 + squat * 0.24;
      out.leftArmX = -0.38 - squat * 0.28 - toss * 0.64;
      out.leftForearmX = -0.35;
      return;
    }

    case CharacterAnimationState.STUDY: {
      // Group discussion: alternating pointing to book + turning head to friends + nodding response
      const cycle = (t % 4.0) / 4.0;
      const pointTap = Math.sin(t * 4.2);
      const lookTurn = Math.sin((t / 4.0) * Math.PI * 2);

      if (variant === 'pointer') {
        const activePoint = cycle < 0.6 ? Math.sin((cycle / 0.6) * Math.PI) : 0;
        out.torsoX = 0.08 + activePoint * 0.08;
        out.torsoY = 0.12 + lookTurn * 0.1;
        out.headX = 0.18 + pointTap * 0.04;
        out.headY = 0.22 + lookTurn * 0.22;
        out.leftArmX = -0.84 - activePoint * 0.3 + pointTap * 0.08 * activePoint;
        out.leftArmZ = 0.2 + activePoint * 0.14;
        out.leftForearmX = -0.58 + activePoint * 0.24;
        out.rightArmX = -0.76;
        out.rightForearmX = -0.68;
        return;
      }

      if (variant === 'listener-a') {
        const respond = cycle >= 0.45 && cycle < 0.9 ? Math.sin(((cycle - 0.45) / 0.45) * Math.PI) : 0;
        out.torsoX = 0.08 + respond * 0.08;
        out.torsoY = -0.14 + lookTurn * 0.08;
        out.headX = 0.16 + Math.sin(t * 3.8) * 0.1 * respond;
        out.headY = -0.3 + lookTurn * 0.18;
        out.rightArmX = -0.82 - respond * 0.28;
        out.rightArmZ = -0.08 - respond * 0.12;
        out.rightForearmX = -0.66 + respond * 0.26;
        out.leftArmX = -0.82;
        out.leftForearmX = -0.68;
        return;
      }

      // 'listener-b' standing leaning kindly beside desk
      const chimeIn = cycle >= 0.55 || cycle < 0.15 ? 1 : 0;
      out.torsoX = 0.18 + Math.sin(t * 2.2) * 0.04;
      out.torsoY = lookTurn * 0.14;
      out.headX = 0.18 + Math.sin(t * 3.6) * 0.08 * chimeIn;
      out.headY = -0.14 + lookTurn * 0.22;
      out.rightArmX = -0.78 - chimeIn * 0.22;
      out.rightArmZ = -0.14;
      out.rightForearmX = -0.46 + chimeIn * 0.16;
      out.leftArmX = -0.78;
      out.leftForearmX = -0.48;
      return;
    }
  }
}

/**
 * Applies interpolated joint angles cleanly to the Character -> Pelvis -> Torso / Hips hierarchy.
 */
function applyPoseToRig(rig: StudentRig, pose: JointAngles): void {
  rig.pelvis.position.set(0, pose.pelvisY, pose.pelvisZ);
  rig.pelvis.rotation.set(0, pose.pelvisRotY, 0);

  // Torso is a child of Pelvis at +0.048m waist pivot
  rig.torso.position.set(0, TORSO_OFFSET_Y, 0);
  rig.torso.rotation.set(pose.torsoX, pose.torsoY, pose.torsoZ);

  rig.neck.rotation.set(pose.neckX, pose.neckY, 0);
  rig.head.rotation.set(pose.headX, pose.headY, pose.headZ);

  // Left & Right Hip pivots remain anchored at Pelvis local sockets
  rig.leftHip.position.set(-0.054, 0, 0);
  rig.rightHip.position.set(0.054, 0, 0);

  rig.leftLeg.rotation.set(pose.leftLegX, pose.leftLegY, 0);
  rig.leftLowerLeg.rotation.set(pose.leftLowerLegX, 0, pose.leftLowerLegZ);
  rig.leftFoot.rotation.set(pose.leftFootX, 0, 0);

  rig.rightLeg.rotation.set(pose.rightLegX, pose.rightLegY, 0);
  rig.rightLowerLeg.rotation.set(pose.rightLowerLegX, 0, pose.rightLowerLegZ);
  rig.rightFoot.rotation.set(pose.rightFootX, 0, 0);

  rig.leftArm.rotation.set(pose.leftArmX, pose.leftArmY, pose.leftArmZ);
  rig.leftForearm.rotation.set(pose.leftForearmX, 0, pose.leftForearmZ);
  rig.leftHand.rotation.set(pose.leftHandX, 0, pose.leftHandZ);

  rig.rightArm.rotation.set(pose.rightArmX, pose.rightArmY, pose.rightArmZ);
  rig.rightForearm.rotation.set(pose.rightForearmX, 0, pose.rightForearmZ);
  rig.rightHand.rotation.set(pose.rightHandX, pose.rightHandY, pose.rightHandZ);
}

/**
 * Creates an independent procedural animation controller for an individual child character.
 */
export function createCharacterAnimationController(
  id: string,
  rig: StudentRig,
  config: CharacterAnimationConfig,
): AnimatedCharacterController {
  const posture = config.basePosture ?? 'standing';
  const initialState = activityToAnimationState(config.activity);
  const initialPhase = config.phaseOffsetSeconds ?? 0;

  const currentPose = createBasePose(posture);
  const targetPose = createBasePose(posture);
  computeStateTargetPose(initialState, config, initialPhase, targetPose);
  Object.assign(currentPose, targetPose);
  applyPoseToRig(rig, currentPose);

  const controller: AnimatedCharacterController = {
    id,
    rig,
    config,
    state: initialState,
    time: initialPhase,
    toggleTimer: 0,
    inIdleSubPhase: false,
    isFirstFrame: true,
    currentPose,
    targetPose,
    setState: (nextState: CharacterAnimationState) => {
      controller.state = nextState;
    },
    getActivityType: () => STATE_TO_ACTIVITY[controller.state],
    getClipName: () => resolveClipNameForActivity(controller.state),
  };

  return controller;
}

/**
 * Updates an individual character's procedural skeletal animation smoothly for the given deltaTime.
 * Controls head, neck, torso, upper arms, forearms, hands, thighs, lower legs, and feet without joint conflicts.
 */
export function updateCharacterAnimation(
  character: AnimatedCharacterController,
  deltaTime: number,
): void {
  const dt = Math.max(0, Math.min(deltaTime, 0.35));
  character.time += dt;

  // Optional smooth periodic transition between IDLE and primary activity for ambient waiting actors
  const toggleInterval = character.config.idleToggleInterval ?? 0;
  if (toggleInterval > 0) {
    character.toggleTimer += dt;
    if (character.toggleTimer >= toggleInterval) {
      character.toggleTimer = 0;
      character.inIdleSubPhase = !character.inIdleSubPhase;
      character.setState(
        character.inIdleSubPhase
          ? CharacterAnimationState.IDLE
          : activityToAnimationState(character.config.activity),
      );
    }
  }

  computeStateTargetPose(character.state, character.config, character.time, character.targetPose);

  // Smooth exponential lerp across every joint so state transitions never snap
  const blendSpeed = character.isFirstFrame ? 100 : 9.5;
  character.isFirstFrame = false;

  const cur = character.currentPose;
  const tgt = character.targetPose;
  cur.pelvisY = lerpJointAngle(cur.pelvisY, tgt.pelvisY, blendSpeed, dt);
  cur.pelvisZ = lerpJointAngle(cur.pelvisZ, tgt.pelvisZ, blendSpeed, dt);
  cur.pelvisRotY = lerpJointAngle(cur.pelvisRotY, tgt.pelvisRotY, blendSpeed, dt);
  cur.torsoX = lerpJointAngle(cur.torsoX, tgt.torsoX, blendSpeed, dt);
  cur.torsoY = lerpJointAngle(cur.torsoY, tgt.torsoY, blendSpeed, dt);
  cur.torsoZ = lerpJointAngle(cur.torsoZ, tgt.torsoZ, blendSpeed, dt);
  cur.neckX = lerpJointAngle(cur.neckX, tgt.neckX, blendSpeed, dt);
  cur.neckY = lerpJointAngle(cur.neckY, tgt.neckY, blendSpeed, dt);
  cur.headX = lerpJointAngle(cur.headX, tgt.headX, blendSpeed, dt);
  cur.headY = lerpJointAngle(cur.headY, tgt.headY, blendSpeed, dt);
  cur.headZ = lerpJointAngle(cur.headZ, tgt.headZ, blendSpeed, dt);

  cur.leftArmX = lerpJointAngle(cur.leftArmX, tgt.leftArmX, blendSpeed, dt);
  cur.leftArmY = lerpJointAngle(cur.leftArmY, tgt.leftArmY, blendSpeed, dt);
  cur.leftArmZ = lerpJointAngle(cur.leftArmZ, tgt.leftArmZ, blendSpeed, dt);
  cur.leftForearmX = lerpJointAngle(cur.leftForearmX, tgt.leftForearmX, blendSpeed, dt);
  cur.leftForearmZ = lerpJointAngle(cur.leftForearmZ, tgt.leftForearmZ, blendSpeed, dt);
  cur.leftHandX = lerpJointAngle(cur.leftHandX, tgt.leftHandX, blendSpeed, dt);
  cur.leftHandZ = lerpJointAngle(cur.leftHandZ, tgt.leftHandZ, blendSpeed, dt);

  cur.rightArmX = lerpJointAngle(cur.rightArmX, tgt.rightArmX, blendSpeed, dt);
  cur.rightArmY = lerpJointAngle(cur.rightArmY, tgt.rightArmY, blendSpeed, dt);
  cur.rightArmZ = lerpJointAngle(cur.rightArmZ, tgt.rightArmZ, blendSpeed, dt);
  cur.rightForearmX = lerpJointAngle(cur.rightForearmX, tgt.rightForearmX, blendSpeed, dt);
  cur.rightForearmZ = lerpJointAngle(cur.rightForearmZ, tgt.rightForearmZ, blendSpeed, dt);
  cur.rightHandX = lerpJointAngle(cur.rightHandX, tgt.rightHandX, blendSpeed, dt);
  cur.rightHandY = lerpJointAngle(cur.rightHandY, tgt.rightHandY, blendSpeed, dt);
  cur.rightHandZ = lerpJointAngle(cur.rightHandZ, tgt.rightHandZ, blendSpeed, dt);

  cur.leftLegX = lerpJointAngle(cur.leftLegX, tgt.leftLegX, blendSpeed, dt);
  cur.leftLegY = lerpJointAngle(cur.leftLegY, tgt.leftLegY, blendSpeed, dt);
  cur.leftLowerLegX = lerpJointAngle(cur.leftLowerLegX, tgt.leftLowerLegX, blendSpeed, dt);
  cur.leftLowerLegZ = lerpJointAngle(cur.leftLowerLegZ, tgt.leftLowerLegZ, blendSpeed, dt);
  cur.leftFootX = lerpJointAngle(cur.leftFootX, tgt.leftFootX, blendSpeed, dt);

  cur.rightLegX = lerpJointAngle(cur.rightLegX, tgt.rightLegX, blendSpeed, dt);
  cur.rightLegY = lerpJointAngle(cur.rightLegY, tgt.rightLegY, blendSpeed, dt);
  cur.rightLowerLegX = lerpJointAngle(cur.rightLowerLegX, tgt.rightLowerLegX, blendSpeed, dt);
  cur.rightLowerLegZ = lerpJointAngle(cur.rightLowerLegZ, tgt.rightLowerLegZ, blendSpeed, dt);
  cur.rightFootX = lerpJointAngle(cur.rightFootX, tgt.rightFootX, blendSpeed, dt);

  applyPoseToRig(character.rig, cur);
}
