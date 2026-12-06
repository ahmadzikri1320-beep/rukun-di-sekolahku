import * as THREE from 'three';
import {
  createCharacterAnimationController,
  updateCharacterAnimation,
  type AnimatedCharacterController,
  type CharacterAnimationConfig,
} from './CharacterAnimator';
import {
  createStudentCharacter,
  type StudentAppearance,
  type StudentRig,
} from './CharacterModel';
import type { SchoolMaterials } from './materials';
import {
  CharacterAnimationState,
  auditCharacterRig,
  computePropTransferStage,
  computeTrianglePassState,
  type ActivityType,
} from '../utils/characterAnimationLogic';

export interface AnimatedActivityActor {
  id: string;
  activity: ActivityType;
  state: CharacterAnimationState;
  rig: StudentRig;
  controller: AnimatedCharacterController;
}

export interface SchoolActivitySystem {
  group: THREE.Group;
  actors: AnimatedActivityActor[];
  update: (dt: number, elapsed: number) => void;
  getAnimationStats: () => {
    actorCount: number;
    controllerCount: number;
    validRigCount: number;
    activeStates: string[];
  };
  dispose: () => void;
}

// Pre-allocated math helpers (zero per-frame GC inside render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();

function facePoint(x: number, z: number, tx: number, tz: number): number {
  return Math.atan2(tx - x, tz - z);
}

/**
 * Calibrated broom keeping bristles flush on the floor (y = 0.000 local)
 * when parented to RightHand during two-handed horizontal sweeping strokes.
 */
function createFloorFlushBroom(materials: SchoolMaterials): {
  broom: THREE.Group;
  disposables: THREE.Material[];
} {
  const broom = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.88, 10),
    materials.woodFurniture,
  );
  handle.position.y = -0.17;
  handle.castShadow = true;
  broom.add(handle);

  const headCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.055), materials.uniformRed);
  headCap.position.y = -0.605;
  broom.add(headCap);

  const bristleMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.92 });
  const bristles = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.095, 0.065), bristleMat);
  bristles.position.y = -0.632;
  bristles.castShadow = true;
  broom.add(bristles);

  return { broom, disposables: [bristleMat] };
}

function createWateringCanProp(): {
  can: THREE.Group;
  roseTip: THREE.Object3D;
  disposables: THREE.Material[];
} {
  const can = new THREE.Group();
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.42 });
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 });

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.17, 14), greenMat);
  tank.position.set(0, -0.06, 0.06);
  tank.castShadow = true;
  can.add(tank);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.012, 6, 12, Math.PI * 1.25),
    greenMat,
  );
  handle.position.set(0, 0.01, -0.02);
  handle.rotation.y = Math.PI / 2;
  can.add(handle);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.22, 8), greenMat);
  spout.position.set(0, -0.02, 0.19);
  spout.rotation.x = Math.PI / 3;
  can.add(spout);

  const rose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.04, 10), nozzleMat);
  rose.position.set(0, 0.04, 0.29);
  rose.rotation.x = -Math.PI * 0.35;
  can.add(rose);

  const roseTip = new THREE.Object3D();
  roseTip.position.set(0, 0.055, 0.315);
  can.add(roseTip);

  return { can, roseTip, disposables: [greenMat, nozzleMat] };
}

function createBookProp(
  coverColor: number,
  isOpen = false,
): {
  book: THREE.Group;
  turningPage?: THREE.Group;
  disposables: THREE.Material[];
} {
  const book = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.65 });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85 });

  if (isOpen) {
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.2), pageMat);
    leftPage.position.set(-0.072, 0.01, 0);
    leftPage.rotation.z = 0.1;
    const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.2), pageMat);
    rightPage.position.set(0.072, 0.01, 0);
    rightPage.rotation.z = -0.1;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.21), coverMat);
    spine.position.y = 0.002;

    const turningPage = new THREE.Group();
    turningPage.position.set(0, 0.024, 0);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.004, 0.19), pageMat);
    leaf.position.set(0.066, 0, 0);
    turningPage.add(leaf);

    book.add(spine, leftPage, rightPage, turningPage);
    return { book, turningPage, disposables: [coverMat, pageMat] };
  }

  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.034, 0.23), coverMat);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.22), pageMat);
  book.add(cover, pages);
  return { book, disposables: [coverMat, pageMat] };
}

function createSnackTrayProp(): { tray: THREE.Group; disposables: THREE.Material[] } {
  const tray = new THREE.Group();
  const trayMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 });
  const drinkMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.2), trayMat);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bunMat);
  bun.scale.set(1.1, 0.68, 1.0);
  bun.position.set(-0.05, 0.038, 0);

  const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.095, 10), drinkMat);
  drink.position.set(0.07, 0.055, 0);

  tray.add(plate, bun, drink);
  return { tray, disposables: [trayMat, bunMat, drinkMat] };
}

