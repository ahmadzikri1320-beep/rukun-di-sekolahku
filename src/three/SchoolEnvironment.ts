import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SchoolMaterials } from './materials';

export interface SchoolEnvironmentResult {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface CloudActor {
  mesh: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  driftAmp: number;
  speed: number;
  phase: number;
}

interface ButterflyActor {
  root: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  centerX: number;
  centerY: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

interface BirdActor {
  root: THREE.Group;
  baseY: number;
  baseRotY: number;
  phase: number;
}

interface FlyingBirdActor {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  centerX: number;
  centerZ: number;
  baseY: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

interface WindSwayActor {
  pivot: THREE.Object3D;
  phase: number;
  ampX: number;
  ampZ: number;
  speed: number;
}

interface WaterDropletActor {
  mesh: THREE.Mesh;
  phase: number;
}

function addAoStrip(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  rotY: number,
  materials: SchoolMaterials,
): void {
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), materials.aoStrip);
  strip.rotation.x = -Math.PI / 2;
  strip.rotation.z = rotY;
  strip.position.set(x, y, z);
  parent.add(strip);
}

function createShadeTree(
  scale: number,
  materials: SchoolMaterials,
  paletteOffset: number,
): THREE.Group {
  const tree = new THREE.Group();

  const groundShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4 * scale, 3.4 * scale),
    materials.contactShadow,
  );
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = 0.015;
  tree.add(groundShadow);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17 * scale, 0.3 * scale, 1.9 * scale, 12),
    materials.trunkBark,
  );
  trunk.position.y = 0.95 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  for (let r = 0; r < 4; r++) {
    const angle = (r * Math.PI) / 2 + 0.35;
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * scale, 0.14 * scale, 0.42 * scale, 8),
      materials.trunkBark,
    );
    root.position.set(Math.cos(angle) * 0.22 * scale, 0.15 * scale, Math.sin(angle) * 0.22 * scale);
    root.rotation.set(Math.sin(angle) * 0.45, 0, -Math.cos(angle) * 0.45);
    tree.add(root);
  }

  const branchConfigs: Array<[number, number, number, number, number]> = [
    [0.25, 1.72, 0.15, 0.3, -0.55],
    [-0.28, 1.68, -0.1, -0.25, 0.58],
    [0.05, 1.78, -0.25, -0.5, 0.1],
  ];
  branchConfigs.forEach(([bx, by, bz, rx, rz]) => {
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07 * scale, 0.12 * scale, 0.85 * scale, 8),
      materials.trunkBark,
    );
    branch.position.set(bx * scale, by * scale, bz * scale);
    branch.rotation.set(rx, 0, rz);
    tree.add(branch);
  });

  const canopyPivot = new THREE.Group();
  const pivotY = 2.0 * scale;
  canopyPivot.position.set(0, pivotY, 0);

  // Rounded stylized multi-sphere canopy clusters
  const canopyBlobs: Array<[number, number, number, number, number]> = [
    [0, 2.55, 0, 1.06, 0],
    [-0.68, 2.24, 0.36, 0.78, 1],
    [0.68, 2.28, 0.26, 0.76, 2],
    [0.16, 2.34, -0.68, 0.82, 3],
    [-0.26, 2.94, -0.1, 0.74, 2],
    [0.36, 2.84, 0.18, 0.64, 1],
  ];
  canopyBlobs.forEach(([cx, cy, cz, cr, idx]) => {
    const mat = materials.foliagePalette[(idx + paletteOffset) % materials.foliagePalette.length];
    const blob = new THREE.Mesh(new THREE.SphereGeometry(cr * scale, 16, 12), mat);
    blob.position.set(cx * scale, cy * scale - pivotY, cz * scale);
    blob.scale.set(1.08, 0.84, 1.04);
    blob.castShadow = true;
    blob.receiveShadow = true;
    canopyPivot.add(blob);
  });

  tree.add(canopyPivot);
  tree.userData.canopyPivot = canopyPivot;
  return tree;
}

function createBlossomTree(scale: number, materials: SchoolMaterials): THREE.Group {
  const tree = new THREE.Group();

  const groundShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1 * scale, 3.1 * scale),
    materials.contactShadow,
  );
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = 0.015;
  tree.add(groundShadow);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 1.75 * scale, 10),
    materials.trunkBark,
  );
  trunk.position.y = 0.88 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopyPivot = new THREE.Group();
  const pivotY = 1.85 * scale;
  canopyPivot.position.set(0, pivotY, 0);

  const blossomClusters: Array<[number, number, number, number, number]> = [
    [0, 2.35, 0, 0.88, 0],
    [-0.58, 2.12, 0.34, 0.65, 1],
    [0.58, 2.18, 0.24, 0.68, 2],
    [0.12, 2.25, -0.58, 0.66, 1],
    [-0.2, 2.74, -0.1, 0.58, 0],
  ];
  blossomClusters.forEach(([cx, cy, cz, cr, idx]) => {
    const mat = materials.blossomPalette[idx % materials.blossomPalette.length];
    const blob = new THREE.Mesh(new THREE.SphereGeometry(cr * scale, 14, 12), mat);
    blob.position.set(cx * scale, cy * scale - pivotY, cz * scale);
    blob.scale.set(1.06, 0.84, 1.04);
    blob.castShadow = true;
    blob.receiveShadow = true;
    canopyPivot.add(blob);
  });
  tree.add(canopyPivot);
  tree.userData.canopyPivot = canopyPivot;

  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 + 0.4;
    const petal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07 * scale, 0.07 * scale, 0.015, 8),
      materials.blossomPalette[p % materials.blossomPalette.length],
    );
    petal.position.set(Math.cos(a) * 0.72 * scale, 0.02, Math.sin(a) * 0.72 * scale);
    tree.add(petal);
  }

  return tree;
}

function createTieredBubbleTree(scale: number, materials: SchoolMaterials): THREE.Group {
  const tree = new THREE.Group();

  const groundShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3 * scale, 2.3 * scale),
    materials.contactShadow,
  );
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = 0.015;
  tree.add(groundShadow);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 1.3 * scale, 10),
    materials.trunkBark,
  );
  trunk.position.y = 0.65 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopyPivot = new THREE.Group();
  const pivotY = 1.25 * scale;
  canopyPivot.position.set(0, pivotY, 0);

  const tiers: Array<[number, number, number, number]> = [
    [1.45, 0.72, 0.76, 0],
    [2.05, 0.56, 0.8, 1],
    [2.56, 0.39, 0.84, 2],
  ];
  tiers.forEach(([ty, tr, sy, idx]) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(tr * scale, 14, 12),
      materials.foliagePalette[idx % materials.foliagePalette.length],
    );
    puff.scale.set(1.05, sy, 1.05);
    puff.position.y = ty * scale - pivotY;
    puff.castShadow = true;
    puff.receiveShadow = true;
    canopyPivot.add(puff);
  });
  tree.add(canopyPivot);
  tree.userData.canopyPivot = canopyPivot;

  return tree;
}

