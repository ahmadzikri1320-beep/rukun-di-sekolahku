import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SchoolMaterials } from './materials';

export type StudentGender = 'boy' | 'girl';
export type CharacterRole = 'student' | 'librarian' | 'canteen-staff';
export type HairStyle =
  | 'short-parted'
  | 'wavy-crop'
  | 'spiky-tuft'
  | 'curly-mop'
  | 'side-sweep'
  | 'neat-bob'
  | 'twin-pigtails'
  | 'ponytail'
  | 'twin-buns'
  | 'braided-tails'
  | 'hijab';

export type FaceExpression =
  | 'happy'
  | 'warm-smile'
  | 'excited'
  | 'focused'
  | 'surprised'
  | 'mild-sad'
  | 'calm'
  | 'encouraging';

export type FaceShape = 'round' | 'oval' | 'chubby';
export type StudentAccessory = 'none' | 'glasses' | 'hairclip' | 'headband' | 'watch';

export interface StudentAppearance {
  id: string;
  role?: CharacterRole;
  gender: StudentGender;
  skinTone: number;
  hairColor: number;
  hairStyle: HairStyle;
  expression: FaceExpression;
  faceShape?: FaceShape;
  hijabColor?: number;
  backpackColor?: number;
  accessory?: StudentAccessory;
  accessoryColor?: number;
  scale?: number;
  longSleeves?: boolean;
  longSkirt?: boolean;
  longPants?: boolean;
  culotteSkirtPants?: boolean;
}

export interface StudentRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  leftHand: THREE.Group;
  rightShoulder: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  rightHand: THREE.Group;
  leftHip: THREE.Group;
  leftLeg: THREE.Group;
  leftLowerLeg: THREE.Group;
  leftFoot: THREE.Group;
  rightHip: THREE.Group;
  rightLeg: THREE.Group;
  rightLowerLeg: THREE.Group;
  rightFoot: THREE.Group;
  // Semantic & animation compatibility aliases
  characterRoot: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftUpperArm: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightUpperArm: THREE.Group;
  rightElbowPivot: THREE.Group;
  leftHipPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightHipPivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftElbow: THREE.Group;
  leftWrist: THREE.Group;
  rightElbow: THREE.Group;
  rightWrist: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  leftHandAnchor: THREE.Group;
  rightHandAnchor: THREE.Group;
  skeleton: THREE.Skeleton;
  bones: THREE.Group[];
  disposeMaterials: () => void;
}

/**
 * Cute stylized 7-8yo child head geometry: rounded chubby cheeks, soft jawline/chin,
 * gentle orbital eye hollows, cute button nose, and slight upper brow cushion (not a plain sphere).
 */
function buildSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.128, 34, 26);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y / 0.128;
    const nz = v.z / 0.128;

    // Friendly slightly wide child cranium
    let x = v.x * 1.02;
    let y = v.y * 0.99;
    let z = v.z * 0.98;

    // Tapered soft rounded chin & gentle chubby lower cheeks
    if (ny < 0.0) {
      const jawFactor = Math.min(1, Math.abs(ny));
      x *= 1 - jawFactor * 0.14;
      if (nz > 0) {
        z += jawFactor * 0.008 * nz;
      }
      if (ny < -0.62) {
        y -= (Math.abs(ny) - 0.62) * 0.012;
      }
    }

    if (nz > 0.28) {
      // Gentle eye socket cushion around (±0.045, 0.01, +z)
      const leftEyeDist = Math.hypot(x + 0.045, y - 0.01);
      const rightEyeDist = Math.hypot(x - 0.045, y - 0.01);
      const eyeDist = Math.min(leftEyeDist, rightEyeDist);
      if (eyeDist < 0.032) {
        const recess = Math.cos((eyeDist / 0.032) * (Math.PI / 2)) * 0.0065;
        z -= recess;
      }

      // Soft rounded apple cheeks
      const leftCheekDist = Math.hypot(x + 0.058, y + 0.025);
      const rightCheekDist = Math.hypot(x - 0.058, y + 0.025);
      const cheekDist = Math.min(leftCheekDist, rightCheekDist);
      if (cheekDist < 0.046) {
        const puff = Math.cos((cheekDist / 0.046) * (Math.PI / 2)) * 0.0095;
        z += puff;
        x += Math.sign(x) * puff * 0.35;
      }

      // Cute small stylized button nose
      const noseDist = Math.hypot(x, y + 0.01);
      if (noseDist < 0.019) {
        const nFactor = Math.cos((noseDist / 0.019) * (Math.PI / 2));
        z += nFactor * 0.0135;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Cute compact stylized child shirt geometry in pelvis local space (y: 0.00 .. 0.355),
 * smoothly skinned across PelvisBone (0) and TorsoBone (1).
 */
function buildSkinnedTorsoGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.104, 0.0),
    new THREE.Vector2(0.108, 0.044),
    new THREE.Vector2(0.11, 0.088),
    new THREE.Vector2(0.108, 0.148),
    new THREE.Vector2(0.116, 0.245),
    new THREE.Vector2(0.12, 0.305),
    new THREE.Vector2(0.092, 0.338),
    new THREE.Vector2(0.048, 0.352),
    new THREE.Vector2(0.0, 0.355),
  ];
  const geo = new THREE.LatheGeometry(profile, 28);
  geo.scale(1.06, 1.0, 0.78);

  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    if (v.y > 0.04 && v.y < 0.18) {
      const angle = Math.atan2(v.z, v.x);
      const fade = 1 - Math.abs(v.y - 0.1) / 0.08;
      const ripple = Math.sin(angle * 7 + v.y * 13) * 0.003 * Math.max(0, fade);
      const len = Math.hypot(v.x, v.z);
      if (len > 0.01) {
        v.x += (v.x / len) * ripple;
        v.z += (v.z / len) * ripple;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    const t = THREE.MathUtils.clamp((v.y - 0.03) / 0.12, 0, 1);
    const wTorso = t * t * (3 - 2 * t);
    const wPelvis = 1 - wTorso;
    skinIndices.push(0, 1, 0, 0);
    skinWeights.push(wPelvis, wTorso, 0, 0);
  }

  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.computeVertexNormals();
  return geo;
}

function buildCollarLapelGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.048, -0.014);
  shape.lineTo(0.04, -0.048);
  shape.lineTo(0.002, -0.022);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function buildTieBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.01, 0.0);
  shape.lineTo(0.01, 0.0);
  shape.lineTo(0.018, -0.095);
  shape.lineTo(0.0, -0.118);
  shape.lineTo(-0.018, -0.095);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0055,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function buildTieKnotGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.015, 0.011);
  shape.lineTo(0.015, 0.011);
  shape.lineTo(0.01, -0.014);
  shape.lineTo(-0.01, -0.014);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.009,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function buildPocketGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.02, 0.021);
  shape.lineTo(0.02, 0.021);
  shape.lineTo(0.02, -0.014);
  shape.quadraticCurveTo(0.0, -0.028, -0.02, -0.014);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0045,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.0018,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function buildPlacketGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.012, 0.115);
  shape.lineTo(0.012, 0.115);
  shape.lineTo(0.012, -0.115);
  shape.lineTo(-0.012, -0.115);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0045,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function buildPleatedSkirtGeometry(
  height = 0.242,
  botR = 0.172,
  pleatCount = 16,
  pleatMax = 0.009,
): THREE.BufferGeometry {
  const radialSegs = 48;
  const heightSegs = 10;
  const topR = 0.114;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let h = 0; h <= heightSegs; h++) {
    const t = h / heightSegs;
    const y = 0.048 - t * height;
    const baseR = THREE.MathUtils.lerp(topR, botR, Math.pow(t, 0.84));
    const pleatAmp = pleatMax * Math.max(0, t - 0.08);

    for (let r = 0; r <= radialSegs; r++) {
      const u = r / radialSegs;
      const theta = u * Math.PI * 2;
      const pleat = Math.sin(theta * pleatCount) * pleatAmp;
      const radius = baseR + pleat;
      const x = Math.cos(theta) * radius * 1.05;
      const z = Math.sin(theta) * radius * 0.84;

      positions.push(x, y, z);
      uvs.push(u * 2, 1 - t);
    }
  }

  const rowStride = radialSegs + 1;
  for (let h = 0; h < heightSegs; h++) {
    for (let r = 0; r < radialSegs; r++) {
      const a = h * rowStride + r;
      const b = a + rowStride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Long pleated Indonesian SD skirt (rok panjang) in pelvis local space (y: +0.048 .. -0.407),
 * skinned across [PelvisBone(0), LeftThighBone(1), RightThighBone(2), LeftShinBone(3), RightShinBone(4)]
 * so it drapes cleanly during standing, walking, kicking, crouching, seated-chair, and bersila poses.
 */
function buildSkinnedLongSkirtGeometry(): THREE.BufferGeometry {
  const height = 0.455;
  const topR = 0.114;
  const botR = 0.184;
  const pleatCount = 16;
  const pleatMax = 0.0085;
  const radialSegs = 48;
  const heightSegs = 14;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const smoothstep = (edge0: number, edge1: number, x: number): number => {
    const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  for (let h = 0; h <= heightSegs; h++) {
    const t = h / heightSegs;
    const y = 0.048 - t * height;
    const baseR = THREE.MathUtils.lerp(topR, botR, Math.pow(t, 0.82));
    const pleatAmp = pleatMax * Math.max(0, t - 0.06);

    const wPelvis = 1 - smoothstep(0.01, -0.09, y);
    const legBudget = 1 - wPelvis;
    const shinMix = smoothstep(-0.17, -0.29, y);
    const thighMix = 1 - shinMix;

    for (let r = 0; r <= radialSegs; r++) {
      const u = r / radialSegs;
      const theta = u * Math.PI * 2;
      const pleat = Math.sin(theta * pleatCount) * pleatAmp;
      const radius = baseR + pleat;
      const x = Math.cos(theta) * radius * 1.07;
      const z = Math.sin(theta) * radius * 0.88;

      positions.push(x, y, z);
      uvs.push(u * 2, 1 - t);

      const rightFrac = smoothstep(-0.048, 0.048, x);
      const leftFrac = 1 - rightFrac;

      // Pelvis (0) and Shins (3,4) never overlap vertically (-0.09 > -0.17), so <= 4 weights are active
      const candidates: Array<[number, number]> = [
        [0, wPelvis],
        [1, legBudget * thighMix * leftFrac],
        [2, legBudget * thighMix * rightFrac],
        [3, legBudget * shinMix * leftFrac],
        [4, legBudget * shinMix * rightFrac],
      ];
      candidates.sort((a, b) => b[1] - a[1]);
      const top4 = candidates.slice(0, 4);
      const sum = top4.reduce((acc, [, w]) => acc + w, 0) || 1;
      skinIndices.push(top4[0][0], top4[1][0], top4[2][0], top4[3][0]);
      skinWeights.push(top4[0][1] / sum, top4[1][1] / sum, top4[2][1] / sum, top4[3][1] / sum);
    }
  }

  const rowStride = radialSegs + 1;
  for (let h = 0; h < heightSegs; h++) {
    for (let r = 0; r < radialSegs; r++) {
      const a = h * rowStride + r;
      const b = a + rowStride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildContouredLimb(points: Array<[number, number]>, segments = 16): THREE.BufferGeometry {
  const vecs = points.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedPalmGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.025, 14, 12);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.96;
    v.y *= 1.12;
    v.z *= 0.56;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedShoeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.043, 18, 14);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.z *= 1.66;
    if (v.z > 0) {
      v.z *= 1.12;
      v.x *= 1.0 - (v.z / 0.09) * 0.08;
      if (v.y > 0.005) {
        v.y *= 0.78;
      }
    } else {
      v.x *= 0.88;
    }
    v.y *= 0.78;
    if (v.y < -0.014) {
      v.y = -0.014;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

const sharedGeometries = (() => {
  const head = buildSculptedHeadGeometry();
  const ear = new THREE.SphereGeometry(0.023, 12, 10);
  const earInner = new THREE.SphereGeometry(0.0125, 8, 8);
  const eyeball = new THREE.SphereGeometry(0.021, 16, 14);
  const eyeHighlight = new THREE.SphereGeometry(0.0055, 8, 8);
  const eyeHighlightSmall = new THREE.SphereGeometry(0.0032, 6, 6);
  const upperEyelid = new THREE.TorusGeometry(0.0215, 0.003, 6, 14, Math.PI * 0.88);
  const brow = new THREE.CapsuleGeometry(0.0042, 0.025, 4, 8);
  const blush = new THREE.SphereGeometry(0.018, 10, 8);
  blush.scale(1.25, 0.75, 0.35);

  const neck = buildContouredLimb([
    [0.046, -0.01],
    [0.042, 0.016],
    [0.039, 0.042],
    [0.04, 0.064],
  ]);

  const torso = buildSkinnedTorsoGeometry();
  const collarLapel = buildCollarLapelGeometry();
  const collarStand = new THREE.CylinderGeometry(0.05, 0.055, 0.025, 20, 1, true);
  const placket = buildPlacketGeometry();
  const button = new THREE.CylinderGeometry(0.0048, 0.0048, 0.0045, 10);
  const tieKnot = buildTieKnotGeometry();
  const tieBlade = buildTieBladeGeometry();
  const pocket = buildPocketGeometry();
  const badge = new THREE.PlaneGeometry(0.024, 0.024);

  const pelvisBase = buildContouredLimb(
    [
      [0.0, -0.022],
      [0.106, -0.012],
      [0.114, 0.03],
      [0.108, 0.064],
      [0.0, 0.064],
    ],
    22,
  );
  pelvisBase.scale(1.06, 1, 0.78);

  const belt = new THREE.CylinderGeometry(0.112, 0.112, 0.026, 22);
  belt.scale(1.06, 1, 0.79);
  const buckle = new RoundedBoxGeometry(0.034, 0.03, 0.012, 2, 0.004);

  const skirt = buildPleatedSkirtGeometry();
  const longSkirt = buildSkinnedLongSkirtGeometry();
  const culotteOverskirt = buildPleatedSkirtGeometry(0.32, 0.168, 12, 0.007);
  const shortsLeg = buildContouredLimb([
    [0.06, -0.145],
    [0.063, -0.134],
    [0.062, -0.07],
    [0.064, 0.0],
    [0.057, 0.032],
  ]);

  // Cute chubby stylized Arm segments + spherical joints (UpperArm 0.172, Forearm 0.153)
  const sleeve = buildContouredLimb([
    [0.049, -0.102],
    [0.048, -0.045],
    [0.044, 0.0],
    [0.024, 0.03],
    [0.0, 0.034],
  ]);
  const longSleeveUpper = buildContouredLimb([
    [0.035, -0.175],
    [0.04, -0.1],
    [0.045, -0.04],
    [0.044, 0.0],
    [0.024, 0.03],
    [0.0, 0.034],
  ]);
  const shoulderCap = new THREE.SphereGeometry(0.034, 12, 10);
  const upperArm = buildContouredLimb([
    [0.028, -0.172],
    [0.033, -0.1],
    [0.036, -0.04],
    [0.034, 0.008],
  ]);
  const elbowCap = new THREE.SphereGeometry(0.028, 10, 8);
  const forearm = buildContouredLimb([
    [0.023, -0.153],
    [0.027, -0.1],
    [0.03, -0.035],
    [0.028, 0.008],
  ]);
  const longSleeveForearm = buildContouredLimb([
    [0.028, -0.146],
    [0.03, -0.125],
    [0.033, -0.09],
    [0.036, -0.035],
    [0.034, 0.014],
  ]);
  const sleeveCuff = new THREE.TorusGeometry(0.028, 0.0046, 8, 14);
  const wristCap = new THREE.SphereGeometry(0.022, 10, 8);

  // Cute stylized rounded child hand (palm + thumb + curved mitten-finger cluster + index)
  const palm = buildSculptedPalmGeometry();
  const fingerCluster = new THREE.CapsuleGeometry(0.015, 0.018, 4, 8);
  const thumb = new THREE.CapsuleGeometry(0.007, 0.018, 4, 8);

  // Anatomical Leg segments (Thigh 0.24, Calf+Sock 0.24 -> shoe bottom at world y=0)
  const hipCap = new THREE.SphereGeometry(0.05, 12, 10);
  const thigh = buildContouredLimb([
    [0.039, -0.24],
    [0.046, -0.14],
    [0.053, -0.04],
    [0.052, 0.015],
  ]);
  const kneeCap = new THREE.SphereGeometry(0.039, 10, 8);
  const calf = buildContouredLimb([
    [0.03, -0.14],
    [0.039, -0.06],
    [0.039, 0.008],
  ]);
  const sock = buildContouredLimb([
    [0.029, -0.232],
    [0.032, -0.175],
    [0.0345, -0.128],
  ]);
  const sockCuff = new THREE.TorusGeometry(0.034, 0.006, 8, 14);
  const culotteUpper = buildContouredLimb([
    [0.054, -0.24],
    [0.057, -0.14],
    [0.06, -0.04],
    [0.056, 0.018],
  ]);
  const culotteLower = buildContouredLimb([
    [0.057, -0.215],
    [0.055, -0.14],
    [0.054, -0.06],
    [0.053, 0.012],
  ]);
  const trouserCuff = new THREE.TorusGeometry(0.056, 0.0046, 8, 14);

  const longPantsUpper = buildContouredLimb([
    [0.049, -0.24],
    [0.054, -0.14],
    [0.06, -0.04],
    [0.057, 0.02],
  ]);
  const longPantsLower = buildContouredLimb([
    [0.044, -0.208],
    [0.045, -0.14],
    [0.047, -0.06],
    [0.048, 0.012],
  ]);
  const longPantsCuff = new THREE.TorusGeometry(0.044, 0.0045, 8, 14);

  const shoeUpper = buildSculptedShoeGeometry();
  const shoeSole = buildSculptedShoeGeometry();
  shoeSole.scale(1.06, 0.46, 1.04);
  const shoeCollar = new THREE.TorusGeometry(0.031, 0.0075, 8, 14);
  const shoeStrap = new THREE.CapsuleGeometry(0.006, 0.048, 4, 8);
  const contactDisc = new THREE.CircleGeometry(0.24, 22);

  // Reusable Backpack & Accessory Geometries
  const backpackBody = new RoundedBoxGeometry(0.18, 0.22, 0.095, 2, 0.032);
  const backpackFlap = new RoundedBoxGeometry(0.172, 0.09, 0.042, 2, 0.022);
  const backpackPocket = new RoundedBoxGeometry(0.125, 0.085, 0.028, 2, 0.014);
  const backpackStrap = new RoundedBoxGeometry(0.028, 0.23, 0.022, 2, 0.008);
  const backpackLoop = new THREE.TorusGeometry(0.022, 0.006, 6, 10, Math.PI);
  const watchBand = new THREE.TorusGeometry(0.025, 0.0045, 6, 12);
  const hairClip = new RoundedBoxGeometry(0.032, 0.011, 0.01, 2, 0.004);
  const headband = new THREE.TorusGeometry(0.126, 0.009, 8, 22, Math.PI * 1.15);

  return {
    head,
    ear,
    earInner,
    eyeball,
    eyeHighlight,
    eyeHighlightSmall,
    upperEyelid,
    brow,
    blush,
    neck,
    torso,
    collarLapel,
    collarStand,
    placket,
    button,
    tieKnot,
    tieBlade,
    pocket,
    badge,
    pelvisBase,
    belt,
    buckle,
    skirt,
    longSkirt,
    culotteOverskirt,
    shortsLeg,
    sleeve,
    longSleeveUpper,
    shoulderCap,
    upperArm,
    elbowCap,
    forearm,
    longSleeveForearm,
    sleeveCuff,
    wristCap,
    palm,
    fingerCluster,
    thumb,
    hipCap,
    thigh,
    kneeCap,
    calf,
    sock,
    sockCuff,
    culotteUpper,
    culotteLower,
    trouserCuff,
    longPantsUpper,
    longPantsLower,
    longPantsCuff,
    shoeUpper,
    shoeSole,
    shoeCollar,
    shoeStrap,
    contactDisc,
    backpackBody,
    backpackFlap,
    backpackPocket,
    backpackStrap,
    backpackLoop,
    watchBand,
    hairClip,
    headband,
  };
})();

const sharedCharacterMats = (() => {
  const upperLip = new THREE.MeshStandardMaterial({ color: 0xb84c47, roughness: 0.48 });
  const lowerLip = new THREE.MeshStandardMaterial({ color: 0xd96b65, roughness: 0.44 });
  const teeth = new THREE.MeshStandardMaterial({ color: 0xfffdf2, roughness: 0.3 });
  const lash = new THREE.MeshStandardMaterial({ color: 0x1d1815, roughness: 0.5 });
  const eyeSparkle = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blush = new THREE.MeshBasicMaterial({
    color: 0xff857a,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  return { upperLip, lowerLip, teeth, lash, eyeSparkle, blush };
})();

function buildSculptedHand(side: -1 | 1, skinMat: THREE.Material): THREE.Group {
  const hand = new THREE.Group();

  const palm = new THREE.Mesh(sharedGeometries.palm, skinMat);
  palm.position.set(0, -0.02, 0);
  palm.castShadow = true;
  hand.add(palm);

  const fingers = new THREE.Mesh(sharedGeometries.fingerCluster, skinMat);
  fingers.position.set(0, -0.044, 0.003);
  fingers.scale.set(1.18, 1.0, 0.72);
  fingers.rotation.x = 0.2;
  hand.add(fingers);

  const thumbMesh = new THREE.Mesh(sharedGeometries.thumb, skinMat);
  thumbMesh.position.set(-side * 0.022, -0.019, 0.011);
  thumbMesh.rotation.z = side * 0.55;
  thumbMesh.rotation.x = 0.28;
  hand.add(thumbMesh);

  return hand;
}

function buildHairLock(
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  scaleZ = 1.0,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 12, radius, 8, false);
  geo.scale(1, 1, scaleZ);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function buildHairGroup(
  style: HairStyle,
  hairMat: THREE.Material,
  hijabMat: THREE.Material,
  tieMat: THREE.Material,
  pinMat: THREE.Material,
): THREE.Group {
  const hair = new THREE.Group();

  if (style === 'hijab') {
    const ciput = new THREE.Mesh(
      new THREE.SphereGeometry(0.131, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      tieMat,
    );
    ciput.position.set(0, 0.018, -0.008);
    ciput.rotation.x = -0.24;
    hair.add(ciput);

    const hoodGeo = new THREE.SphereGeometry(0.144, 24, 20);
    const pos = hoodGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      if (pz > 0.044 && py > -0.08 && py < 0.08 && Math.abs(px) < 0.092) {
        pos.setZ(i, 0.04);
      }
    }
    hoodGeo.computeVertexNormals();
    const hood = new THREE.Mesh(hoodGeo, hijabMat);
    hood.position.set(0, 0.01, -0.016);
    hood.scale.set(1.03, 1.04, 1.05);
    hood.castShadow = true;
    hair.add(hood);

    const drapeGeo = buildContouredLimb(
      [
        [0.145, -0.18],
        [0.132, -0.118],
        [0.116, -0.05],
        [0.108, 0.0],
      ],
      24,
    );
    const dPos = drapeGeo.attributes.position;
    for (let i = 0; i < dPos.count; i++) {
      const x = dPos.getX(i);
      const y = dPos.getY(i);
      const z = dPos.getZ(i);
      const theta = Math.atan2(z, x);
      const fold = Math.sin(theta * 10) * 0.006 * Math.min(1, Math.abs(y) / 0.14);
      dPos.setX(i, x * 1.04 + Math.cos(theta) * fold);
      dPos.setZ(i, z * 0.86 + Math.sin(theta) * fold);
    }
    drapeGeo.computeVertexNormals();
    const drape = new THREE.Mesh(drapeGeo, hijabMat);
    drape.position.set(0, -0.032, -0.01);
    drape.castShadow = true;

    const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), pinMat);
    brooch.position.set(0, -0.088, 0.098);
    hair.add(drape, brooch);
    return hair;
  }

  // Sculpted hair cap + textured back hair shell scaled to 0.128 cute child head
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  cap.position.set(0, 0.013, -0.01);
  cap.rotation.x = -0.28;
  cap.castShadow = true;
  hair.add(cap);

  const backShell = buildContouredLimb(
    [
      [0.09, -0.095],
      [0.125, -0.03],
      [0.132, 0.025],
    ],
    18,
  );
  backShell.scale(0.98, 1.0, 0.86);
  const backMesh = new THREE.Mesh(backShell, hairMat);
  backMesh.position.set(0, 0.006, -0.026);
  backMesh.castShadow = true;
  hair.add(backMesh);

  if (style === 'short-parted') {
    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(-0.03, 0.124, 0.068),
          new THREE.Vector3(-0.066, 0.09, 0.112),
          new THREE.Vector3(-0.098, 0.046, 0.094),
        ],
        0.026,
        hairMat,
        0.78,
      ),
      buildHairLock(
        [
          new THREE.Vector3(-0.012, 0.128, 0.068),
          new THREE.Vector3(0.042, 0.096, 0.112),
          new THREE.Vector3(0.092, 0.055, 0.092),
        ],
        0.025,
        hairMat,
        0.78,
      ),
    );
  } else if (style === 'wavy-crop') {
    for (let i = -2; i <= 2; i++) {
      const ox = i * 0.034;
      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(ox * 0.7, 0.134, 0.025),
            new THREE.Vector3(ox, 0.11, 0.092),
            new THREE.Vector3(ox * 1.1, 0.072, 0.112 - Math.abs(i) * 0.01),
          ],
          0.027,
          hairMat,
        ),
      );
    }
  } else if (style === 'spiky-tuft') {
    const tufts: Array<[number, number, number, number]> = [
      [0, 0.138, 0.04, 0.03],
      [-0.042, 0.128, 0.052, 0.026],
      [0.042, 0.128, 0.052, 0.026],
      [-0.072, 0.102, 0.065, 0.022],
      [0.072, 0.102, 0.065, 0.022],
    ];
    tufts.forEach(([tx, ty, tz, tr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(tr, 10, 8), hairMat);
      puff.scale.set(1.0, 1.35, 1.15);
      puff.position.set(tx, ty, tz);
      puff.rotation.x = 0.35;
      hair.add(puff);
    });
    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(-0.04, 0.115, 0.065),
          new THREE.Vector3(0, 0.094, 0.112),
          new THREE.Vector3(0.045, 0.076, 0.105),
        ],
        0.022,
        hairMat,
        0.8,
      ),
    );
  } else if (style === 'curly-mop') {
    const curls: Array<[number, number, number, number]> = [
      [0, 0.132, 0.035, 0.042],
      [-0.052, 0.118, 0.058, 0.038],
      [0.052, 0.118, 0.058, 0.038],
      [-0.092, 0.082, 0.045, 0.036],
      [0.092, 0.082, 0.045, 0.036],
      [-0.032, 0.102, 0.098, 0.03],
      [0.032, 0.102, 0.098, 0.03],
    ];
    curls.forEach(([cx, cy, cz, cr]) => {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), hairMat);
      curl.position.set(cx, cy, cz);
      curl.castShadow = true;
      hair.add(curl);
    });
  } else if (style === 'side-sweep') {
    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(-0.07, 0.12, 0.05),
          new THREE.Vector3(-0.005, 0.096, 0.112),
          new THREE.Vector3(0.088, 0.058, 0.086),
        ],
        0.028,
        hairMat,
        0.82,
      ),
      buildHairLock(
        [
          new THREE.Vector3(-0.085, 0.088, 0.04),
          new THREE.Vector3(-0.102, 0.04, 0.056),
          new THREE.Vector3(-0.096, 0.004, 0.032),
        ],
        0.02,
        hairMat,
        0.85,
      ),
    );
  } else if (style === 'neat-bob') {
    for (let i = -2; i <= 2; i++) {
      const ox = i * 0.03;
      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(ox * 0.7, 0.122, 0.062),
            new THREE.Vector3(ox, 0.086, 0.112 - Math.abs(i) * 0.01),
            new THREE.Vector3(ox * 1.05, 0.054, 0.115 - Math.abs(i) * 0.012),
          ],
          0.022,
          hairMat,
          0.74,
        ),
      );
    }
    [-1, 1].forEach((side) => {
      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(side * 0.108, 0.07, 0.018),
            new THREE.Vector3(side * 0.132, -0.006, 0.006),
            new THREE.Vector3(side * 0.112, -0.082, 0.028),
          ],
          0.033,
          hairMat,
          0.9,
        ),
      );
    });
  } else if (style === 'twin-pigtails') {
    for (let i = -1; i <= 1; i++) {
      const ox = i * 0.034;
      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(ox * 0.6, 0.122, 0.064),
            new THREE.Vector3(ox, 0.082, 0.112),
            new THREE.Vector3(ox * 1.1, 0.054, 0.108),
          ],
          0.023,
          hairMat,
          0.74,
        ),
      );
    }
    [-1, 1].forEach((side) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0075, 8, 12), tieMat);
      band.position.set(side * 0.128, 0.045, -0.034);
      band.rotation.y = side * 0.65;
      hair.add(band);

      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(side * 0.128, 0.045, -0.034),
            new THREE.Vector3(side * 0.166, -0.022, -0.046),
            new THREE.Vector3(side * 0.156, -0.108, -0.032),
          ],
          0.03,
          hairMat,
        ),
      );
    });
  } else if (style === 'ponytail') {
    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(-0.05, 0.12, 0.062),
          new THREE.Vector3(0.012, 0.095, 0.11),
          new THREE.Vector3(0.094, 0.056, 0.072),
        ],
        0.025,
        hairMat,
        0.74,
      ),
    );
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0085, 8, 12), tieMat);
    band.position.set(0, 0.054, -0.132);
    band.rotation.x = 0.45;
    hair.add(band);

    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(0, 0.054, -0.132),
          new THREE.Vector3(0, -0.018, -0.18),
          new THREE.Vector3(0, -0.128, -0.165),
        ],
        0.034,
        hairMat,
      ),
    );
  } else if (style === 'twin-buns') {
    for (let i = -1; i <= 1; i++) {
      const ox = i * 0.032;
      hair.add(
        buildHairLock(
          [
            new THREE.Vector3(ox * 0.6, 0.122, 0.064),
            new THREE.Vector3(ox, 0.084, 0.112),
            new THREE.Vector3(ox * 1.1, 0.056, 0.108),
          ],
          0.023,
          hairMat,
          0.74,
        ),
      );
    }
    [-1, 1].forEach((side) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 12), tieMat);
      band.position.set(side * 0.105, 0.095, -0.022);
      band.rotation.set(0.3, 0, side * 0.65);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), hairMat);
      bun.position.set(side * 0.125, 0.112, -0.026);
      bun.castShadow = true;
      hair.add(band, bun);
    });
  } else if (style === 'braided-tails') {
    hair.add(
      buildHairLock(
        [
          new THREE.Vector3(-0.048, 0.12, 0.064),
          new THREE.Vector3(0, 0.086, 0.112),
          new THREE.Vector3(0.048, 0.12, 0.064),
        ],
        0.023,
        hairMat,
        0.74,
      ),
    );
    [-1, 1].forEach((side) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.007, 8, 12), tieMat);
      band.position.set(side * 0.118, 0.028, -0.036);
      band.rotation.y = side * 0.5;
      hair.add(band);

      for (let b = 0; b < 3; b++) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.024 - b * 0.003, 10, 8),
          hairMat,
        );
        bead.position.set(side * (0.128 + b * 0.005), 0.004 - b * 0.034, -0.038 + b * 0.006);
        bead.castShadow = true;
        hair.add(bead);
      }
      const endTie = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), tieMat);
      endTie.position.set(side * 0.138, -0.086, -0.022);
      hair.add(endTie);
    });
  }

  return hair;
}