function createPencilProp(): { pencil: THREE.Group; disposables: THREE.Material[] } {
  const pencil = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 });
  const leadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const eraserMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.75 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 8), bodyMat);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.032, 8), tipMat);
  tip.position.y = 0.116;
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.012, 8), leadMat);
  lead.position.y = 0.132;
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.024, 8), eraserMat);
  eraser.position.y = -0.112;

  pencil.add(shaft, tip, lead, eraser);
  return { pencil, disposables: [bodyMat, tipMat, leadMat, eraserMat] };
}

export function createSchoolActivities(materials: SchoolMaterials): SchoolActivitySystem {
  const group = new THREE.Group();
  group.name = 'school-activities';

  const actors: AnimatedActivityActor[] = [];
  const extraMaterials: THREE.Material[] = [];
  const propUpdaters: Array<(elapsed: number) => void> = [];

  const trackMats = (mats: THREE.Material[]) => {
    extraMaterials.push(...mats);
  };

  const spawnStudent = (
    appearance: StudentAppearance,
    x: number,
    y: number,
    z: number,
    rotY: number,
    animConfig: CharacterAnimationConfig,
  ): StudentRig => {
    const rig = createStudentCharacter(appearance, materials);
    rig.root.position.set(x, y, z);
    rig.root.rotation.y = rotY;
    group.add(rig.root);

    const controller = createCharacterAnimationController(appearance.id, rig, animConfig);
    actors.push({
      id: appearance.id,
      activity: animConfig.activity,
      state: controller.state,
      rig,
      controller,
    });
    return rig;
  };

  const SKIN = {
    fairWarm: 0xf1c7a3,
    mediumWarm: 0xe2af83,
    tanSawo: 0xc98d5f,
    deepTan: 0xb3774c,
  };
  const HAIR = {
    black: 0x1a1615,
    darkBrown: 0x2d211b,
  };

  // =========================================================================
  // 0. GEDUNG SEKOLAH TERAS ACTIVITIES (Veranda Floor y = 0.375)
  // =========================================================================
  spawnStudent(
    { id: 'ged-greet-1', gender: 'girl', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'hijab', hijabColor: 0xf8fafc, expression: 'warm-smile', faceShape: 'round', backpackColor: 0xff927e, scale: 1.18 },
    -5.05, 0.375, -5.55, facePoint(-5.05, -5.55, -4.45, -5.55),
    { activity: 'greet', variant: 'bow-salam', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'ged-greet-2', gender: 'boy', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'spiky-tuft', expression: 'excited', faceShape: 'oval', backpackColor: 0x79c9f5, accessory: 'watch', accessoryColor: 0x2563eb, scale: 1.22 },
    -4.45, 0.375, -5.55, facePoint(-4.45, -5.55, -5.05, -5.55),
    { activity: 'greet', variant: 'wave-right', phaseOffsetSeconds: 0.4 },
  );

  // =========================================================================
  // 1. HALAMAN SEKOLAH ACTIVITIES (Ground y = 0.05, Play Court y = 0.07)
  // =========================================================================
  spawnStudent(
    { id: 'hal-greet-a', gender: 'boy', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'side-sweep', expression: 'happy', faceShape: 'chubby', backpackColor: 0xffd66b, scale: 1.2 },
    -2.2, 0.05, -2.85, facePoint(-2.2, -2.85, -1.7, -2.68),
    { activity: 'greet', variant: 'handshake', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'hal-greet-b', gender: 'girl', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'hijab', hijabColor: 0xf8fafc, expression: 'warm-smile', faceShape: 'round', backpackColor: 0xb9a5f5, scale: 1.17 },
    -1.7, 0.05, -2.68, facePoint(-1.7, -2.68, -2.2, -2.85),
    { activity: 'greet', variant: 'handshake', phaseOffsetSeconds: 0.0 },
  );

  const soccerBall = new THREE.Group();
  const ballWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const ballSeamMat = new THREE.MeshBasicMaterial({ color: 0x334155, wireframe: true });
  trackMats([ballWhiteMat, ballSeamMat]);

  const ballCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), ballWhiteMat);
  ballCore.castShadow = true;
  const ballSeam = new THREE.Mesh(new THREE.IcosahedronGeometry(0.142, 0), ballSeamMat);
  soccerBall.add(ballCore, ballSeam);
  const p1X = 0.45;
  const p1Z = 4.15;
  const p2X = 2.15;
  const p2Z = 3.55;
  const p3X = 1.65;
  const p3Z = 5.25;
  const trioCenterX = (p1X + p2X + p3X) / 3;
  const trioCenterZ = (p1Z + p2Z + p3Z) / 3;

  const kickSpotFor = (px: number, pz: number) => {
    const dx = trioCenterX - px;
    const dz = trioCenterZ - pz;
    const len = Math.hypot(dx, dz) || 1;
    return {
      x: px + (dx / len) * 0.32,
      z: pz + (dz / len) * 0.32,
    };
  };

  const kickSpots = [
    kickSpotFor(p1X, p1Z),
    kickSpotFor(p2X, p2Z),
    kickSpotFor(p3X, p3Z),
  ] as const;
  const _ballRollAxis = new THREE.Vector3(0, 0, 1);

  soccerBall.position.set(kickSpots[0].x, 0.21, kickSpots[0].z);
  group.add(soccerBall);

  spawnStudent(
    { id: 'hal-play-1', gender: 'boy', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'curly-mop', expression: 'excited', faceShape: 'round', accessory: 'watch', accessoryColor: 0xf59e0b, scale: 1.21 },
    p1X, 0.07, p1Z, facePoint(p1X, p1Z, trioCenterX, trioCenterZ),
    { activity: 'walk', variant: 'pass-trio-1', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'hal-play-2', gender: 'girl', skinTone: SKIN.mediumWarm, hairColor: HAIR.darkBrown, hairStyle: 'twin-buns', expression: 'happy', faceShape: 'chubby', accessory: 'hairclip', accessoryColor: 0xff927e, scale: 1.18 },
    p2X, 0.07, p2Z, facePoint(p2X, p2Z, trioCenterX, trioCenterZ),
    { activity: 'walk', variant: 'pass-trio-2', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'hal-play-3', gender: 'boy', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'spiky-tuft', expression: 'excited', faceShape: 'oval', scale: 1.23 },
    p3X, 0.07, p3Z, facePoint(p3X, p3Z, trioCenterX, trioCenterZ),
    { activity: 'walk', variant: 'pass-trio-3', phaseOffsetSeconds: 0.0 },
  );

  propUpdaters.push((elapsed) => {
    const pass = computeTrianglePassState(elapsed);
    const start = kickSpots[pass.fromPlayer];
    const end = kickSpots[pass.toPlayer];
    const bx = THREE.MathUtils.lerp(start.x, end.x, pass.travelAlpha);
    const bz = THREE.MathUtils.lerp(start.z, end.z, pass.travelAlpha);
    soccerBall.position.set(bx, 0.21 + pass.bounceHeight, bz);

    const dx = end.x - start.x;
    const dz = end.z - start.z;
    if (dx !== 0 || dz !== 0) {
      _ballRollAxis.set(dz, 0, -dx).normalize();
      soccerBall.setRotationFromAxisAngle(_ballRollAxis, pass.travelAlpha * Math.PI * 2.0);
    }
  });

  spawnStudent(
    { id: 'hal-invite-1', gender: 'boy', skinTone: SKIN.deepTan, hairColor: HAIR.black, hairStyle: 'wavy-crop', expression: 'surprised', faceShape: 'round', scale: 1.19 },
    4.72, 0.05, -0.3, -Math.PI * 0.5,
    { activity: 'greet', basePosture: 'seated-bench', variant: 'bench-accept', idleToggleInterval: 5.5 },
  );
  spawnStudent(
    { id: 'hal-invite-2', gender: 'girl', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'braided-tails', expression: 'encouraging', faceShape: 'oval', backpackColor: 0x8edb87, accessory: 'headband', accessoryColor: 0xffd66b, scale: 1.19 },
    4.02, 0.05, -0.16, facePoint(4.02, -0.16, 4.72, -0.3),
    { activity: 'greet', variant: 'invite-wave', phaseOffsetSeconds: 0.3 },
  );

  // =========================================================================
  // 2. RUANG KELAS ACTIVITIES (Classroom Floor y = 0.375)
  // =========================================================================
  // A. Helping friend take & pass a book (Character 1 bends to pick up -> lifts -> extends to Character 2)
  const { book: reachBook, disposables: rbMats } = createBookProp(0x2563eb, false);
  trackMats(rbMats);
  group.add(reachBook);

  const helperClass = spawnStudent(
    { id: 'cls-help-1', gender: 'boy', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'short-parted', expression: 'warm-smile', faceShape: 'oval', backpackColor: 0x79c9f5, scale: 1.24 },
    -14.32, 0.375, -1.22, -Math.PI * 0.5,
    { activity: 'help', variant: 'shelf-helper', phaseOffsetSeconds: 0.0 },
  );
  const helperBeneficiary = spawnStudent(
    { id: 'cls-help-2', gender: 'girl', skinTone: SKIN.fairWarm, hairColor: HAIR.darkBrown, hairStyle: 'ponytail', expression: 'mild-sad', faceShape: 'round', accessory: 'hairclip', accessoryColor: 0x79c9f5, scale: 1.15 },
    -13.78, 0.375, -0.92, facePoint(-13.78, -0.92, -14.32, -1.22),
    { activity: 'help', variant: 'shelf-beneficiary', phaseOffsetSeconds: 0.0 },
  );

  propUpdaters.push((elapsed) => {
    const phase = (elapsed % 4.4) / 4.4;
    const { blendToB } = computePropTransferStage(phase);
    helperClass.rightHand.getWorldPosition(_v1);
    helperClass.leftHand.getWorldPosition(_v3);
    _v1.lerp(_v3, 0.35);

    helperBeneficiary.leftHand.getWorldPosition(_v2);
    helperBeneficiary.rightHand.getWorldPosition(_v3);
    _v2.lerp(_v3, 0.5);

    reachBook.position.lerpVectors(_v1, _v2, blendToB);
    reachBook.position.y += 0.03;
    reachBook.rotation.set(0.15, Math.PI * 0.25 + blendToB * 0.38, 0);
  });

  // B. Group discussion around open textbook on Desk 1
  const { book: discBook, disposables: dbMats } = createBookProp(0x0ea5e9, true);
  trackMats(dbMats);
  discBook.position.set(-11.12, 1.025, -1.8);
  group.add(discBook);

  spawnStudent(
    { id: 'cls-disc-1', gender: 'girl', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'hijab', hijabColor: 0xf1f5f9, expression: 'encouraging', faceShape: 'round', scale: 1.18 },
    -11.5, 0.375, -1.30, Math.PI,
    { activity: 'study', basePosture: 'seated-chair', variant: 'pointer', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'cls-disc-2', gender: 'boy', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'wavy-crop', expression: 'focused', faceShape: 'oval', accessory: 'glasses', scale: 1.2 },
    -10.9, 0.375, -1.30, Math.PI,
    { activity: 'study', basePosture: 'seated-chair', variant: 'listener-a', phaseOffsetSeconds: 0.7 },
  );
  spawnStudent(
    { id: 'cls-disc-3', gender: 'girl', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'neat-bob', expression: 'warm-smile', faceShape: 'chubby', accessory: 'headband', accessoryColor: 0xff927e, scale: 1.19 },
    -10.42, 0.375, -1.8, -Math.PI * 0.5,
    { activity: 'study', basePosture: 'standing', variant: 'listener-b', phaseOffsetSeconds: 1.4 },
  );

  // C. Sharing a pencil across Desk 2
  const { pencil: sharePencil, disposables: spMats } = createPencilProp();
  trackMats(spMats);
  group.add(sharePencil);

  const sharer = spawnStudent(
    { id: 'cls-share-1', gender: 'boy', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'side-sweep', expression: 'warm-smile', faceShape: 'round', scale: 1.21 },
    -8.5, 0.375, -1.30, Math.PI * 0.85,
    { activity: 'share', basePosture: 'seated-chair', variant: 'pencil-giver', phaseOffsetSeconds: 0.0 },
  );
  const pencilReceiver = spawnStudent(
    { id: 'cls-share-2', gender: 'girl', skinTone: SKIN.deepTan, hairColor: HAIR.black, hairStyle: 'twin-pigtails', expression: 'surprised', faceShape: 'chubby', accessory: 'hairclip', accessoryColor: 0xffd66b, scale: 1.18 },
    -7.9, 0.375, -1.30, -Math.PI * 0.85,
    { activity: 'share', basePosture: 'seated-chair', variant: 'pencil-receiver', phaseOffsetSeconds: 0.0 },
  );

  propUpdaters.push((elapsed) => {
    const phase = (elapsed % 4.4) / 4.4;
    const { blendToB } = computePropTransferStage(phase);
    sharer.leftHand.getWorldPosition(_v1);
    pencilReceiver.rightHand.getWorldPosition(_v2);

    sharePencil.position.lerpVectors(_v1, _v2, blendToB);
    sharePencil.position.y += 0.025 + Math.sin(blendToB * Math.PI) * 0.04;
    sharePencil.rotation.set(0.15, 0.25, Math.PI / 2 - 0.15 + blendToB * 0.3);
  });

  // D. Sweeping classroom floor together (broom attached to RightHand)
  const dustMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
  trackMats([dustMat]);
  [
    [-8.48, 0.378, 3.16],
    [-8.42, 0.378, 3.22],
    [-7.78, 0.378, 3.48],
  ].forEach(([dx, dy, dz]) => {
    const speck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.05), dustMat);
    speck.position.set(dx, dy, dz);
    group.add(speck);
  });

  const sweepClass1 = spawnStudent(
    { id: 'cls-piket-1', gender: 'boy', skinTone: SKIN.fairWarm, hairColor: HAIR.darkBrown, hairStyle: 'curly-mop', expression: 'happy', faceShape: 'round', scale: 1.21 },
    -8.72, 0.375, 2.82, Math.PI * 0.22,
    { activity: 'sweep', phaseOffsetSeconds: 0.0 },
  );
  const { broom: broomClass1, disposables: bc1 } = createFloorFlushBroom(materials);
  trackMats(bc1);
  broomClass1.rotation.x = 0.58;
  broomClass1.rotation.z = -0.16;
  sweepClass1.rightHand.add(broomClass1);

  const sweepClass2 = spawnStudent(
    { id: 'cls-piket-2', gender: 'girl', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'braided-tails', expression: 'warm-smile', faceShape: 'oval', accessory: 'hairclip', accessoryColor: 0x8edb87, scale: 1.18 },
    -7.45, 0.375, 3.22, -Math.PI * 0.32,
    { activity: 'sweep', phaseOffsetSeconds: 1.0 },
  );
  const { broom: broomClass2, disposables: bc2 } = createFloorFlushBroom(materials);
  trackMats(bc2);
  broomClass2.rotation.x = 0.58;
  broomClass2.rotation.z = -0.16;
  sweepClass2.rightHand.add(broomClass2);

  // =========================================================================
  // 3. PERPUSTAKAAN ACTIVITIES (Library Floor y = 0.375, Rug top y = 0.398)
  // =========================================================================
  const { book: tableBook, turningPage: tableTurnPage, disposables: tbMats } = createBookProp(0x0284c7, true);
  trackMats(tbMats);
  tableBook.position.set(11.35, 1.025, -6.83);
  group.add(tableBook);

  spawnStudent(
    { id: 'lib-read-1', gender: 'boy', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'short-parted', expression: 'focused', faceShape: 'oval', accessory: 'glasses', scale: 1.2 },
    10.76, 0.375, -6.83, Math.PI * 0.5,
    { activity: 'read', basePosture: 'seated-chair', variant: 'desk-page-turn', phaseOffsetSeconds: 0.0 },
  );

  propUpdaters.push((elapsed) => {
    if (!tableTurnPage) return;
    const p = (elapsed % 4.2) / 4.2;
    const flip = p > 0.2 && p < 0.68 ? Math.sin(((p - 0.2) / 0.48) * Math.PI) : 0;
    tableTurnPage.rotation.z = flip * (Math.PI * 0.92);
  });

  const { book: sharedLibBook, turningPage: rugTurnPage, disposables: slbMats } = createBookProp(0x7c3aed, true);
  trackMats(slbMats);
  sharedLibBook.position.set(10.6, 0.402, -2.92);
  group.add(sharedLibBook);

  spawnStudent(
    { id: 'lib-pair-1', gender: 'girl', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'hijab', hijabColor: 0xe0e7ff, expression: 'warm-smile', faceShape: 'round', scale: 1.18 },
    10.24, 0.398, -3.25, facePoint(10.24, -3.25, 10.6, -2.92),
    { activity: 'read', basePosture: 'bersila', variant: 'rug-left', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'lib-pair-2', gender: 'girl', skinTone: SKIN.tanSawo, hairColor: HAIR.darkBrown, hairStyle: 'twin-buns', expression: 'happy', faceShape: 'chubby', accessory: 'hairclip', accessoryColor: 0xb9a5f5, scale: 1.16 },
    10.96, 0.398, -3.25, facePoint(10.96, -3.25, 10.6, -2.92),
    { activity: 'read', basePosture: 'bersila', variant: 'rug-right', phaseOffsetSeconds: 1.4 },
  );

  propUpdaters.push((elapsed) => {
    if (!rugTurnPage) return;
    const p = (elapsed % 4.2) / 4.2;
    const flip = p > 0.24 && p < 0.68 ? Math.sin(((p - 0.24) / 0.44) * Math.PI) : 0;
    rugTurnPage.rotation.z = flip * (Math.PI * 0.92);
  });

  // Walking to bookcase & returning book onto shelf
  const { book: returnBook, disposables: retMats } = createBookProp(0x059669, false);
  trackMats(retMats);
  returnBook.rotation.x = Math.PI / 2;
  returnBook.position.set(0, 0.02, 0.07);

  const bookReturner = spawnStudent(
    { id: 'lib-return', gender: 'boy', skinTone: SKIN.deepTan, hairColor: HAIR.black, hairStyle: 'spiky-tuft', expression: 'focused', faceShape: 'round', backpackColor: 0x8edb87, scale: 1.22 },
    14.08, 0.375, -4.6, Math.PI * 0.5,
    { activity: 'walk', variant: 'return-walk', phaseOffsetSeconds: 0.0 },
  );
  bookReturner.rightHand.add(returnBook);

  // Library counter queue
  const { book: regBook, disposables: regMats } = createBookProp(0xd97706, true);
  trackMats(regMats);
  regBook.position.set(7.2, 1.195, -2.9);
  group.add(regBook);

  [8.08, 8.84].forEach((qx, idx) => {
    const { book: qBook, disposables: qbMats } = createBookProp(idx === 0 ? 0xdc2626 : 0x0284c7, false);
    trackMats(qbMats);
    qBook.rotation.x = 0.35;
    qBook.position.set(-0.08, -0.01, 0.06);

    const qStudent = spawnStudent(
      {
        id: `lib-queue-${idx}`,
        gender: idx === 0 ? 'girl' : 'boy',
        skinTone: idx === 0 ? SKIN.mediumWarm : SKIN.fairWarm,
        hairColor: HAIR.black,
        hairStyle: idx === 0 ? 'ponytail' : 'side-sweep',
        expression: idx === 0 ? 'warm-smile' : 'calm',
        faceShape: idx === 0 ? 'oval' : 'round',
        backpackColor: idx === 0 ? 0xff927e : 0x79c9f5,
        accessory: idx === 0 ? 'headband' : 'watch',
        accessoryColor: idx === 0 ? 0x79c9f5 : 0xef4444,
        scale: idx === 0 ? 1.18 : 1.22,
      },
      qx, 0.375, -2.9, -Math.PI * 0.5,
      {
        activity: 'greet',
        variant: 'queue-wait',
        phaseOffsetSeconds: idx * 1.1,
        idleToggleInterval: 4.5 + idx * 1.1,
      },
    );
    qStudent.rightHand.add(qBook);
  });

  // Penjaga Perpustakaan (Ibu Pustakawan) tending borrowing logbook & welcoming students
  const stamperMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
  trackMats([stamperMat]);
  const stamper = new THREE.Group();
  const stampBase = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.04), stamperMat);
  const stampKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.045, 8), stamperMat);
  stampKnob.position.y = 0.03;
  stamper.add(stampBase, stampKnob);
  stamper.position.set(0, -0.02, 0.04);

  const librarian = spawnStudent(
    {
      id: 'lib-staff',
      role: 'librarian',
      gender: 'girl',
      skinTone: SKIN.mediumWarm,
      hairColor: HAIR.black,
      hairStyle: 'hijab',
      hijabColor: 0xfde68a,
      expression: 'warm-smile',
    },
    6.48, 0.375, -2.9, Math.PI * 0.5,
    { activity: 'greet', variant: 'librarian-desk', phaseOffsetSeconds: 0.2 },
  );
  librarian.rightHand.add(stamper);

  // =========================================================================
  // 4. KANTIN ACTIVITIES (Canteen Floor y = 0.265)
  // =========================================================================
  // Penjaga Kantin (Ibu Kantin) behind counter serving healthy snacks to queuing students
  const servePlateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const serveBunMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
  trackMats([servePlateMat, serveBunMat]);
  const serveProp = new THREE.Group();
  const servePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.018, 12), servePlateMat);
  const serveBun = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), serveBunMat);
  serveBun.scale.set(1, 0.65, 1);
  serveBun.position.y = 0.028;
  serveProp.add(servePlate, serveBun);
  serveProp.position.set(0, -0.015, 0.06);

  const canteenKeeper = spawnStudent(
    {
      id: 'kan-staff',
      role: 'canteen-staff',
      gender: 'girl',
      skinTone: SKIN.tanSawo,
      hairColor: HAIR.black,
      hairStyle: 'neat-bob',
      expression: 'happy',
    },
    15.05, 0.265, 4.2, -Math.PI * 0.5,
    { activity: 'greet', variant: 'canteen-serve', phaseOffsetSeconds: 0.4 },
  );
  canteenKeeper.rightHand.add(serveProp);

  [13.0, 12.18, 11.38].forEach((qx, idx) => {
    spawnStudent(
      {
        id: `kan-queue-${idx}`,
        gender: idx % 2 === 0 ? 'girl' : 'boy',
        skinTone: [SKIN.fairWarm, SKIN.tanSawo, SKIN.mediumWarm][idx],
        hairColor: HAIR.black,
        hairStyle: idx === 0 ? 'hijab' : idx === 1 ? 'curly-mop' : 'braided-tails',
        hijabColor: 0xf8fafc,
        expression: idx === 0 ? 'excited' : idx === 1 ? 'happy' : 'warm-smile',
        faceShape: (['round', 'chubby', 'oval'] as const)[idx],
        backpackColor: [0xffd66b, 0x79c9f5, 0xff927e][idx],
        accessory: idx === 2 ? 'hairclip' : 'none',
        accessoryColor: 0xffd66b,
        scale: [1.18, 1.22, 1.16][idx],
      },
      qx, 0.265, 4.2, Math.PI * 0.5,
      {
        activity: 'greet',
        variant: idx === 0 ? 'queue-front' : 'queue-wait',
        phaseOffsetSeconds: idx * 0.85,
        idleToggleInterval: idx === 0 ? 0 : 4.2 + idx * 0.8,
      },
    );
  });

  const { tray: sharedTray, disposables: stMats } = createSnackTrayProp();
  trackMats(stMats);
  group.add(sharedTray);

  const giver = spawnStudent(
    { id: 'kan-give', gender: 'boy', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'wavy-crop', expression: 'encouraging', faceShape: 'oval', scale: 1.21 },
    8.06, 0.265, 5.4, -Math.PI * 0.5,
    { activity: 'share', variant: 'tray-giver', phaseOffsetSeconds: 0.0 },
  );
  const snackReceiver = spawnStudent(
    { id: 'kan-receive', gender: 'girl', skinTone: SKIN.fairWarm, hairColor: HAIR.darkBrown, hairStyle: 'neat-bob', expression: 'happy', faceShape: 'round', accessory: 'headband', accessoryColor: 0x79c9f5, scale: 1.18 },
    7.36, 0.265, 5.4, Math.PI * 0.5,
    { activity: 'share', variant: 'tray-receiver', phaseOffsetSeconds: 0.0 },
  );

  propUpdaters.push((elapsed) => {
    const phase = (elapsed % 4.4) / 4.4;
    const { blendToB } = computePropTransferStage(phase);

    giver.leftHand.getWorldPosition(_v1);
    giver.rightHand.getWorldPosition(_v3);
    _v1.lerp(_v3, 0.5);

    snackReceiver.leftHand.getWorldPosition(_v2);
    snackReceiver.rightHand.getWorldPosition(_v3);
    _v2.lerp(_v3, 0.5);

    sharedTray.position.lerpVectors(_v1, _v2, blendToB);
    sharedTray.position.y += 0.025;
    sharedTray.rotation.set(0, Math.PI * 0.5, 0);
  });

  const { tray: plate1, disposables: p1Mats } = createSnackTrayProp();
  const { tray: plate2, disposables: p2Mats } = createSnackTrayProp();
  trackMats([...p1Mats, ...p2Mats]);
  plate1.position.set(9.7, 0.925, 8.62);
  plate2.position.set(10.5, 0.925, 8.98);
  group.add(plate1, plate2);

  spawnStudent(
    { id: 'kan-eat-1', gender: 'boy', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'spiky-tuft', expression: 'excited', faceShape: 'chubby', scale: 1.2 },
    9.7, 0.265, 8.04, facePoint(9.7, 8.04, 10.5, 9.56),
    { activity: 'greet', basePosture: 'seated-chair', variant: 'eat-right', phaseOffsetSeconds: 0.0 },
  );
  spawnStudent(
    { id: 'kan-eat-2', gender: 'girl', skinTone: SKIN.deepTan, hairColor: HAIR.black, hairStyle: 'twin-buns', expression: 'warm-smile', faceShape: 'round', accessory: 'glasses', scale: 1.17 },
    10.5, 0.265, 9.56, facePoint(10.5, 9.56, 9.7, 8.04),
    { activity: 'greet', basePosture: 'seated-chair', variant: 'eat-left', phaseOffsetSeconds: 1.5 },
  );

  // =========================================================================
  // 5. TAMAN SEKOLAH ACTIVITIES (Ground y = 0.03)
  // =========================================================================
  // A. Two-handed watering can + spout-synced droplets
  const dropletMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });
  trackMats([dropletMat]);

  const { can: can1, roseTip: tip1, disposables: c1Mats } = createWateringCanProp();
  const { can: can2, roseTip: tip2, disposables: c2Mats } = createWateringCanProp();
  trackMats([...c1Mats, ...c2Mats]);

  const waterer1 = spawnStudent(
    { id: 'tam-water-1', gender: 'girl', skinTone: SKIN.mediumWarm, hairColor: HAIR.black, hairStyle: 'hijab', hijabColor: 0xfef3c7, expression: 'excited', faceShape: 'round', scale: 1.19 },
    -13.0, 0.03, 9.62, Math.PI * 0.94,
    { activity: 'water', phaseOffsetSeconds: 0.0 },
  );
  can1.position.set(-0.075, -0.02, 0.04);
  can1.rotation.x = 1.02;
  waterer1.rightHand.add(can1);

  const waterer2 = spawnStudent(
    { id: 'tam-water-2', gender: 'boy', skinTone: SKIN.fairWarm, hairColor: HAIR.black, hairStyle: 'side-sweep', expression: 'warm-smile', faceShape: 'oval', accessory: 'watch', accessoryColor: 0x10b981, scale: 1.22 },
    -11.35, 0.03, 9.62, -Math.PI * 0.94,
    { activity: 'water', phaseOffsetSeconds: 1.2 },
  );
  can2.position.set(-0.075, -0.02, 0.04);
  can2.rotation.x = 1.02;
  waterer2.rightHand.add(can2);

  const waterDroplets: Array<{
    mesh: THREE.Mesh;
    emitter: THREE.Object3D;
    phaseOffset: number;
    actorPhase: number;
    spreadX: number;
  }> = [];

  [tip1, tip2].forEach((emitter, wIdx) => {
    for (let d = 0; d < 5; d++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), dropletMat);
      group.add(drop);
      waterDroplets.push({
        mesh: drop,
        emitter,
        phaseOffset: d * 0.2,
        actorPhase: wIdx === 0 ? 0.0 : 1.2,
        spreadX: (d - 2) * 0.032,
      });
    }
  });

  propUpdaters.push((elapsed) => {
    for (let i = 0; i < waterDroplets.length; i++) {
      const d = waterDroplets[i];
      const actorCycle = ((elapsed + d.actorPhase) % 3.6) / 3.6;
      const pouring = actorCycle > 0.16 && actorCycle < 0.78;
      d.mesh.visible = pouring;
      if (!pouring) continue;

      d.emitter.getWorldPosition(_v1);
      const cycle = (elapsed * 2.1 + d.phaseOffset) % 1;
      d.mesh.position.set(
        _v1.x + d.spreadX * cycle,
        _v1.y - cycle * 0.44,
        _v1.z - cycle * 0.16,
      );
      d.mesh.scale.setScalar(0.65 + (1 - cycle) * 0.48);
    }
  });

  // B. Garden path sweeping
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  trackMats([leafMat]);
  [
    [-8.85, 0.045, 9.65],
    [-8.95, 0.045, 9.52],
    [-8.78, 0.045, 9.48],
  ].forEach(([lx, ly, lz]) => {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.05), leafMat);
    leaf.position.set(lx, ly, lz);
    leaf.rotation.y = lx * 2;
    group.add(leaf);
  });

  const gardenSweeper = spawnStudent(
    { id: 'tam-sweep', gender: 'boy', skinTone: SKIN.tanSawo, hairColor: HAIR.black, hairStyle: 'short-parted', expression: 'focused', faceShape: 'round', scale: 1.21 },
    -8.45, 0.03, 9.85, -Math.PI * 0.34,
    { activity: 'sweep', phaseOffsetSeconds: 0.4 },
  );
  const { broom: gardenBroom, disposables: gbMats } = createFloorFlushBroom(materials);
  trackMats(gbMats);
  gardenBroom.rotation.x = 0.58;
  gardenBroom.rotation.z = -0.16;
  gardenSweeper.rightHand.add(gardenBroom);

  // C. Garden litter pickup & disposal
  const litterMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 });
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
  trackMats([litterMat, bottleMat]);

  const groundLitter = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), litterMat);
  groundLitter.position.set(-7.75, 0.07, 11.72);
  group.add(groundLitter);

  const cleaner1 = spawnStudent(
    { id: 'tam-clean-1', gender: 'girl', skinTone: SKIN.deepTan, hairColor: HAIR.black, hairStyle: 'twin-pigtails', expression: 'warm-smile', faceShape: 'chubby', accessory: 'hairclip', accessoryColor: 0xff927e, scale: 1.17 },
    -8.08, 0.03, 11.68, facePoint(-8.08, 11.68, -7.75, 11.72),
    { activity: 'clean', variant: 'crouch-pickup', phaseOffsetSeconds: 0.0 },
  );
  const pickedPaper = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), litterMat);
  pickedPaper.position.set(0, -0.02, 0.02);
  cleaner1.leftHand.add(pickedPaper);

  propUpdaters.push((elapsed) => {
    const p = (elapsed % 4.6) / 4.6;
    if (p > 0.2 && p < 0.78) {
      cleaner1.rightHand.getWorldPosition(_v1);
      const tossAlpha = p < 0.48 ? 0 : Math.min(1, (p - 0.48) / 0.25);
      _v2.set(-7.42, 0.64, 12.1);
      groundLitter.position.lerpVectors(_v1, _v2, tossAlpha);
    } else {
      groundLitter.position.set(-7.75, 0.07, 11.72);
    }
  });

  const cleaner2 = spawnStudent(
    { id: 'tam-clean-2', gender: 'boy', skinTone: SKIN.mediumWarm, hairColor: HAIR.darkBrown, hairStyle: 'curly-mop', expression: 'happy', faceShape: 'oval', backpackColor: 0xb9a5f5, scale: 1.2 },
    -6.48, 0.03, 11.95, facePoint(-6.48, 11.95, -6.94, 12.1),
    { activity: 'clean', variant: 'bin-dispose', phaseOffsetSeconds: 0.6 },
  );
  const heldBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.13, 10), bottleMat);
  heldBottle.rotation.x = Math.PI / 2;
  heldBottle.position.set(0, -0.03, 0.04);
  cleaner2.rightHand.add(heldBottle);

  return {
    group,
    actors,
    update: (dt: number, elapsed: number) => {
      // 1. Update each character's independent procedural controller via updateCharacterAnimation
      for (let i = 0; i < actors.length; i++) {
        updateCharacterAnimation(actors[i].controller, dt);
        actors[i].state = actors[i].controller.state;
      }

      // 2. Propagate world matrices so world-space props follow hands accurately
      group.updateMatrixWorld(true);

      // 3. Synchronize shared props, soccer ball pass, page flips, and watering droplets
      for (let i = 0; i < propUpdaters.length; i++) {
        propUpdaters[i](elapsed);
      }
    },
    getAnimationStats: () => {
      let validRigCount = 0;
      const stateSet = new Set<string>();
      for (const actor of actors) {
        if (auditCharacterRig(actor.rig).valid) validRigCount++;
        stateSet.add(actor.controller.state);
      }
      return {
        actorCount: actors.length,
        controllerCount: actors.length,
        validRigCount,
        activeStates: Array.from(stateSet),
      };
    },
    dispose: () => {
      actors.forEach((a) => {
        a.rig.disposeMaterials();
      });
      extraMaterials.forEach((m) => m.dispose());
    },
  };
}