function createDecorativeRockCluster(scale: number, materials: SchoolMaterials): THREE.Group {
  const cluster = new THREE.Group();
  const stones: Array<[number, number, number, number, number, number]> = [
    [0, 0.09, 0, 0.24, 0.14, 0.2],
    [0.2, 0.06, 0.1, 0.14, 0.09, 0.13],
    [-0.18, 0.05, 0.12, 0.11, 0.08, 0.11],
  ];
  stones.forEach(([x, y, z, sx, sy, sz], idx) => {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1, 1),
      idx % 2 === 0 ? materials.stoneTrim : materials.whiteConcrete,
    );
    rock.scale.set(sx * scale, sy * scale, sz * scale);
    rock.position.set(x * scale, y * scale, z * scale);
    rock.rotation.y = idx * 1.1;
    rock.castShadow = true;
    rock.receiveShadow = true;
    cluster.add(rock);
  });
  return cluster;
}

function createGardenLamp(materials: SchoolMaterials): THREE.Group {
  const lamp = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.17, 0.18, 12),
    materials.stoneTrim,
  );
  plinth.position.y = 0.09;
  plinth.castShadow = true;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.06, 1.75, 10),
    materials.darkWood,
  );
  pole.position.y = 1.02;
  pole.castShadow = true;

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.07, 0.08, 12),
    materials.pastelBlue,
  );
  collar.position.y = 1.9;

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), materials.lampGlow);
  globe.position.y = 2.08;

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 12), materials.pastelCoral);
  cap.position.y = 2.26;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), materials.pastelAmber);
  finial.position.y = 2.34;

  lamp.add(plinth, pole, collar, globe, cap, finial);
  return lamp;
}

function createWayfindingSignpost(materials: SchoolMaterials): THREE.Group {
  const signpost = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.19, 0.16, 12),
    materials.stoneTrim,
  );
  base.position.y = 0.08;

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.72, 10),
    materials.darkWood,
  );
  post.position.y = 0.96;
  post.castShadow = true;

  const boards: Array<{ y: number; rotY: number; mat: THREE.Material }> = [
    { y: 1.58, rotY: -0.35, mat: materials.pastelBlue },
    { y: 1.32, rotY: 0.45, mat: materials.pastelMint },
    { y: 1.06, rotY: -0.15, mat: materials.pastelAmber },
  ];
  boards.forEach(({ y, rotY, mat }) => {
    const board = new THREE.Mesh(
      new RoundedBoxGeometry(0.68, 0.18, 0.06, 2, 0.02),
      mat,
    );
    board.position.set(0.14, y, 0);
    board.rotation.y = rotY;
    board.castShadow = true;
    signpost.add(board);
  });

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), materials.pastelCoral);
  cap.position.y = 1.84;

  signpost.add(base, post, cap);
  return signpost;
}

function createParkBench(materials: SchoolMaterials, accentMat: THREE.Material): THREE.Group {
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 0.07, 0.48, 2, 0.025),
    materials.woodFurniture,
  );
  seat.position.y = 0.42;
  seat.castShadow = true;
  const back = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 0.34, 0.06, 2, 0.02),
    accentMat,
  );
  back.position.set(0, 0.68, -0.21);
  back.rotation.x = -0.14;
  back.castShadow = true;
  bench.add(seat, back);

  [-0.64, 0.64].forEach((lx) => {
    const legF = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.42, 0.08, 2, 0.02),
      materials.darkWood,
    );
    legF.position.set(lx, 0.21, 0.18);
    const legB = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.74, 0.08, 2, 0.02),
      materials.darkWood,
    );
    legB.position.set(lx, 0.37, -0.2);
    const arm = new THREE.Mesh(
      new RoundedBoxGeometry(0.07, 0.05, 0.42, 2, 0.02),
      materials.darkWood,
    );
    arm.position.set(lx, 0.56, -0.01);
    bench.add(legF, legB, arm);
  });

  return bench;
}

function createTrashBinPair(materials: SchoolMaterials): THREE.Group {
  const pair = new THREE.Group();
  const bins = [
    { x: -0.27, mat: materials.pastelMint, band: materials.pastelAmber },
    { x: 0.27, mat: materials.pastelBlue, band: materials.pastelCoral },
  ];
  bins.forEach(({ x, mat, band }) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.52, 14), mat);
    body.position.set(x, 0.26, 0);
    body.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.19, 0.07, 14), band);
    stripe.position.set(x, 0.38, 0);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), materials.roofTrim);
    lid.position.set(x, 0.51, 0);
    pair.add(body, stripe, lid);
  });
  return pair;
}

function createFlowerPlant(
  petalIndex: number,
  scale: number,
  materials: SchoolMaterials,
  tallSunflower = false,
): THREE.Group {
  const flower = new THREE.Group();
  const leafCluster = new THREE.Mesh(
    new THREE.SphereGeometry(0.18 * scale, 10, 8),
    materials.foliageSecondary,
  );
  leafCluster.scale.set(1.2, 0.65, 1.2);
  leafCluster.position.y = 0.08 * scale;
  flower.add(leafCluster);

  const petalMat = materials.flowerPetals[petalIndex % materials.flowerPetals.length];

  if (tallSunflower) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018 * scale, 0.022 * scale, 0.38 * scale, 6),
      materials.foliagePrimary,
    );
    stem.position.y = 0.24 * scale;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * scale, 0.12 * scale, 0.03 * scale, 12),
      materials.flowerCenter,
    );
    ring.position.y = 0.44 * scale;
    ring.rotation.x = Math.PI * 0.35;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.058 * scale, 8, 8), materials.darkWood);
    core.position.set(0, 0.45 * scale, 0.02 * scale);
    flower.add(stem, ring, core);
    return flower;
  }

  // Stylized multi-petal blooms
  [
    [0, 0.22, 0],
    [0.095, 0.18, 0.06],
    [-0.085, 0.19, -0.05],
  ].forEach(([fx, fy, fz]) => {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.072 * scale, 10, 8), petalMat);
    head.scale.set(1.15, 0.72, 1.15);
    head.position.set(fx * scale, fy * scale, fz * scale);
    const pistil = new THREE.Mesh(new THREE.SphereGeometry(0.034 * scale, 8, 6), materials.flowerCenter);
    pistil.position.set(fx * scale, (fy + 0.04) * scale, fz * scale);
    flower.add(head, pistil);
  });

  return flower;
}