export function createStudentCharacter(
  appearance: StudentAppearance,
  materials: SchoolMaterials,
): StudentRig {
  const customMaterials: THREE.Material[] = [];

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: appearance.skinTone,
    roughness: 0.56,
    metalness: 0.01,
    sheen: 0.25,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xffd4c2),
  });
  const headSkinMat = new THREE.MeshPhysicalMaterial({
    color: appearance.skinTone,
    map: materials.faceWarmthTex,
    roughness: 0.54,
    metalness: 0.01,
    sheen: 0.28,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xffd4c2),
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: appearance.hairColor,
    map: materials.hairStrandTex,
    bumpMap: materials.hairBumpTex,
    bumpScale: 0.016,
    roughness: 0.44,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.36,
    sheen: 0.25,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x475569),
  });
  const hijabMat = new THREE.MeshPhysicalMaterial({
    color: appearance.hijabColor ?? 0xf8fafc,
    bumpMap: materials.fabricBumpTex,
    bumpScale: 0.012,
    roughness: 0.84,
    metalness: 0.01,
    sheen: 0.42,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffffff),
    side: THREE.DoubleSide,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: appearance.skinTone,
    roughness: 0.75,
  });
  innerEarMat.color.offsetHSL(0, 0.08, -0.07);

  customMaterials.push(skinMat, headSkinMat, hairMat, hijabMat, innerEarMat);

  const role: CharacterRole = appearance.role ?? 'student';
  let topMat: THREE.Material = materials.uniformShirt;
  let bottomMat: THREE.Material = materials.uniformRed;

  if (role === 'librarian') {
    const libTopMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      bumpMap: materials.fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.84,
      metalness: 0.02,
      sheen: 0.35,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0x99f6e4),
    });
    const libBottomMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      bumpMap: materials.fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.86,
      metalness: 0.02,
    });
    customMaterials.push(libTopMat, libBottomMat);
    topMat = libTopMat;
    bottomMat = libBottomMat;
  } else if (role === 'canteen-staff') {
    const canTopMat = new THREE.MeshPhysicalMaterial({
      color: 0xfefce8,
      bumpMap: materials.fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.82,
      metalness: 0.02,
      sheen: 0.35,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color(0xffffff),
    });
    const canBottomMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      bumpMap: materials.fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.86,
      metalness: 0.02,
    });
    customMaterials.push(canTopMat, canBottomMat);
    topMat = canTopMat;
    bottomMat = canBottomMat;
  }

  const root = new THREE.Group();
  root.name = role === 'student' ? `student-${appearance.id}` : `${role}-${appearance.id}`;
  const scaleFactor = appearance.scale ?? (role === 'student' ? 1.2 : 1.38);
  root.scale.setScalar(scaleFactor);

  // Soft Ground Contact Shadow Disc
  const shadowDisc = new THREE.Mesh(sharedGeometries.contactDisc, materials.contactShadow);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.01;
  root.add(shadowDisc);

  // =========================================================================
  // HIERARCHICAL THREE.Group SKELETON (Character -> Pelvis -> Torso / Hips)
  // =========================================================================
  const pelvis = new THREE.Group();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, 0.535, 0);
  root.add(pelvis);

  const pelvisBone = new THREE.Bone();
  pelvisBone.name = 'PelvisBone';
  pelvis.add(pelvisBone);

  const pelvisMesh = new THREE.Mesh(sharedGeometries.pelvisBase, bottomMat);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Waist belt & beveled metallic gold buckle
  const belt = new THREE.Mesh(sharedGeometries.belt, materials.beltMat);
  belt.position.y = 0.048;
  const buckle = new THREE.Mesh(sharedGeometries.buckle, materials.buckleGold);
  buckle.position.set(0, 0.048, 0.09);
  pelvis.add(belt, buckle);

  const hasLongSleeves = appearance.longSleeves ?? role === 'librarian';
  const hasCulotteSkirtPants = appearance.culotteSkirtPants ?? role !== 'student';
  const hasLongSkirt = appearance.longSkirt ?? (role === 'student' && appearance.gender === 'girl');
  const hasLongPants = appearance.longPants ?? (role === 'student' && appearance.gender === 'boy');

  let longSkirtSkinnedMesh: THREE.SkinnedMesh | null = null;
  if (appearance.gender === 'girl') {
    if (hasCulotteSkirtPants) {
      const skirt = new THREE.Mesh(sharedGeometries.culotteOverskirt, bottomMat);
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      pelvis.add(skirt);
    } else if (hasLongSkirt) {
      longSkirtSkinnedMesh = new THREE.SkinnedMesh(sharedGeometries.longSkirt, bottomMat);
      longSkirtSkinnedMesh.name = 'LongSkirtMesh';
      longSkirtSkinnedMesh.castShadow = true;
      longSkirtSkinnedMesh.receiveShadow = true;
      longSkirtSkinnedMesh.frustumCulled = false;
      pelvis.add(longSkirtSkinnedMesh);
    } else {
      const skirt = new THREE.Mesh(sharedGeometries.skirt, bottomMat);
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      if (role !== 'student') {
        skirt.scale.set(1, 1.32, 1);
        skirt.position.y = -0.025;
      }
      pelvis.add(skirt);
    }
  }

  const torso = new THREE.Group();
  torso.name = 'Torso';
  torso.position.set(0, 0.048, 0);
  pelvis.add(torso);

  const torsoBone = new THREE.Bone();
  torsoBone.name = 'TorsoBone';
  torso.add(torsoBone);

  // Skinned School Shirt bound smoothly across [PelvisBone, TorsoBone]
  const shirtSkinnedMesh = new THREE.SkinnedMesh(sharedGeometries.torso, topMat);
  shirtSkinnedMesh.castShadow = true;
  shirtSkinnedMesh.receiveShadow = true;
  shirtSkinnedMesh.frustumCulled = false;
  pelvis.add(shirtSkinnedMesh);

  const torsoBones = [pelvisBone, torsoBone];
  const shirtSkeleton = new THREE.Skeleton(torsoBones);
  root.updateMatrixWorld(true);
  shirtSkinnedMesh.bind(shirtSkeleton);

  // Tailored Extruded Shirt Collar & Stand
  const collarStand = new THREE.Mesh(sharedGeometries.collarStand, topMat);
  collarStand.position.set(0, 0.305, 0);
  const collarL = new THREE.Mesh(sharedGeometries.collarLapel, topMat);
  collarL.position.set(-0.004, 0.312, 0.05);
  collarL.rotation.set(0.55, -0.35, -0.15);
  collarL.scale.x = -1;
  const collarR = new THREE.Mesh(sharedGeometries.collarLapel, topMat);
  collarR.position.set(0.004, 0.312, 0.05);
  collarR.rotation.set(0.55, 0.35, 0.15);
  torso.add(collarStand, collarL, collarR);

  // Extruded Placket & 4 Pearlescent Buttons
  const placket = new THREE.Mesh(sharedGeometries.placket, topMat);
  placket.position.set(0, 0.175, 0.088);
  placket.rotation.x = 0.07;
  torso.add(placket);
  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(sharedGeometries.button, materials.socksWhite);
    btn.rotation.x = Math.PI / 2 + 0.07;
    btn.position.set(0, 0.08 + b * 0.052, 0.086 + b * 0.004);
    torso.add(btn);
  }

  if (role === 'student') {
    const tieKnot = new THREE.Mesh(sharedGeometries.tieKnot, materials.uniformRed);
    tieKnot.position.set(0, 0.288, 0.092);
    const tieBlade = new THREE.Mesh(sharedGeometries.tieBlade, materials.uniformRed);
    tieBlade.position.set(0, 0.276, 0.095);
    tieBlade.rotation.x = 0.06;
    torso.add(tieKnot, tieBlade);

    const pocket = new THREE.Mesh(sharedGeometries.pocket, topMat);
    pocket.position.set(-0.056, 0.212, 0.089);
    pocket.rotation.set(0.05, -0.22, 0);
    const badge = new THREE.Mesh(sharedGeometries.badge, materials.uniformBadgeMat);
    badge.position.set(-0.058, 0.218, 0.095);
    badge.rotation.set(0.05, -0.22, 0);
    torso.add(pocket, badge);
  } else if (role === 'librarian') {
    const idCardMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    customMaterials.push(idCardMat);
    const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.052, 0.008), idCardMat);
    idCard.position.set(-0.056, 0.195, 0.094);
    idCard.rotation.set(0.05, -0.2, 0);
    const lanyard = new THREE.Mesh(
      new THREE.TorusGeometry(0.062, 0.0045, 6, 14, Math.PI),
      materials.pastelAmber,
    );
    lanyard.position.set(0, 0.282, 0.062);
    lanyard.rotation.x = Math.PI * 0.92;
    torso.add(idCard, lanyard);
  } else if (role === 'canteen-staff') {
    const apronMat = new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      bumpMap: materials.fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.84,
      metalness: 0.01,
    });
    customMaterials.push(apronMat);

    const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.22, 0.014), apronMat);
    apronBib.position.set(0, 0.125, 0.092);
    apronBib.rotation.x = 0.06;
    const apronStrapL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.012), apronMat);
    apronStrapL.position.set(-0.058, 0.258, 0.074);
    apronStrapL.rotation.x = -0.35;
    const apronStrapR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.012), apronMat);
    apronStrapR.position.set(0.058, 0.258, 0.074);
    apronStrapR.rotation.x = -0.35;
    const apronSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.2, 0.016), apronMat);
    apronSkirt.position.set(0, -0.055, 0.12);
    apronSkirt.rotation.x = -0.16;
    const apronPocket = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.008), topMat);
    apronPocket.position.set(0, -0.056, 0.13);
    apronPocket.rotation.x = -0.16;
    torso.add(apronBib, apronStrapL, apronStrapR);
    pelvis.add(apronSkirt, apronPocket);
  }

  // Optional Cute Rounded School Backpack
  if (appearance.backpackColor !== undefined) {
    const packMat = new THREE.MeshStandardMaterial({
      color: appearance.backpackColor,
      roughness: 0.65,
      metalness: 0.02,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      roughness: 0.72,
    });
    customMaterials.push(packMat, trimMat);

    const backpack = new THREE.Group();
    backpack.position.set(0, 0.155, -0.128);
    const body = new THREE.Mesh(sharedGeometries.backpackBody, packMat);
    body.castShadow = true;
    const flap = new THREE.Mesh(sharedGeometries.backpackFlap, trimMat);
    flap.position.set(0, 0.072, -0.036);
    const pocketB = new THREE.Mesh(sharedGeometries.backpackPocket, trimMat);
    pocketB.position.set(0, -0.042, -0.048);
    const topLoop = new THREE.Mesh(sharedGeometries.backpackLoop, packMat);
    topLoop.position.set(0, 0.118, 0.01);
    backpack.add(body, flap, pocketB, topLoop);

    [-0.068, 0.068].forEach((sx) => {
      const strap = new THREE.Mesh(sharedGeometries.backpackStrap, packMat);
      strap.position.set(sx, 0.005, 0.068);
      backpack.add(strap);
    });
    torso.add(backpack);
  }

  // Neck & Sculpted Cute Stylized Head Pivot (Torso -> Neck -> Head)
  const neck = new THREE.Group();
  neck.name = 'Neck';
  neck.position.set(0, 0.305, 0);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(sharedGeometries.neck, skinMat);
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.132, 0.006);
  neck.add(head);

  const faceShapeScale: [number, number, number] =
    appearance.faceShape === 'chubby'
      ? [1.06, 0.96, 1.03]
      : appearance.faceShape === 'oval'
        ? [0.95, 1.04, 0.98]
        : [1.0, 1.0, 1.0];

  const headMesh = new THREE.Mesh(sharedGeometries.head, headSkinMat);
  headMesh.scale.set(...faceShapeScale);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Two-part cute ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(sharedGeometries.ear, skinMat);
    ear.position.set(side * 0.124 * faceShapeScale[0], -0.005, -0.01);
    ear.scale.set(0.56, 1.0, 0.72);
    const concha = new THREE.Mesh(sharedGeometries.earInner, innerEarMat);
    concha.position.set(side * 0.127 * faceShapeScale[0], -0.005, -0.006);
    concha.scale.set(0.42, 0.82, 0.58);
    head.add(ear, concha);
  });

  // Soft rosy apple cheek blush
  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(sharedGeometries.blush, sharedCharacterMats.blush);
    blush.position.set(
      side * 0.064 * faceShapeScale[0],
      -0.024 * faceShapeScale[1],
      0.114 * faceShapeScale[2],
    );
    blush.rotation.y = side * 0.42;
    head.add(blush);
  });

  // Expressive Child Eyes + Catchlights + Brows
  const expr = appearance.expression;
  const browTilt =
    expr === 'happy' || expr === 'excited' || expr === 'encouraging'
      ? -0.16
      : expr === 'focused'
        ? 0.1
        : expr === 'mild-sad'
          ? 0.24
          : expr === 'surprised'
            ? -0.22
            : -0.04;
  const browY = expr === 'surprised' || expr === 'excited' ? 0.047 : expr === 'focused' ? 0.036 : 0.042;

  [-1, 1].forEach((side) => {
    const eyeX = side * 0.045 * faceShapeScale[0];
    const eyeY = 0.01 * faceShapeScale[1];
    const eyeZ = 0.104 * faceShapeScale[2];

    const eye = new THREE.Mesh(sharedGeometries.eyeball, materials.eyeIrisMat);
    eye.position.set(eyeX, eyeY, eyeZ);
    eye.rotation.y = -Math.PI / 2;
    head.add(eye);

    const sparkleMain = new THREE.Mesh(sharedGeometries.eyeHighlight, sharedCharacterMats.eyeSparkle);
    sparkleMain.position.set(eyeX + 0.006, eyeY + 0.008, eyeZ + 0.019);
    const sparkleSub = new THREE.Mesh(sharedGeometries.eyeHighlightSmall, sharedCharacterMats.eyeSparkle);
    sparkleSub.position.set(eyeX - 0.005, eyeY - 0.004, eyeZ + 0.02);
    head.add(sparkleMain, sparkleSub);

    const upperLid = new THREE.Mesh(sharedGeometries.upperEyelid, sharedCharacterMats.lash);
    upperLid.position.set(eyeX, eyeY + 0.003, eyeZ + 0.004);
    upperLid.rotation.z = 0.22;
    upperLid.rotation.x = 0.25;
    head.add(upperLid);

    const brow = new THREE.Mesh(sharedGeometries.brow, hairMat);
    brow.position.set(
      side * 0.046 * faceShapeScale[0],
      browY * faceShapeScale[1],
      0.119 * faceShapeScale[2],
    );
    brow.rotation.z = Math.PI / 2 + side * browTilt;
    head.add(brow);
  });

  // 6 Distinct Expressive Child Mouths
  if (expr === 'excited') {
    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, -0.042, 0.114),
      new THREE.Vector3(0, -0.045, 0.122),
      new THREE.Vector3(0.028, -0.042, 0.114),
    ]);
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, -0.042, 0.114),
      new THREE.Vector3(0, -0.065, 0.12),
      new THREE.Vector3(0.028, -0.042, 0.114),
    ]);
    const upperLip = new THREE.Mesh(
      new THREE.TubeGeometry(upperCurve, 12, 0.0034, 6, false),
      sharedCharacterMats.upperLip,
    );
    const lowerLip = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 12, 0.0038, 6, false),
      sharedCharacterMats.lowerLip,
    );
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.009, 0.005), sharedCharacterMats.teeth);
    teeth.position.set(0, -0.049, 0.117);
    head.add(upperLip, lowerLip, teeth);
  } else if (expr === 'happy' || expr === 'encouraging') {
    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.026, -0.043, 0.114),
      new THREE.Vector3(0, -0.047, 0.121),
      new THREE.Vector3(0.026, -0.043, 0.114),
    ]);
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.026, -0.043, 0.114),
      new THREE.Vector3(0, -0.06, 0.12),
      new THREE.Vector3(0.026, -0.043, 0.114),
    ]);
    const upperLip = new THREE.Mesh(
      new THREE.TubeGeometry(upperCurve, 12, 0.0032, 6, false),
      sharedCharacterMats.upperLip,
    );
    const lowerLip = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 12, 0.0036, 6, false),
      sharedCharacterMats.lowerLip,
    );
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.007, 0.004), sharedCharacterMats.teeth);
    teeth.position.set(0, -0.05, 0.117);
    head.add(upperLip, lowerLip, teeth);
  } else if (expr === 'warm-smile') {
    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, -0.044, 0.114),
      new THREE.Vector3(0, -0.053, 0.121),
      new THREE.Vector3(0.024, -0.044, 0.114),
    ]);
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.017, -0.047, 0.114),
      new THREE.Vector3(0, -0.056, 0.121),
      new THREE.Vector3(0.017, -0.047, 0.114),
    ]);
    const upperLip = new THREE.Mesh(
      new THREE.TubeGeometry(upperCurve, 12, 0.0032, 6, false),
      sharedCharacterMats.upperLip,
    );
    const lowerLip = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 10, 0.0032, 6, false),
      sharedCharacterMats.lowerLip,
    );
    head.add(upperLip, lowerLip);
  } else if (expr === 'surprised') {
    const oMouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.011, 0.0036, 8, 14),
      sharedCharacterMats.lowerLip,
    );
    oMouth.position.set(0, -0.05, 0.118);
    head.add(oMouth);
  } else if (expr === 'mild-sad') {
    const sadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.019, -0.055, 0.114),
      new THREE.Vector3(0, -0.047, 0.121),
      new THREE.Vector3(0.019, -0.055, 0.114),
    ]);
    const mouth = new THREE.Mesh(
      new THREE.TubeGeometry(sadCurve, 10, 0.0032, 6, false),
      sharedCharacterMats.upperLip,
    );
    head.add(mouth);
  } else if (expr === 'focused') {
    const focusCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.014, -0.049, 0.116),
      new THREE.Vector3(0, -0.05, 0.12),
      new THREE.Vector3(0.014, -0.049, 0.116),
    ]);
    const mouth = new THREE.Mesh(
      new THREE.TubeGeometry(focusCurve, 8, 0.003, 6, false),
      sharedCharacterMats.upperLip,
    );
    head.add(mouth);
  } else {
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.018, -0.047, 0.115),
      new THREE.Vector3(0, -0.051, 0.121),
      new THREE.Vector3(0.018, -0.047, 0.115),
    ]);
    const mouth = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 10, 0.0032, 6, false),
      sharedCharacterMats.upperLip,
    );
    head.add(mouth);
  }

  // Diverse Stylized Hairstyles / Hijab
  const tieColorMat =
    appearance.accessoryColor !== undefined
      ? (() => {
          const m = new THREE.MeshStandardMaterial({
            color: appearance.accessoryColor,
            roughness: 0.55,
          });
          customMaterials.push(m);
          return m;
        })()
      : materials.uniformRed;

  const hairGroup = buildHairGroup(
    appearance.hairStyle,
    hairMat,
    hijabMat,
    tieColorMat,
    materials.buckleGold,
  );
  head.add(hairGroup);

  // Simple Age-Appropriate Accessories
  if (role === 'librarian' || appearance.accessory === 'glasses') {
    const frameMat = role === 'librarian' ? materials.buckleGold : materials.darkWood;
    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0026, 6, 16), frameMat);
      rim.position.set(side * 0.044, 0.01, 0.123);
      head.add(rim);
    });
    const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.0035, 0.0035), frameMat);
    noseBridge.position.set(0, 0.012, 0.124);
    head.add(noseBridge);
  } else if (role === 'canteen-staff' && appearance.hairStyle !== 'hijab') {
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.132, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.44),
      topMat,
    );
    capDome.position.set(0, 0.032, -0.005);
    const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.085), topMat);
    capBrim.position.set(0, 0.07, 0.106);
    capBrim.rotation.x = 0.14;
    head.add(capDome, capBrim);
  } else if (appearance.accessory === 'hairclip' && appearance.hairStyle !== 'hijab') {
    const clip = new THREE.Mesh(sharedGeometries.hairClip, tieColorMat);
    clip.position.set(-0.072, 0.068, 0.104);
    clip.rotation.set(-0.15, -0.45, 0.3);
    head.add(clip);
  } else if (appearance.accessory === 'headband' && appearance.hairStyle !== 'hijab') {
    const band = new THREE.Mesh(sharedGeometries.headband, tieColorMat);
    band.position.set(0, 0.022, 0.01);
    band.rotation.z = -Math.PI * 0.075;
    band.rotation.x = 0.16;
    head.add(band);
  }

  // Articulated Anatomical Arms (Torso -> Shoulder -> Arm -> Forearm -> Hand)
  const buildArm = (side: -1 | 1, label: string) => {
    const shoulder = new THREE.Group();
    shoulder.name = `${label}Shoulder`;
    shoulder.position.set(side * 0.138, 0.258, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(sharedGeometries.shoulderCap, topMat);
    shoulder.add(shoulderCap);

    const arm = new THREE.Group();
    arm.name = `${label}Arm`;
    shoulder.add(arm);

    if (hasLongSleeves) {
      const longUpper = new THREE.Mesh(sharedGeometries.longSleeveUpper, topMat);
      longUpper.castShadow = true;
      arm.add(longUpper);
    } else {
      const sleeve = new THREE.Mesh(sharedGeometries.sleeve, topMat);
      sleeve.castShadow = true;
      arm.add(sleeve);

      const upperArm = new THREE.Mesh(sharedGeometries.upperArm, skinMat);
      upperArm.castShadow = true;
      arm.add(upperArm);
    }

    const forearm = new THREE.Group();
    forearm.name = `${label}Forearm`;
    forearm.position.set(0, -0.172, 0);
    arm.add(forearm);

    const elbowCap = new THREE.Mesh(sharedGeometries.elbowCap, hasLongSleeves ? topMat : skinMat);
    if (hasLongSleeves) {
      elbowCap.scale.setScalar(1.18);
    }
    forearm.add(elbowCap);

    if (hasLongSleeves) {
      const longForearm = new THREE.Mesh(sharedGeometries.longSleeveForearm, topMat);
      longForearm.castShadow = true;
      const cuff = new THREE.Mesh(sharedGeometries.sleeveCuff, topMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.142;
      forearm.add(longForearm, cuff);
    } else {
      const forearmMesh = new THREE.Mesh(sharedGeometries.forearm, skinMat);
      forearmMesh.castShadow = true;
      forearm.add(forearmMesh);
    }

    if (side === -1 && appearance.accessory === 'watch') {
      const watch = new THREE.Mesh(sharedGeometries.watchBand, tieColorMat);
      watch.rotation.x = Math.PI / 2;
      watch.position.y = -0.136;
      forearm.add(watch);
    }

    const hand = new THREE.Group();
    hand.name = `${label}Hand`;
    hand.position.set(0, -0.153, 0);
    forearm.add(hand);

    const wristCap = new THREE.Mesh(sharedGeometries.wristCap, skinMat);
    hand.add(wristCap);

    const sculptedHand = buildSculptedHand(side, skinMat);
    hand.add(sculptedHand);

    return { shoulder, arm, forearm, hand };
  };

  const leftArmGroup = buildArm(-1, 'Left');
  const rightArmGroup = buildArm(1, 'Right');

  // Articulated Anatomical Legs (Pelvis -> Hip -> Leg -> LowerLeg -> Foot)
  const buildLeg = (side: -1 | 1, label: string) => {
    const hip = new THREE.Group();
    hip.name = `${label}Hip`;
    hip.position.set(side * 0.056, 0, 0);
    pelvis.add(hip);

    const leg = new THREE.Group();
    leg.name = `${label}Leg`;
    hip.add(leg);

    const hipCap = new THREE.Mesh(sharedGeometries.hipCap, bottomMat);
    leg.add(hipCap);

    if (hasCulotteSkirtPants) {
      const upperTrouser = new THREE.Mesh(sharedGeometries.culotteUpper, bottomMat);
      upperTrouser.castShadow = true;
      leg.add(upperTrouser);

      const lowerLeg = new THREE.Group();
      lowerLeg.name = `${label}LowerLeg`;
      lowerLeg.position.set(0, -0.24, 0);
      leg.add(lowerLeg);

      const kneeCap = new THREE.Mesh(sharedGeometries.kneeCap, bottomMat);
      kneeCap.scale.setScalar(1.36);
      lowerLeg.add(kneeCap);

      const lowerTrouser = new THREE.Mesh(sharedGeometries.culotteLower, bottomMat);
      lowerTrouser.castShadow = true;
      const hem = new THREE.Mesh(sharedGeometries.trouserCuff, bottomMat);
      hem.rotation.x = Math.PI / 2;
      hem.position.y = -0.212;
      lowerLeg.add(lowerTrouser, hem);

      const foot = new THREE.Group();
      foot.name = `${label}Foot`;
      foot.position.set(0, -0.24, 0);
      lowerLeg.add(foot);

      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.028, 0.018);
      foot.add(shoeGroup);

      const upper = new THREE.Mesh(sharedGeometries.shoeUpper, materials.shoesBlack);
      upper.castShadow = true;
      const sole = new THREE.Mesh(sharedGeometries.shoeSole, materials.shoeSoleMat);
      sole.position.y = -0.022;
      const collar = new THREE.Mesh(sharedGeometries.shoeCollar, materials.shoesBlack);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.024, -0.016);
      const strap = new THREE.Mesh(sharedGeometries.shoeStrap, materials.shoesBlack);
      strap.rotation.z = Math.PI / 2;
      strap.position.set(0, 0.018, 0.012);
      shoeGroup.add(upper, sole, collar, strap);

      return { hip, leg, lowerLeg, foot };
    }

    if (appearance.gender === 'boy' && hasLongPants) {
      const upperPants = new THREE.Mesh(sharedGeometries.longPantsUpper, bottomMat);
      upperPants.name = `${label}LongPantsUpper`;
      upperPants.castShadow = true;
      leg.add(upperPants);

      const lowerLeg = new THREE.Group();
      lowerLeg.name = `${label}LowerLeg`;
      lowerLeg.position.set(0, -0.24, 0);
      leg.add(lowerLeg);

      const kneeCap = new THREE.Mesh(sharedGeometries.kneeCap, bottomMat);
      kneeCap.scale.setScalar(1.24);
      lowerLeg.add(kneeCap);

      const lowerPants = new THREE.Mesh(sharedGeometries.longPantsLower, bottomMat);
      lowerPants.name = `${label}LongPantsLower`;
      lowerPants.castShadow = true;
      const hem = new THREE.Mesh(sharedGeometries.longPantsCuff, bottomMat);
      hem.rotation.x = Math.PI / 2;
      hem.position.y = -0.205;
      lowerLeg.add(lowerPants, hem);

      const sock = new THREE.Mesh(sharedGeometries.sock, materials.socksWhite);
      lowerLeg.add(sock);

      const foot = new THREE.Group();
      foot.name = `${label}Foot`;
      foot.position.set(0, -0.24, 0);
      lowerLeg.add(foot);

      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.028, 0.018);
      foot.add(shoeGroup);

      const upper = new THREE.Mesh(sharedGeometries.shoeUpper, materials.shoesBlack);
      upper.castShadow = true;
      const sole = new THREE.Mesh(sharedGeometries.shoeSole, materials.shoeSoleMat);
      sole.position.y = -0.022;
      const collar = new THREE.Mesh(sharedGeometries.shoeCollar, materials.shoesBlack);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.024, -0.016);
      const strap = new THREE.Mesh(sharedGeometries.shoeStrap, materials.shoesBlack);
      strap.rotation.z = Math.PI / 2;
      strap.position.set(0, 0.018, 0.012);
      shoeGroup.add(upper, sole, collar, strap);

      return { hip, leg, lowerLeg, foot };
    }

    if (appearance.gender === 'boy') {
      const shortLeg = new THREE.Mesh(sharedGeometries.shortsLeg, bottomMat);
      shortLeg.castShadow = true;
      leg.add(shortLeg);
    }

    const thigh = new THREE.Mesh(sharedGeometries.thigh, skinMat);
    thigh.castShadow = true;
    leg.add(thigh);

    const lowerLeg = new THREE.Group();
    lowerLeg.name = `${label}LowerLeg`;
    lowerLeg.position.set(0, -0.24, 0);
    leg.add(lowerLeg);

    const kneeCap = new THREE.Mesh(sharedGeometries.kneeCap, skinMat);
    lowerLeg.add(kneeCap);

    const calf = new THREE.Mesh(sharedGeometries.calf, skinMat);
    calf.castShadow = true;
    lowerLeg.add(calf);

    const sock = new THREE.Mesh(sharedGeometries.sock, materials.socksWhite);
    lowerLeg.add(sock);

    const cuff = new THREE.Mesh(sharedGeometries.sockCuff, materials.socksWhite);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.132;
    lowerLeg.add(cuff);

    const foot = new THREE.Group();
    foot.name = `${label}Foot`;
    foot.position.set(0, -0.24, 0);
    lowerLeg.add(foot);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.028, 0.018);
    foot.add(shoeGroup);

    const upper = new THREE.Mesh(sharedGeometries.shoeUpper, materials.shoesBlack);
    upper.castShadow = true;
    const sole = new THREE.Mesh(sharedGeometries.shoeSole, materials.shoeSoleMat);
    sole.position.y = -0.022;
    const collar = new THREE.Mesh(sharedGeometries.shoeCollar, materials.shoesBlack);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.024, -0.016);
    const strap = new THREE.Mesh(sharedGeometries.shoeStrap, materials.shoesBlack);
    strap.rotation.z = Math.PI / 2;
    strap.position.set(0, 0.018, 0.012);
    shoeGroup.add(upper, sole, collar, strap);

    return { hip, leg, lowerLeg, foot };
  };

  const leftLegGroup = buildLeg(-1, 'Left');
  const rightLegGroup = buildLeg(1, 'Right');

  let longSkirtSkeleton: THREE.Skeleton | null = null;
  if (longSkirtSkinnedMesh) {
    const skirtPelvisBone = new THREE.Bone();
    skirtPelvisBone.name = 'SkirtPelvisBone';
    pelvis.add(skirtPelvisBone);

    const skirtLeftThighBone = new THREE.Bone();
    skirtLeftThighBone.name = 'SkirtLeftThighBone';
    leftLegGroup.leg.add(skirtLeftThighBone);

    const skirtRightThighBone = new THREE.Bone();
    skirtRightThighBone.name = 'SkirtRightThighBone';
    rightLegGroup.leg.add(skirtRightThighBone);

    const skirtLeftShinBone = new THREE.Bone();
    skirtLeftShinBone.name = 'SkirtLeftShinBone';
    leftLegGroup.lowerLeg.add(skirtLeftShinBone);

    const skirtRightShinBone = new THREE.Bone();
    skirtRightShinBone.name = 'SkirtRightShinBone';
    rightLegGroup.lowerLeg.add(skirtRightShinBone);

    longSkirtSkeleton = new THREE.Skeleton([
      skirtPelvisBone,
      skirtLeftThighBone,
      skirtRightThighBone,
      skirtLeftShinBone,
      skirtRightShinBone,
    ]);
    root.updateMatrixWorld(true);
    longSkirtSkinnedMesh.bind(longSkirtSkeleton);
  }

  const allJoints: THREE.Group[] = [
    pelvis,
    torso,
    neck,
    head,
    leftArmGroup.shoulder,
    leftArmGroup.arm,
    leftArmGroup.forearm,
    leftArmGroup.hand,
    rightArmGroup.shoulder,
    rightArmGroup.arm,
    rightArmGroup.forearm,
    rightArmGroup.hand,
    leftLegGroup.hip,
    leftLegGroup.leg,
    leftLegGroup.lowerLeg,
    leftLegGroup.foot,
    rightLegGroup.hip,
    rightLegGroup.leg,
    rightLegGroup.lowerLeg,
    rightLegGroup.foot,
  ];

  return {
    root,
    pelvis,
    torso,
    neck,
    head,
    leftShoulder: leftArmGroup.shoulder,
    leftArm: leftArmGroup.arm,
    leftForearm: leftArmGroup.forearm,
    leftHand: leftArmGroup.hand,
    rightShoulder: rightArmGroup.shoulder,
    rightArm: rightArmGroup.arm,
    rightForearm: rightArmGroup.forearm,
    rightHand: rightArmGroup.hand,
    leftHip: leftLegGroup.hip,
    leftLeg: leftLegGroup.leg,
    leftLowerLeg: leftLegGroup.lowerLeg,
    leftFoot: leftLegGroup.foot,
    rightHip: rightLegGroup.hip,
    rightLeg: rightLegGroup.leg,
    rightLowerLeg: rightLegGroup.lowerLeg,
    rightFoot: rightLegGroup.foot,
    characterRoot: root,
    bodyPivot: pelvis,
    headPivot: head,
    leftUpperArm: leftArmGroup.arm,
    leftElbowPivot: leftArmGroup.forearm,
    rightUpperArm: rightArmGroup.arm,
    rightElbowPivot: rightArmGroup.forearm,
    leftHipPivot: leftLegGroup.hip,
    leftKneePivot: leftLegGroup.lowerLeg,
    rightHipPivot: rightLegGroup.hip,
    rightKneePivot: rightLegGroup.lowerLeg,
    leftElbow: leftArmGroup.forearm,
    leftWrist: leftArmGroup.hand,
    rightElbow: rightArmGroup.forearm,
    rightWrist: rightArmGroup.hand,
    leftKnee: leftLegGroup.lowerLeg,
    leftAnkle: leftLegGroup.foot,
    rightKnee: rightLegGroup.lowerLeg,
    rightAnkle: rightLegGroup.foot,
    leftHandAnchor: leftArmGroup.hand,
    rightHandAnchor: rightArmGroup.hand,
    skeleton: shirtSkeleton,
    bones: allJoints,
    disposeMaterials: () => {
      shirtSkeleton.dispose();
      longSkirtSkeleton?.dispose();
      customMaterials.forEach((m) => m.dispose());
    },
  };
}