function createPerimeterFenceAndGate(materials: SchoolMaterials): THREE.Group {
  const fenceGroup = new THREE.Group();
  fenceGroup.name = 'school-perimeter-fence';

  const pierPositions: Array<[number, number]> = [
    [-17.3, -13.35],
    [-11.5, -13.35],
    [-5.7, -13.35],
    [0.1, -13.35],
    [5.9, -13.35],
    [11.6, -13.35],
    [17.3, -13.35],
    [-17.3, -7.8],
    [-17.3, -2.3],
    [-17.3, 3.2],
    [-17.3, 8.7],
    [-17.3, 14.15],
    [17.3, -7.8],
    [17.3, -2.3],
    [17.3, 3.2],
    [17.3, 8.7],
    [17.3, 14.15],
    [-11.8, 14.15],
    [-6.6, 14.15],
    [7.8, 14.15],
    [12.6, 14.15],
  ];

  const pierGeo = new RoundedBoxGeometry(0.38, 0.92, 0.38, 2, 0.06);
  const capGeo = new RoundedBoxGeometry(0.46, 0.12, 0.46, 2, 0.035);
  pierPositions.forEach(([px, pz], idx) => {
    const pier = new THREE.Mesh(pierGeo, materials.whiteConcrete);
    pier.position.set(px, 0.49, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    const cap = new THREE.Mesh(capGeo, idx % 2 === 0 ? materials.pastelCoral : materials.pastelBlue);
    cap.position.set(px, 0.98, pz);
    fenceGroup.add(pier, cap);
  });

  const addFenceSpan = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const curb = new THREE.Mesh(
      new RoundedBoxGeometry(0.2, 0.24, len, 2, 0.04),
      materials.whiteConcrete,
    );
    curb.position.set((x1 + x2) / 2, 0.14, (z1 + z2) / 2);
    curb.rotation.y = angle;
    curb.receiveShadow = true;

    const topRail = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.07, len, 2, 0.02),
      materials.pastelBlue,
    );
    topRail.position.set((x1 + x2) / 2, 0.72, (z1 + z2) / 2);
    topRail.rotation.y = angle;

    const midRail = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.06, len, 2, 0.02),
      materials.pastelBlue,
    );
    midRail.position.set((x1 + x2) / 2, 0.42, (z1 + z2) / 2);
    midRail.rotation.y = angle;

    fenceGroup.add(curb, topRail, midRail);
  };

  addFenceSpan(-17.3, -13.35, 17.3, -13.35);
  addFenceSpan(-17.3, -13.35, -17.3, 14.15);
  addFenceSpan(17.3, -13.35, 17.3, 14.15);
  addFenceSpan(-17.3, 14.15, -2.15, 14.15);
  addFenceSpan(2.95, 14.15, 17.3, 14.15);

  const picketPositions: Array<[number, number, number]> = [];
  const sampleSpan = (x1: number, z1: number, x2: number, z2: number, rotY: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const count = Math.floor(len / 0.56);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;
      picketPositions.push([px, pz, rotY]);
    }
  };
  sampleSpan(-17.3, -13.35, 17.3, -13.35, 0);
  sampleSpan(-17.3, -13.35, -17.3, 14.15, Math.PI / 2);
  sampleSpan(17.3, -13.35, 17.3, 14.15, Math.PI / 2);
  sampleSpan(-17.3, 14.15, -2.15, 14.15, 0);
  sampleSpan(2.95, 14.15, 17.3, 14.15, 0);

  const picketGeo = new RoundedBoxGeometry(0.09, 0.58, 0.05, 1, 0.015);
  const picketMesh = new THREE.InstancedMesh(picketGeo, materials.roofTrim, picketPositions.length);
  picketMesh.castShadow = true;
  const dummy = new THREE.Object3D();
  picketPositions.forEach(([px, pz, rotY], idx) => {
    dummy.position.set(px, 0.54, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    picketMesh.setMatrixAt(idx, dummy.matrix);
  });
  picketMesh.instanceMatrix.needsUpdate = true;
  picketMesh.computeBoundingSphere();
  fenceGroup.add(picketMesh);

  // Welcoming Front School Gate ("Gerbang Utama") at x=-2.15 & x=2.95, z=14.15
  [-2.15, 2.95].forEach((gx) => {
    const base = new THREE.Mesh(
      new RoundedBoxGeometry(0.8, 0.45, 0.8, 2, 0.07),
      materials.pastelCoral,
    );
    base.position.set(gx, 0.25, 14.15);
    base.castShadow = true;

    const pillar = new THREE.Mesh(
      new RoundedBoxGeometry(0.64, 1.55, 0.64, 2, 0.08),
      materials.whiteConcrete,
    );
    pillar.position.set(gx, 1.24, 14.15);
    pillar.castShadow = true;

    const cap = new THREE.Mesh(
      new RoundedBoxGeometry(0.78, 0.16, 0.78, 2, 0.04),
      materials.pastelCoral,
    );
    cap.position.set(gx, 2.08, 14.15);

    const lanternBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.13, 0.1, 10),
      materials.darkWood,
    );
    lanternBase.position.set(gx, 2.2, 14.15);
    const lanternGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), materials.lampGlow);
    lanternGlobe.position.set(gx, 2.38, 14.15);

    fenceGroup.add(base, pillar, cap, lanternBase, lanternGlobe);
  });

  // Overhead arched welcome lintel + "SELAMAT DATANG" banner
  const gateBeam = new THREE.Mesh(
    new RoundedBoxGeometry(5.56, 0.26, 0.36, 2, 0.06),
    materials.pastelBlue,
  );
  gateBeam.position.set(0.4, 2.02, 14.15);
  gateBeam.castShadow = true;
  const gateCrest = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 0.56, 0.24, 2, 0.06),
    materials.darkWood,
  );
  gateCrest.position.set(0.4, 2.34, 14.15);
  const welcomeFace = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 0.42), materials.welcomeBanner);
  welcomeFace.position.set(0.4, 2.34, 14.28);
  const welcomeFaceBack = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 0.42), materials.welcomeBanner);
  welcomeFaceBack.position.set(0.4, 2.34, 14.02);
  welcomeFaceBack.rotation.y = Math.PI;
  fenceGroup.add(gateBeam, gateCrest, welcomeFace, welcomeFaceBack);

  // Flanking floral planters just inside gate pillars
  [-2.95, 3.75].forEach((fx, idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.34, 12), materials.pastelCoral);
    pot.position.set(fx, 0.19, 13.45);
    const flower = createFlowerPlant(idx * 2, 1.18, materials);
    flower.position.set(fx, 0.36, 13.45);
    fenceGroup.add(pot, flower);
  });

  return fenceGroup;
}

function createGrassTufts(materials: SchoolMaterials): THREE.InstancedMesh {
  const tuftCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < 240; i++) {
    const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const rz = ((Math.sin(i * 78.233) * 23421.6312) % 1 + 1) % 1;
    const x = -16.8 + rx * 33.6;
    const z = -12.8 + rz * 26.2;

    const inMainWing = x > -15.6 && x < 6.4 && z > -11.9 && z < -4.2;
    const inClassWing = x > -16.0 && x < -4.9 && z > -5.0 && z < 5.9;
    const inLibWing = x > 5.4 && x < 16.0 && z > -11.0 && z < 0.2;
    const inPlaza = x > -5.9 && x < 6.4 && z > -5.5 && z < 8.6;
    const inEastWalk = x > 5.0 && x < 16.0 && z > -0.6 && z < 1.9;
    const inEntryWalk = x > -2.5 && x < 3.2 && z > 7.8 && z < 14.3;
    const inKantin = x > 6.2 && x < 15.8 && z > 1.7 && z < 11.7;
    const inTamanActive = x > -15.0 && x < -4.7 && z > 6.1 && z < 13.2;

    if (
      inMainWing ||
      inClassWing ||
      inLibWing ||
      inPlaza ||
      inEastWalk ||
      inEntryWalk ||
      inKantin ||
      inTamanActive
    ) {
      continue;
    }

    const scale = 0.78 + (i % 5) * 0.11;
    tuftCoords.push([x, z, scale]);
  }

  const tuftGeo = new THREE.ConeGeometry(0.11, 0.24, 5);
  tuftGeo.translate(0, 0.12, 0);
  const tufts = new THREE.InstancedMesh(tuftGeo, materials.foliageSecondary, tuftCoords.length);
  const dummy = new THREE.Object3D();
  tuftCoords.forEach(([x, z, sc], idx) => {
    dummy.position.set(x, 0.025, z);
    dummy.rotation.set(0, idx * 0.9, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    tufts.setMatrixAt(idx, dummy.matrix);
  });
  tufts.instanceMatrix.needsUpdate = true;
  tufts.computeBoundingSphere();
  return tufts;
}

function createFluffyCloud(scale: number, materials: SchoolMaterials): THREE.Group {
  const cloud = new THREE.Group();
  const puffs: Array<[number, number, number, number]> = [
    [0, 0.14, 0, 0.85],
    [-0.72, 0.02, 0.08, 0.62],
    [0.74, 0.04, -0.06, 0.65],
    [-0.3, 0.42, -0.1, 0.58],
    [0.36, 0.36, 0.12, 0.54],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 12, 10), materials.cloudCream);
    puff.position.set(x * scale, y * scale, z * scale);
    puff.scale.set(1.15, 0.78, 0.95);
    cloud.add(puff);
  });
  return cloud;
}

function createButterfly(mat: THREE.Material, bodyMat: THREE.Material): {
  root: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
} {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.09, 4, 6), bodyMat);
  body.rotation.x = Math.PI / 2;

  const wingGeo = new THREE.PlaneGeometry(0.11, 0.14);
  wingGeo.rotateX(-Math.PI / 2);

  const leftWing = new THREE.Mesh(wingGeo, mat);
  leftWing.position.set(-0.06, 0.01, 0);
  const rightWing = new THREE.Mesh(wingGeo, mat);
  rightWing.position.set(0.06, 0.01, 0);

  root.add(body, leftWing, rightWing);
  return { root, leftWing, rightWing };
}

function createStylizedBird(bodyMat: THREE.Material, beakMat: THREE.Material): THREE.Group {
  const bird = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bodyMat);
  body.scale.set(0.9, 0.85, 1.25);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), bodyMat);
  head.position.set(0, 0.075, 0.07);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.07, 0.145);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.1), bodyMat);
  tail.position.set(0, 0.04, -0.12);
  tail.rotation.x = 0.35;
  bird.add(body, head, beak, tail);
  return bird;
}

function createFlyingBird(
  bodyMat: THREE.Material,
  beakMat: THREE.Material,
  wingMat: THREE.Material,
): {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
} {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bodyMat);
  body.scale.set(0.85, 0.78, 1.38);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), bodyMat);
  head.position.set(0, 0.045, 0.1);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.04, 0.165);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.015, 0.11), wingMat);
  tail.position.set(0, 0.02, -0.14);
  tail.rotation.x = 0.25;

  const wingGeo = new THREE.BoxGeometry(0.22, 0.018, 0.11);
  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.05, 0.025, 0.01);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.x = -0.11;
  leftWingPivot.add(leftWing);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.05, 0.025, 0.01);
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.x = 0.11;
  rightWingPivot.add(rightWing);

  root.add(body, head, beak, tail, leftWingPivot, rightWingPivot);
  return { root, leftWingPivot, rightWingPivot };
}

export function createSchoolEnvironment(materials: SchoolMaterials): SchoolEnvironmentResult {
  const env = new THREE.Group();
  env.name = 'school-environment';

  const windSways: WindSwayActor[] = [];

  // =========================================================================
  // 1. ROUNDED DIORAMA BASE PLINTH & CONTINUOUS CAMPUS GROUND
  // =========================================================================
  const plinthCore = new THREE.Mesh(
    new RoundedBoxGeometry(36.2, 1.18, 29.2, 3, 0.35),
    materials.oakPlinth,
  );
  plinthCore.position.set(0, -0.59, 0.5);
  plinthCore.receiveShadow = true;
  env.add(plinthCore);

  const plinthRim = new THREE.Mesh(
    new RoundedBoxGeometry(36.9, 0.32, 29.9, 3, 0.16),
    materials.darkWood,
  );
  plinthRim.position.set(0, -1.08, 0.5);
  env.add(plinthRim);

  const grassPlane = new THREE.Mesh(
    new RoundedBoxGeometry(35.4, 0.06, 28.4, 2, 0.03),
    materials.grass,
  );
  grassPlane.position.set(0, 0.0, 0.5);
  grassPlane.receiveShadow = true;
  env.add(grassPlane);

  env.add(createPerimeterFenceAndGate(materials));
  env.add(createGrassTufts(materials));

  // =========================================================================
  // 2. INTERCONNECTED PAVED WALKWAYS & LOKASI 2: HALAMAN SEKOLAH
  // =========================================================================
  const centralPlaza = new THREE.Mesh(
    new RoundedBoxGeometry(11.4, 0.04, 13.8, 2, 0.02),
    materials.courtyardPaver,
  );
  centralPlaza.position.set(0.4, 0.03, 1.2);
  centralPlaza.receiveShadow = true;
  env.add(centralPlaza);

  const eastWalkway = new THREE.Mesh(
    new RoundedBoxGeometry(10.2, 0.04, 2.2, 2, 0.02),
    materials.courtyardPaver,
  );
  eastWalkway.position.set(10.5, 0.03, 0.6);
  eastWalkway.receiveShadow = true;
  env.add(eastWalkway);

  const entryWalk = new THREE.Mesh(
    new RoundedBoxGeometry(4.6, 0.04, 6.2, 2, 0.02),
    materials.courtyardPaver,
  );
  entryWalk.position.set(0.4, 0.03, 11.2);
  entryWalk.receiveShadow = true;
  env.add(entryWalk);

  // Decorative entry walk stepping borders
  for (let z = 8.8; z <= 13.4; z += 1.5) {
    [-1.95, 2.75].forEach((bx) => {
      const curbDot = new THREE.Mesh(
        new RoundedBoxGeometry(0.24, 0.055, 0.72, 2, 0.02),
        materials.stoneTrim,
      );
      curbDot.position.set(bx, 0.035, z);
      env.add(curbDot);
    });
  }

  // Play court curb trim & colorful play surface
  const courtCurb = new THREE.Mesh(
    new RoundedBoxGeometry(6.46, 0.035, 5.66, 2, 0.02),
    materials.pastelAmber,
  );
  courtCurb.position.set(1.3, 0.042, 4.2);
  courtCurb.receiveShadow = true;

  const playCourt = new THREE.Mesh(
    new RoundedBoxGeometry(6.2, 0.03, 5.4, 2, 0.015),
    materials.courtSurface,
  );
  playCourt.position.set(1.3, 0.055, 4.2);
  playCourt.receiveShadow = true;
  env.add(courtCurb, playCourt);

  // Play court safety corner cones
  [
    [-1.55, 1.75],
    [4.15, 1.75],
    [-1.55, 6.65],
    [4.15, 6.65],
  ].forEach(([cx, cz]) => {
    const coneBase = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.045, 0.22, 2, 0.015),
      materials.pastelCoral,
    );
    coneBase.position.set(cx, 0.08, cz);
    const coneBody = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 12), materials.pastelAmber);
    coneBody.position.set(cx, 0.22, cz);
    coneBody.castShadow = true;
    env.add(coneBase, coneBody);
  });

  // Courtyard benches (Bench 1 preserved at (4.8, 0.05, -0.3) for hal-invite-1)
  const bench1 = createParkBench(materials, materials.pastelBlue);
  bench1.position.set(4.8, 0.05, -0.3);
  bench1.rotation.y = -Math.PI / 2;
  const bench2 = createParkBench(materials, materials.pastelMint);
  bench2.position.set(-4.3, 0.05, 5.6);
  bench2.rotation.y = Math.PI / 2;
  env.add(bench1, bench2);

  // Garden lamp posts ("Lampu Taman") & Wayfinding Signpost ("Papan Penunjuk Lokasi")
  [
    [-4.85, 0.05, 1.8],
    [5.35, 0.05, -4.2],
    [5.35, 0.05, 5.2],
    [-2.45, 0.03, 11.0],
  ].forEach(([lx, ly, lz]) => {
    const lamp = createGardenLamp(materials);
    lamp.position.set(lx, ly, lz);
    env.add(lamp);
  });

  const wayfinding = createWayfindingSignpost(materials);
  wayfinding.position.set(-4.1, 0.05, 7.6);
  env.add(wayfinding);

  // Diverse stylized campus trees
  const shadePositions: Array<[number, number, number, number]> = [
    [-4.8, 8.6, 1.15, 0],
    [-16.4, -7.8, 1.08, 2],
    [16.3, -10.0, 1.1, 3],
    [16.2, 12.2, 1.02, 0],
  ];
  shadePositions.forEach(([tx, tz, sc, offset], idx) => {
    const tree = createShadeTree(sc, materials, offset);
    tree.position.set(tx, 0.03, tz);
    env.add(tree);
    if (tree.userData.canopyPivot) {
      windSways.push({
        pivot: tree.userData.canopyPivot as THREE.Object3D,
        phase: idx * 1.4,
        ampX: 0.024,
        ampZ: 0.028,
        speed: 1.05 + idx * 0.08,
      });
    }

    const baseRocks = createDecorativeRockCluster(0.85, materials);
    baseRocks.position.set(tx + 0.45, 0.03, tz + 0.38);
    env.add(baseRocks);
  });

  [
    [5.8, 9.2, 1.08],
    [-15.8, 12.2, 1.12],
  ].forEach(([tx, tz, sc], idx) => {
    const blossom = createBlossomTree(sc, materials);
    blossom.position.set(tx, 0.03, tz);
    env.add(blossom);
    if (blossom.userData.canopyPivot) {
      windSways.push({
        pivot: blossom.userData.canopyPivot as THREE.Object3D,
        phase: 2.2 + idx * 1.7,
        ampX: 0.026,
        ampZ: 0.03,
        speed: 1.12 + idx * 0.1,
      });
    }
  });

  [
    [-16.4, 5.6, 0.92],
    [16.4, 1.4, 0.92],
    [5.7, -12.0, 0.96],
    [-15.4, -11.6, 0.96],
  ].forEach(([tx, tz, sc], idx) => {
    const ornamental = createTieredBubbleTree(sc, materials);
    ornamental.position.set(tx, 0.03, tz);
    env.add(ornamental);
    if (ornamental.userData.canopyPivot) {
      windSways.push({
        pivot: ornamental.userData.canopyPivot as THREE.Object3D,
        phase: 4.1 + idx * 1.3,
        ampX: 0.02,
        ampZ: 0.024,
        speed: 1.18 + idx * 0.07,
      });
    }
  });

  // =========================================================================
  // 3. LOKASI 5: KANTIN SEKOLAH (South-East: x=6.5..15.5, z=2.0..11.5)
  // =========================================================================
  const kantinGroup = new THREE.Group();
  kantinGroup.name = 'kantin-group';

  const kantinBase = new THREE.Mesh(
    new RoundedBoxGeometry(9.0, 0.24, 9.2, 2, 0.07),
    materials.whiteConcrete,
  );
  kantinBase.position.set(11.0, 0.12, 6.8);
  kantinBase.receiveShadow = true;
  kantinBase.castShadow = true;
  kantinGroup.add(kantinBase);

  addAoStrip(kantinGroup, 6.38, 0.035, 6.8, 9.2, 0.36, Math.PI / 2, materials);
  addAoStrip(kantinGroup, 11.0, 0.035, 11.54, 9.0, 0.36, 0, materials);

  const kantinFloor = new THREE.Mesh(
    new RoundedBoxGeometry(8.6, 0.03, 8.8, 2, 0.015),
    materials.ceramicFloor,
  );
  kantinFloor.position.set(11.0, 0.25, 6.8);
  kantinFloor.receiveShadow = true;
  kantinGroup.add(kantinFloor);

  [
    [13.1, 2.6],
    [15.0, 2.6],
    [13.1, 11.0],
    [15.0, 11.0],
  ].forEach(([px, pz]) => {
    const colBase = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.2, 0.32, 2, 0.04),
      materials.pastelAmber,
    );
    colBase.position.set(px, 0.36, pz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.65, 14), materials.pastelCoral);
    col.position.set(px, 1.66, pz);
    col.castShadow = true;
    kantinGroup.add(colBase, col);
  });

  const counterCanopy = new THREE.Mesh(
    new RoundedBoxGeometry(2.28, 0.22, 9.04, 2, 0.05),
    materials.terracottaRoof,
  );
  counterCanopy.position.set(14.3, 3.1, 6.8);
  counterCanopy.rotation.z = -0.18;
  counterCanopy.castShadow = true;
  kantinGroup.add(counterCanopy);

  // Scalloped pastel striped awning trim + warm glowing pendant lamps
  for (let s = 0; s < 10; s++) {
    const trim = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.18, 0.84, 2, 0.035),
      s % 2 === 0 ? materials.roofTrim : materials.pastelCoral,
    );
    trim.position.set(13.22, 2.84, 2.75 + s * 0.9);
    kantinGroup.add(trim);
  }
  [4.0, 6.8, 9.6].forEach((lz) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 6), materials.darkWood);
    cord.position.set(13.7, 2.74, lz);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), materials.lampGlow);
    shade.position.set(13.7, 2.52, lz);
    kantinGroup.add(cord, shade);
  });

  // Canteen Signboard & Healthy Menu Board
  const cSignBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.62, 3.44, 2, 0.04),
    materials.darkWood,
  );
  cSignBack.position.set(13.12, 2.95, 5.6);
  const cSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), materials.canteenSign);
  cSignFace.position.set(13.04, 2.95, 5.6);
  cSignFace.rotation.y = -Math.PI / 2;
  kantinGroup.add(cSignBack, cSignFace);

  const menuBoardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.09, 0.98, 1.34, 2, 0.03),
    materials.darkWood,
  );
  menuBoardFrame.position.set(15.05, 1.9, 9.2);
  const menuBoardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.84), materials.canteenMenu);
  menuBoardFace.position.set(14.99, 1.9, 9.2);
  menuBoardFace.rotation.y = -Math.PI / 2;
  kantinGroup.add(menuBoardFrame, menuBoardFace);

  // Rounded Service Counter + decorative front accent strip
  const counterBase = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.85, 5.2, 2, 0.06),
    materials.pastelCoral,
  );
  counterBase.position.set(14.1, 0.68, 5.6);
  counterBase.castShadow = true;
  const counterStrip = new THREE.Mesh(
    new RoundedBoxGeometry(1.16, 0.16, 5.24, 2, 0.03),
    materials.pastelAmber,
  );
  counterStrip.position.set(14.1, 0.72, 5.6);
  const counterTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.28, 0.08, 5.38, 2, 0.03),
    materials.roofTrim,
  );
  counterTop.position.set(14.1, 1.12, 5.6);
  kantinGroup.add(counterBase, counterStrip, counterTop);

  // Glass Etalase + stylized food display (croissants, donuts, fruit bowls, muffins)
  const etalaseFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.58, 2.44, 2, 0.03),
    materials.glassWindow,
  );
  etalaseFrame.position.set(14.0, 1.44, 5.0);
  kantinGroup.add(etalaseFrame);

  const trayMats = [
    materials.pastelAmber,
    materials.pastelCoral,
    materials.pastelMint,
    materials.pastelBlue,
  ];
  for (let i = 0; i < 4; i++) {
    const tz = 4.15 + i * 0.56;
    const tray = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.07, 0.42, 2, 0.02),
      trayMats[i],
    );
    tray.position.set(14.0, 1.24, tz);

    if (i === 0 || i === 2) {
      // Stylized donuts / torus pastries
      const donut = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.032, 8, 12),
        i === 0 ? materials.pastelCoral : materials.pastelLavender,
      );
      donut.rotation.x = Math.PI / 2;
      donut.position.set(14.0, 1.31, tz);
      kantinGroup.add(tray, donut);
    } else if (i === 1) {
      // Stylized fruit bowl (apple + orange)
      const fruit1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), materials.flagRed);
      fruit1.position.set(13.94, 1.32, tz - 0.05);
      const fruit2 = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), materials.pastelAmber);
      fruit2.position.set(14.05, 1.32, tz + 0.06);
      kantinGroup.add(tray, fruit1, fruit2);
    } else {
      // Golden steamed buns / muffins
      const bunItem = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), materials.pastelAmber);
      bunItem.scale.set(1, 0.65, 1);
      bunItem.position.set(14.0, 1.32, tz);
      kantinGroup.add(tray, bunItem);
    }
  }

  // Juice dispenser pitchers on south end of counter
  [6.7, 7.25].forEach((jz, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.34, 12),
      idx === 0 ? materials.pastelAmber : materials.pastelMint,
    );
    jar.position.set(14.0, 1.34, jz);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 12), materials.darkWood);
    lid.position.set(14.0, 1.53, jz);
    const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 6), materials.metalPole);
    tap.rotation.z = Math.PI / 2;
    tap.position.set(13.84, 1.24, jz);
    kantinGroup.add(jar, lid, tap);
  });

  // Queue barrier stanchions
  [11.4, 12.6].forEach((qx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.72, 10), materials.metalPole);
    post.position.set(qx, 0.61, 3.4);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), materials.pastelAmber);
    knob.position.set(qx, 0.98, 3.4);
    kantinGroup.add(post, knob);
  });
  const queueRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 8), materials.pastelCoral);
  queueRail.rotation.z = Math.PI / 2;
  queueRail.position.set(12.0, 0.88, 3.4);
  kantinGroup.add(queueRail);

  // Dining tables & benches (exact heights preserved for kan-eat-1/2 & plate1/2)
  const buildCanteenTable = (tx: number, tz: number, accentMat: THREE.Material, addCenterpiece: boolean) => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0.26, tz);

    const tableTop = new THREE.Mesh(
      new RoundedBoxGeometry(1.88, 0.075, 0.98, 2, 0.03),
      materials.woodFurniture,
    );
    tableTop.position.y = 0.62;
    tableTop.castShadow = true;
    tbl.add(tableTop);

    [-0.7, 0.7].forEach((lx) => {
      const leg = new THREE.Mesh(
        new RoundedBoxGeometry(0.09, 0.6, 0.75, 2, 0.02),
        materials.darkWood,
      );
      leg.position.set(lx, 0.3, 0);
      tbl.add(leg);
    });

    [-0.76, 0.76].forEach((bz) => {
      const seat = new THREE.Mesh(
        new RoundedBoxGeometry(1.7, 0.065, 0.38, 2, 0.025),
        accentMat,
      );
      seat.position.set(0, 0.38, bz);
      seat.castShadow = true;
      tbl.add(seat);
      [-0.65, 0.65].forEach((lx) => {
        const bLeg = new THREE.Mesh(
          new RoundedBoxGeometry(0.065, 0.36, 0.28, 2, 0.015),
          materials.darkWood,
        );
        bLeg.position.set(lx, 0.18, bz);
        tbl.add(bLeg);
      });
    });

    if (addCenterpiece) {
      const napkinBox = new THREE.Mesh(
        new RoundedBoxGeometry(0.16, 0.11, 0.12, 2, 0.02),
        materials.pastelAmber,
      );
      napkinBox.position.set(0, 0.71, 0);
      tbl.add(napkinBox);
    }

    kantinGroup.add(tbl);
  };
  buildCanteenTable(9.4, 5.4, materials.pastelAmber, true);
  buildCanteenTable(10.1, 8.8, materials.pastelMint, false);

  const canteenBins = createTrashBinPair(materials);
  canteenBins.position.set(7.6, 0.26, 9.6);
  kantinGroup.add(canteenBins);

  env.add(kantinGroup);

  // =========================================================================
  // 4. LOKASI 6: TAMAN SEKOLAH (South-West: x=-15.5..-5.0, z=6.2..13.5)
  // =========================================================================
  const tamanGroup = new THREE.Group();
  tamanGroup.name = 'taman-sekolah-group';

  const steppingStones: Array<[number, number]> = [
    [-5.4, 7.6],
    [-6.6, 8.3],
    [-7.8, 9.1],
    [-9.0, 9.9],
    [-10.2, 10.6],
    [-11.5, 11.2],
  ];
  steppingStones.forEach(([sx, sz], idx) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.58, 0.065, 14),
      idx % 2 === 0 ? materials.courtyardPaver : materials.roofTrim,
    );
    stone.position.set(sx, 0.045, sz);
    stone.receiveShadow = true;
    tamanGroup.add(stone);
  });

  // Decorative rock clusters bordering the garden path & flowerbeds
  [
    [-10.35, 7.35, 0.9],
    [-14.1, 8.8, 0.78],
    [-10.8, 12.6, 0.88],
    [-6.95, 7.6, 0.76],
  ].forEach(([rx, rz, sc]) => {
    const rocks = createDecorativeRockCluster(sc, materials);
    rocks.position.set(rx, 0.03, rz);
    tamanGroup.add(rocks);
  });

  // Pastel wooden Garden Arch framing the stepping-stone path entrance
  const archGroup = new THREE.Group();
  archGroup.position.set(-6.35, 0.03, 8.15);
  archGroup.rotation.y = 0.56;
  [-0.78, 0.78].forEach((ax) => {
    const post = new THREE.Mesh(
      new RoundedBoxGeometry(0.12, 1.95, 0.12, 2, 0.03),
      materials.roofTrim,
    );
    post.position.set(ax, 0.975, 0);
    post.castShadow = true;
    const baseFoot = new THREE.Mesh(
      new RoundedBoxGeometry(0.2, 0.22, 0.2, 2, 0.04),
      materials.pastelCoral,
    );
    baseFoot.position.set(ax, 0.11, 0);
    archGroup.add(post, baseFoot);
  });
  const archTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.9, 0.16, 0.2, 2, 0.05),
    materials.pastelBlue,
  );
  archTop.position.set(0, 1.98, 0);
  archTop.castShadow = true;
  const archVine = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), materials.foliagePalette[2]);
  archVine.position.set(-0.62, 2.04, 0.04);
  const archVineR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), materials.foliagePalette[1]);
  archVineR.position.set(0.58, 2.04, -0.02);
  const archBloom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), materials.flowerPetals[0]);
  archBloom.position.set(-0.56, 2.12, 0.16);
  const archBloomR = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), materials.flowerPetals[1]);
  archBloomR.position.set(0.55, 2.12, 0.12);
  archGroup.add(archTop, archVine, archVineR, archBloom, archBloomR);
  tamanGroup.add(archGroup);

  // Wooden "TAMAN SEKOLAH" signpost at the front garden entrance
  const gSignPostL = new THREE.Mesh(
    new RoundedBoxGeometry(0.09, 1.15, 0.09, 2, 0.02),
    materials.darkWood,
  );
  gSignPostL.position.set(-10.1, 0.58, 13.05);
  const gSignPostR = new THREE.Mesh(
    new RoundedBoxGeometry(0.09, 1.15, 0.09, 2, 0.02),
    materials.darkWood,
  );
  gSignPostR.position.set(-8.65, 0.58, 13.05);
  const gSignBoard = new THREE.Mesh(
    new RoundedBoxGeometry(1.76, 0.5, 0.1, 2, 0.03),
    materials.darkWood,
  );
  gSignBoard.position.set(-9.38, 1.02, 13.05);
  const gSignFace = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.4), materials.gardenSign);
  gSignFace.position.set(-9.38, 1.02, 13.105);
  tamanGroup.add(gSignPostL, gSignPostR, gSignBoard, gSignFace);

  // Stone Garden Water Tap ("Kran Taman") & watering bucket near flowerbed
  const tapPedestal = new THREE.Mesh(
    new RoundedBoxGeometry(0.34, 0.62, 0.34, 2, 0.05),
    materials.whiteConcrete,
  );
  tapPedestal.position.set(-14.65, 0.34, 8.2);
  tapPedestal.castShadow = true;
  const tapSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), materials.metalPole);
  tapSpout.rotation.z = Math.PI / 2;
  tapSpout.position.set(-14.42, 0.58, 8.2);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 12), materials.pastelBlue);
  bucket.position.set(-14.32, 0.15, 8.2);
  tamanGroup.add(tapPedestal, tapSpout, bucket);

  const waterDroplets: WaterDropletActor[] = [];
  const dropletGeo = new THREE.SphereGeometry(0.022, 8, 8);
  for (let d = 0; d < 3; d++) {
    const drop = new THREE.Mesh(dropletGeo, materials.waterDroplet);
    drop.position.set(-14.32, 0.54, 8.2);
    tamanGroup.add(drop);
    waterDroplets.push({ mesh: drop, phase: d / 3 });
  }

  const buildFlowerbed = (fx: number, fz: number, w: number, d: number, seed: number) => {
    const bed = new THREE.Group();
    bed.position.set(fx, 0.03, fz);

    const border = new THREE.Mesh(
      new RoundedBoxGeometry(w, 0.28, d, 2, 0.06),
      materials.pastelCoral,
    );
    border.position.y = 0.14;
    border.castShadow = true;
    border.receiveShadow = true;
    const soilBed = new THREE.Mesh(
      new RoundedBoxGeometry(w - 0.22, 0.24, d - 0.22, 2, 0.03),
      materials.soil,
    );
    soilBed.position.y = 0.15;
    bed.add(border, soilBed);

    addAoStrip(bed, 0, 0.012, d / 2 + 0.14, w + 0.1, 0.28, 0, materials);

    const cols = Math.max(2, Math.floor(w / 0.72));
    const rows = Math.max(2, Math.floor(d / 0.7));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = -w / 2 + 0.45 + c * ((w - 0.9) / Math.max(1, cols - 1));
        const pz = -d / 2 + 0.42 + r * ((d - 0.84) / Math.max(1, rows - 1));
        const isSunflower = (r + c + seed) % 3 === 0;
        const fl = createFlowerPlant(r * 3 + c + seed, 1.18, materials, isSunflower);
        fl.position.set(px, 0.27, pz);
        bed.add(fl);
        windSways.push({
          pivot: fl,
          phase: seed + r * 0.9 + c * 0.7,
          ampX: 0.045,
          ampZ: 0.04,
          speed: 1.7 + (c % 3) * 0.15,
        });
      }
    }
    tamanGroup.add(bed);
  };

  buildFlowerbed(-12.2, 8.2, 3.6, 1.8, 0);
  buildFlowerbed(-12.6, 11.9, 3.2, 1.6, 2);

  [
    [-8.8, 7.2],
    [-6.3, 10.6],
    [-14.2, 9.8],
  ].forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.38, 12),
      idx % 2 === 0 ? materials.pastelCoral : materials.pastelAmber,
    );
    pot.position.set(px, 0.21, pz);
    pot.castShadow = true;
    const plant = createFlowerPlant(idx, 1.25, materials, idx === 1);
    plant.position.set(px, 0.39, pz);
    tamanGroup.add(pot, plant);
    windSways.push({
      pivot: plant,
      phase: 1.5 + idx * 1.1,
      ampX: 0.045,
      ampZ: 0.045,
      speed: 1.65,
    });
  });

  const gardenBench = createParkBench(materials, materials.pastelAmber);
  gardenBench.position.set(-7.6, 0.03, 6.9);
  tamanGroup.add(gardenBench);

  const gardenBins = createTrashBinPair(materials);
  gardenBins.position.set(-7.2, 0.03, 12.1);
  tamanGroup.add(gardenBins);

  env.add(tamanGroup);

  // =========================================================================
  // 5. STYLIZED FLOATING CLOUDS, BUTTERFLIES & SMALL BIRDS
  // =========================================================================
  const clouds: CloudActor[] = [];
  const cloudConfigs: Array<[number, number, number, number, number]> = [
    [-13.5, 9.6, -12.8, 1.25, 0.0],
    [13.2, 10.0, -11.8, 1.15, 1.4],
    [-23.0, 8.6, 1.2, 1.08, 2.5],
    [23.5, 8.8, -5.8, 1.12, 3.9],
    [-1.5, 10.6, -14.2, 1.32, 5.1],
  ];
  cloudConfigs.forEach(([cx, cy, cz, sc, phase], idx) => {
    const mesh = createFluffyCloud(sc, materials);
    mesh.position.set(cx, cy, cz);
    env.add(mesh);
    clouds.push({
      mesh,
      baseX: cx,
      baseY: cy,
      baseZ: cz,
      driftAmp: 0.7 + (idx % 3) * 0.22,
      speed: 0.16 + idx * 0.025,
      phase,
    });
  });

  const butterflies: ButterflyActor[] = [];
  const butterflyConfigs: Array<[number, number, number, number, number, number]> = [
    [-12.2, 1.25, 8.2, 0.65, 0.42, 0.0],
    [-12.6, 1.32, 11.9, 0.58, 0.45, 1.8],
    [-10.4, 1.18, 9.8, 0.55, 0.48, 3.2],
    [-8.8, 1.12, 7.2, 0.42, 0.36, 4.7],
    [-2.95, 1.05, 13.45, 0.44, 0.34, 2.6],
    [3.75, 1.05, 13.45, 0.42, 0.38, 5.4],
  ];
  butterflyConfigs.forEach(([bx, by, bz, rx, rz, phase], idx) => {
    const mat = materials.butterflyPalette[idx % materials.butterflyPalette.length];
    const bf = createButterfly(mat, materials.darkWood);
    bf.root.position.set(bx, by, bz);
    env.add(bf.root);
    butterflies.push({
      root: bf.root,
      leftWing: bf.leftWing,
      rightWing: bf.rightWing,
      centerX: bx,
      centerY: by,
      centerZ: bz,
      radiusX: rx,
      radiusZ: rz,
      speed: 0.85 + idx * 0.12,
      phase,
    });
  });

  const birds: BirdActor[] = [];
  const birdConfigs: Array<[number, number, number, number, THREE.Material]> = [
    [-1.2, 2.24, 14.15, 0.4, materials.pastelBlue],
    [1.8, 2.24, 14.15, -0.5, materials.pastelAmber],
  ];
  birdConfigs.forEach(([bx, by, bz, rotY, bodyMat], idx) => {
    const bird = createStylizedBird(bodyMat, materials.pastelCoral);
    bird.position.set(bx, by, bz);
    bird.rotation.y = rotY;
    env.add(bird);
    birds.push({
      root: bird,
      baseY: by,
      baseRotY: rotY,
      phase: idx * 2.1,
    });
  });

  // Soaring animated songbirds gliding smoothly overhead
  const flyingBirds: FlyingBirdActor[] = [];
  const flyingConfigs: Array<
    [number, number, number, number, number, number, number, THREE.Material, THREE.Material]
  > = [
    [-3.0, -1.5, 6.2, 8.2, 5.4, 0.24, 0.0, materials.pastelBlue, materials.whiteConcrete],
    [-4.2, 2.5, 6.8, 7.0, 4.6, 0.28, 1.9, materials.pastelAmber, materials.pastelCoral],
    [2.5, 1.2, 5.9, 7.6, 5.2, -0.22, 3.6, materials.pastelCoral, materials.pastelAmber],
    [0.0, -3.5, 7.1, 9.4, 4.8, 0.2, 5.0, materials.pastelLavender, materials.whiteConcrete],
  ];
  flyingConfigs.forEach(([cx, cz, by, rx, rz, speed, phase, bodyMat, wingMat]) => {
    const fb = createFlyingBird(bodyMat, materials.pastelAmber, wingMat);
    fb.root.position.set(cx + rx, by, cz);
    fb.root.scale.setScalar(1.45);
    env.add(fb.root);
    flyingBirds.push({
      root: fb.root,
      leftWingPivot: fb.leftWingPivot,
      rightWingPivot: fb.rightWingPivot,
      centerX: cx,
      centerZ: cz,
      baseY: by,
      radiusX: rx,
      radiusZ: rz,
      speed,
      phase,
    });
  });

  // Drifting 3D blossom petals beneath the two pink blossom trees
  const petalGeo = new THREE.SphereGeometry(0.05, 5, 4);
  const driftingPetals: Array<{
    mesh: THREE.Mesh;
    cx: number;
    cz: number;
    phase: number;
  }> = [];
  const petalTrees: Array<[number, number]> = [
    [5.8, 9.2],
    [-15.8, 12.2],
  ];
  petalTrees.forEach(([tx, tz], tIdx) => {
    for (let p = 0; p < 6; p++) {
      const petalMesh = new THREE.Mesh(
        petalGeo,
        materials.blossomPalette[(p + tIdx) % materials.blossomPalette.length],
      );
      petalMesh.scale.set(1.2, 0.28, 0.85);
      env.add(petalMesh);
      driftingPetals.push({
        mesh: petalMesh,
        cx: tx,
        cz: tz,
        phase: (p / 6) + tIdx * 0.43,
      });
    }
  });

  return {
    group: env,
    update: (elapsed: number) => {
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.mesh.position.x = c.baseX + Math.sin(elapsed * c.speed + c.phase) * c.driftAmp;
        c.mesh.position.y = c.baseY + Math.cos(elapsed * (c.speed * 1.3) + c.phase) * 0.14;
      }

      for (let i = 0; i < windSways.length; i++) {
        const w = windSways[i];
        w.pivot.rotation.z = Math.sin(elapsed * w.speed + w.phase) * w.ampZ;
        w.pivot.rotation.x = Math.cos(elapsed * (w.speed * 0.85) + w.phase * 1.3) * w.ampX;
      }

      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        const t = elapsed * b.speed + b.phase;
        const nx = b.centerX + Math.cos(t) * b.radiusX;
        const nz = b.centerZ + Math.sin(t * 1.3) * b.radiusZ;
        const ny = b.centerY + Math.sin(t * 2.4) * 0.14;
        b.root.position.set(nx, ny, nz);
        b.root.rotation.y = Math.atan2(-Math.sin(t) * b.radiusX, Math.cos(t * 1.3) * b.radiusZ);
        const flap = Math.sin(elapsed * 14 + b.phase) * 0.65;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }

      for (let i = 0; i < birds.length; i++) {
        const bird = birds[i];
        const hop = Math.max(0, Math.sin(elapsed * 2.6 + bird.phase));
        bird.root.position.y = bird.baseY + hop * hop * 0.05;
        bird.root.rotation.y = bird.baseRotY + Math.sin(elapsed * 1.1 + bird.phase) * 0.35;
      }

      for (let i = 0; i < flyingBirds.length; i++) {
        const fb = flyingBirds[i];
        const t = elapsed * fb.speed + fb.phase;
        const x = fb.centerX + Math.cos(t) * fb.radiusX;
        const z = fb.centerZ + Math.sin(t) * fb.radiusZ;
        const y = fb.baseY + Math.sin(t * 2.0 + fb.phase) * 0.28;
        const dx = -Math.sin(t) * fb.radiusX * fb.speed;
        const dz = Math.cos(t) * fb.radiusZ * fb.speed;
        fb.root.position.set(x, y, z);
        fb.root.rotation.y = Math.atan2(dx, dz);
        fb.root.rotation.z = Math.sign(fb.speed) * -0.18;
        const flapCycle = Math.sin(elapsed * 8.5 + fb.phase * 2.0);
        fb.leftWingPivot.rotation.z = flapCycle * 0.48;
        fb.rightWingPivot.rotation.z = -flapCycle * 0.48;
      }

      for (let i = 0; i < waterDroplets.length; i++) {
        const d = waterDroplets[i];
        const p = (elapsed * 1.45 + d.phase) % 1;
        d.mesh.position.y = 0.54 - p * p * 0.3;
        const s = 1 - p * 0.25;
        d.mesh.scale.set(s, 1 + p * 0.35, s);
      }

      for (let i = 0; i < driftingPetals.length; i++) {
        const dp = driftingPetals[i];
        const cycle = (elapsed * 0.22 + dp.phase) % 1;
        const angle = elapsed * 1.4 + dp.phase * 6.28;
        dp.mesh.position.set(
          dp.cx + Math.cos(angle) * (0.55 + cycle * 0.65),
          2.6 - cycle * 2.45,
          dp.cz + Math.sin(angle * 0.85) * (0.55 + cycle * 0.55),
        );
        dp.mesh.rotation.set(
          Math.sin(elapsed * 2.3 + dp.phase) * 0.8,
          elapsed * 1.6 + dp.phase,
          Math.cos(elapsed * 1.9 + dp.phase) * 0.7,
        );
      }
    },
    dispose: () => {
      dropletGeo.dispose();
      petalGeo.dispose();
    },
  };
}
