import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SchoolMaterials } from './materials';

export interface SchoolBuildingResult {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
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

function createWindowUnit(
  width: number,
  height: number,
  materials: SchoolMaterials,
  accentMat: THREE.Material,
  withAwning = false,
  withPlanter = false,
): THREE.Group {
  const win = new THREE.Group();
  const frameDepth = 0.15;
  const frameThick = 0.075;

  const topBar = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.06, frameThick, frameDepth, 2, 0.02),
    materials.darkWood,
  );
  topBar.position.y = height / 2 - frameThick / 2;

  const botBar = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.14, frameThick + 0.03, frameDepth + 0.08, 2, 0.025),
    materials.roofTrim,
  );
  botBar.position.y = -height / 2 + frameThick / 2;

  const leftBar = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, height, frameDepth, 2, 0.02),
    materials.darkWood,
  );
  leftBar.position.x = -width / 2 + frameThick / 2;

  const rightBar = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, height, frameDepth, 2, 0.02),
    materials.darkWood,
  );
  rightBar.position.x = width / 2 - frameThick / 2;

  const centerMullion = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, height - frameThick * 2, frameDepth * 0.8),
    materials.darkWood,
  );
  const crossBar = new THREE.Mesh(
    new THREE.BoxGeometry(width - frameThick * 2, 0.035, frameDepth * 0.72),
    materials.darkWood,
  );
  crossBar.position.y = 0.08;

  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(width - frameThick * 2, height - frameThick * 2),
    materials.glassWindow,
  );

  const headerTrim = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.08, 0.14, frameDepth * 0.9, 2, 0.03),
    accentMat,
  );
  headerTrim.position.y = height / 2 + 0.1;

  win.add(topBar, botBar, leftBar, rightBar, centerMullion, crossBar, pane, headerTrim);

  if (withAwning) {
    const awning = new THREE.Mesh(
      new RoundedBoxGeometry(width + 0.18, 0.075, 0.44, 2, 0.025),
      accentMat,
    );
    awning.position.set(0, height / 2 + 0.04, 0.22);
    awning.rotation.x = 0.34;
    awning.castShadow = true;

    const awningTrim = new THREE.Mesh(
      new RoundedBoxGeometry(width + 0.18, 0.045, 0.07, 2, 0.018),
      materials.roofTrim,
    );
    awningTrim.position.set(0, height / 2 - 0.04, 0.42);
    win.add(awning, awningTrim);
  }

  if (withPlanter) {
    const planterBox = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.78, 0.14, 0.18, 2, 0.03),
      materials.pastelCoral,
    );
    planterBox.position.set(0, -height / 2 - 0.07, 0.13);
    planterBox.castShadow = true;

    const leafGeo = new THREE.IcosahedronGeometry(0.075, 1);
    const bloomGeo = new THREE.SphereGeometry(0.038, 8, 6);
    [-0.26, 0, 0.26].forEach((bx, idx) => {
      const bush = new THREE.Mesh(leafGeo, materials.foliagePalette[idx % materials.foliagePalette.length]);
      bush.position.set(bx, -height / 2 + 0.04, 0.14);
      const bloom = new THREE.Mesh(
        bloomGeo,
        materials.flowerPetals[idx % materials.flowerPetals.length],
      );
      bloom.position.set(bx + 0.02, -height / 2 + 0.1, 0.17);
      win.add(bush, bloom);
    });
    win.add(planterBox);
  }

  return win;
}

function createDoorUnit(
  width: number,
  height: number,
  materials: SchoolMaterials,
  accentMat: THREE.Material,
): THREE.Group {
  const door = new THREE.Group();
  const frameThick = 0.09;

  const leftJamb = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, height, 0.2, 2, 0.025),
    materials.darkWood,
  );
  leftJamb.position.set(-width / 2 + frameThick / 2, height / 2, 0);

  const rightJamb = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, height, 0.2, 2, 0.025),
    materials.darkWood,
  );
  rightJamb.position.set(width / 2 - frameThick / 2, height / 2, 0);

  const topJamb = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.08, frameThick + 0.04, 0.22, 2, 0.03),
    accentMat,
  );
  topJamb.position.set(0, height - frameThick / 2, 0);

  const leaf = new THREE.Mesh(
    new RoundedBoxGeometry(width - frameThick * 2, height - frameThick, 0.08, 2, 0.02),
    materials.woodFurniture,
  );
  leaf.position.set(0, (height - frameThick) / 2, 0);
  leaf.castShadow = true;

  // Upper glass window inset & lower decorative panel
  const doorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.48, height * 0.28),
    materials.glassWindow,
  );
  doorGlass.position.set(0, height * 0.68, 0.045);

  const lowerPanel = new THREE.Mesh(
    new RoundedBoxGeometry(width * 0.56, height * 0.34, 0.025, 2, 0.01),
    materials.roofTrim,
  );
  lowerPanel.position.set(0, height * 0.28, 0.04);

  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), materials.buckleGold);
  handle.position.set(width * 0.27, height * 0.46, 0.065);

  door.add(leftJamb, rightJamb, topJamb, leaf, doorGlass, lowerPanel, handle);
  return door;
}

function createPitchedRoof(
  width: number,
  depth: number,
  peakHeight: number,
  overhang: number,
  materials: SchoolMaterials,
): THREE.Group {
  const roof = new THREE.Group();
  const w = width + overhang * 2;
  const d = depth + overhang * 2;

  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0);
  shape.lineTo(0, peakHeight);
  shape.lineTo(d / 2, 0);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  extrudeGeo.rotateY(Math.PI / 2);
  extrudeGeo.translate(-w / 2, 0, 0);

  // Normalize ExtrudeGeometry UVs into clean stylized tile scale
  const posAttr = extrudeGeo.attributes.position;
  const uvAttr = extrudeGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    const pz = posAttr.getZ(i);
    uvAttr.setXY(i, px * 0.2 + Math.abs(pz) * 0.05, (Math.abs(pz) * 0.85 + py) * 0.26);
  }
  uvAttr.needsUpdate = true;

  const roofMesh = new THREE.Mesh(extrudeGeo, materials.terracottaRoof);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roof.add(roofMesh);

  const ridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, w + 0.22, 12),
    materials.pastelCoral,
  );
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = peakHeight + 0.05;
  roof.add(ridge);

  // Decorative gable ridge finials
  [-w / 2 + 0.22, w / 2 - 0.22].forEach((fx) => {
    const finialBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.09, 0.26, 10),
      materials.pastelCoral,
    );
    finialBase.position.set(fx, peakHeight + 0.18, 0);
    const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), materials.pastelAmber);
    finialBall.position.set(fx, peakHeight + 0.34, 0);
    roof.add(finialBase, finialBall);
  });

  const fascia = new THREE.Mesh(
    new RoundedBoxGeometry(w + 0.14, 0.18, d + 0.14, 2, 0.05),
    materials.roofTrim,
  );
  fascia.position.y = -0.05;
  fascia.castShadow = true;
  roof.add(fascia);

  return roof;
}

function createWallClock(radius: number, materials: SchoolMaterials): THREE.Group {
  const clock = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.055, 20), materials.pastelBlue);
  rim.rotation.x = Math.PI / 2;
  const innerRim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.058, 20),
    materials.darkWood,
  );
  innerRim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.84, 20), materials.roofTrim);
  face.position.z = 0.031;

  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.11, radius * 0.44, 0.015), materials.darkWood);
  hourHand.position.set(radius * 0.12, radius * 0.14, 0.039);
  hourHand.rotation.z = -0.55;

  const minHand = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.075, radius * 0.62, 0.015), materials.pastelCoral);
  minHand.position.set(0, radius * 0.22, 0.043);

  const centerPin = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 8, 8), materials.pastelAmber);
  centerPin.position.z = 0.048;

  clock.add(rim, innerRim, face, hourHand, minHand, centerPin);
  return clock;
}

function createPottedShrub(scale: number, materials: SchoolMaterials): THREE.Group {
  const potGroup = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23 * scale, 0.16 * scale, 0.34 * scale, 12),
    materials.pastelCoral,
  );
  pot.position.y = 0.17 * scale;
  pot.castShadow = true;

  const potRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25 * scale, 0.24 * scale, 0.06 * scale, 12),
    materials.roofTrim,
  );
  potRim.position.y = 0.33 * scale;

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19 * scale, 0.19 * scale, 0.04 * scale, 10),
    materials.soil,
  );
  soil.position.y = 0.34 * scale;

  const bush1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.25 * scale, 12, 10),
    materials.foliagePalette[1],
  );
  bush1.position.y = 0.52 * scale;
  bush1.scale.set(1.06, 0.9, 1.06);
  bush1.castShadow = true;

  const bush2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.17 * scale, 10, 8),
    materials.foliagePalette[2],
  );
  bush2.position.set(0.1 * scale, 0.65 * scale, 0.06 * scale);

  const bloom = new THREE.Mesh(
    new THREE.SphereGeometry(0.065 * scale, 8, 8),
    materials.flowerPetals[0],
  );
  bloom.position.set(-0.12 * scale, 0.6 * scale, 0.12 * scale);

  const bloom2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.055 * scale, 8, 8),
    materials.flowerPetals[1],
  );
  bloom2.position.set(0.14 * scale, 0.56 * scale, -0.1 * scale);

  potGroup.add(pot, potRim, soil, bush1, bush2, bloom, bloom2);
  return potGroup;
}

function createBookshelf(width: number, height: number, materials: SchoolMaterials): THREE.Group {
  const shelfGroup = new THREE.Group();
  const depth = 0.44;

  const back = new THREE.Mesh(
    new RoundedBoxGeometry(width, height, 0.05, 2, 0.015),
    materials.darkWood,
  );
  back.position.set(0, height / 2, -depth / 2 + 0.025);
  back.castShadow = true;
  shelfGroup.add(back);

  [-1, 1].forEach((side) => {
    const post = new THREE.Mesh(
      new RoundedBoxGeometry(0.065, height, depth, 2, 0.02),
      materials.darkWood,
    );
    post.position.set(side * (width / 2 - 0.032), height / 2, 0);
    post.castShadow = true;
    shelfGroup.add(post);
  });

  // Rounded top crown plank
  const crown = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.06, 0.06, depth + 0.04, 2, 0.02),
    materials.woodFurniture,
  );
  crown.position.set(0, height + 0.015, 0.01);
  crown.castShadow = true;
  shelfGroup.add(crown);

  const shelfCount = 4;
  for (let s = 0; s < shelfCount; s++) {
    const sy = 0.06 + s * ((height - 0.14) / (shelfCount - 1));
    const plank = new THREE.Mesh(
      new RoundedBoxGeometry(width - 0.05, 0.045, depth, 2, 0.015),
      materials.woodFurniture,
    );
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    shelfGroup.add(plank);

    if (s < shelfCount - 1) {
      const bookSlots = Math.floor((width - 0.2) / 0.088);
      for (let b = 0; b < bookSlots; b++) {
        if ((s + b) % 8 === 0) continue;
        const bh = 0.21 + ((b * 5 + s * 3) % 5) * 0.028;
        const bt = 0.052 + ((b + s) % 3) * 0.012;
        const bd = 0.22 + ((b * 2 + s) % 2) * 0.03;
        const bookMat = materials.bookPalette[(b + s * 2) % materials.bookPalette.length];
        const book = new THREE.Mesh(new RoundedBoxGeometry(bt, bh, bd, 2, 0.01), bookMat);
        const bx = -width / 2 + 0.13 + b * 0.088;
        const isTilted = (s + b) % 9 === 5 && b < bookSlots - 1;
        book.position.set(bx, sy + 0.022 + bh / 2, 0.02);
        if (isTilted) {
          book.rotation.z = -0.22;
          book.position.x += 0.025;
        }
        shelfGroup.add(book);
      }
    }
  }

  // Top-shelf miniature decor (bookend box + tiny succulent pot)
  const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.11, 10), materials.pastelAmber);
  miniPot.position.set(-width * 0.26, height + 0.095, 0.02);
  const miniLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), materials.foliagePalette[2]);
  miniLeaf.position.set(-width * 0.26, height + 0.17, 0.02);
  shelfGroup.add(miniPot, miniLeaf);

  return shelfGroup;
}

function createStudentDeskSet(materials: SchoolMaterials, accentMat: THREE.Material): THREE.Group {
  const set = new THREE.Group();

  // Proportions calibrated for 1.2x Grade 2 SD students (desk top 0.62m, chair seat 0.38m)
  const top = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.06, 0.64, 2, 0.025),
    materials.woodFurniture,
  );
  top.position.set(0, 0.62, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  set.add(top);

  const modPanel = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.24, 0.04, 2, 0.015),
    accentMat,
  );
  modPanel.position.set(0, 0.47, -0.25);
  set.add(modPanel);

  [
    [-0.51, -0.25],
    [0.51, -0.25],
    [-0.51, 0.25],
    [0.51, 0.25],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), materials.darkWood);
    leg.position.set(lx, 0.3, lz);
    leg.castShadow = true;
    set.add(leg);
  });

  [-0.31, 0.31].forEach((cx) => {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, 0.5);
    const seat = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.045, 0.36, 2, 0.018),
      materials.woodFurniture,
    );
    seat.position.y = 0.38;
    seat.castShadow = true;
    chair.add(seat);

    const back = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.34, 0.045, 2, 0.018),
      accentMat,
    );
    back.position.set(0, 0.58, 0.16);
    back.castShadow = true;
    chair.add(back);

    [
      [-0.15, -0.14],
      [0.15, -0.14],
      [-0.15, 0.14],
      [0.15, 0.14],
    ].forEach(([lx, lz]) => {
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6), materials.darkWood);
      cLeg.position.set(lx, 0.19, lz);
      chair.add(cLeg);
    });
    set.add(chair);
  });

  return set;
}

function createClassroomCabinet(materials: SchoolMaterials): THREE.Group {
  const cabinet = new THREE.Group();

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 1.82, 0.48, 2, 0.04),
    materials.woodFurniture,
  );
  body.position.y = 0.91;
  body.castShadow = true;
  body.receiveShadow = true;
  cabinet.add(body);

  // Two pastel cabinet doors + recessed frame trim
  [-0.26, 0.26].forEach((dx, idx) => {
    const door = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 1.18, 0.04, 2, 0.02),
      idx === 0 ? materials.pastelBlue : materials.pastelAmber,
    );
    door.position.set(dx, 1.16, 0.24);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), materials.darkWood);
    knob.position.set(dx > 0 ? dx - 0.16 : dx + 0.16, 1.15, 0.275);
    cabinet.add(door, knob);
  });

  // Bottom drawer
  const drawer = new THREE.Mesh(
    new RoundedBoxGeometry(1.0, 0.34, 0.04, 2, 0.02),
    materials.pastelMint,
  );
  drawer.position.set(0, 0.3, 0.24);
  const drawerKnob = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.035, 0.03, 2, 0.01),
    materials.darkWood,
  );
  drawerKnob.position.set(0, 0.3, 0.27);
  cabinet.add(drawer, drawerKnob);

  // Storage box & rolled poster on top of cabinet
  const box = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.22, 0.28, 2, 0.02),
    materials.pastelCoral,
  );
  box.position.set(-0.22, 1.93, 0);
  const globeMini = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), materials.pastelBlue);
  globeMini.position.set(0.24, 1.93, 0);
  cabinet.add(box, globeMini);

  return cabinet;
}

export function createSchoolBuilding(materials: SchoolMaterials): SchoolBuildingResult {
  const group = new THREE.Group();
  group.name = 'school-architecture';

  // =========================================================================
  // LOKASI 1: GEDUNG SEKOLAH UTAMA (North-Center Main Wing: x=-14.5..5.5, z=-11.5..-5.2)
  // =========================================================================
  const mainWing = new THREE.Group();
  mainWing.name = 'gedung-sekolah-group';

  const mainPlinth = new THREE.Mesh(
    new RoundedBoxGeometry(20.4, 0.35, 6.8, 2, 0.08),
    materials.whiteConcrete,
  );
  mainPlinth.position.set(-4.5, 0.175, -8.1);
  mainPlinth.receiveShadow = true;
  mainPlinth.castShadow = true;
  mainWing.add(mainPlinth);

  addAoStrip(mainWing, -4.5, 0.052, -4.52, 20.4, 0.42, 0, materials);

  const verandaFloor = new THREE.Mesh(
    new RoundedBoxGeometry(20.2, 0.03, 1.8, 2, 0.015),
    materials.ceramicFloor,
  );
  verandaFloor.position.set(-4.5, 0.36, -5.6);
  verandaFloor.receiveShadow = true;
  mainWing.add(verandaFloor);

  // Front entrance steps (rounded edges descending to courtyard)
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new RoundedBoxGeometry(3.2 + i * 0.25, 0.11, 0.38, 2, 0.03),
      materials.whiteConcrete,
    );
    step.position.set(-4.5, 0.3 - i * 0.11, -4.55 + i * 0.32);
    step.receiveShadow = true;
    step.castShadow = true;
    mainWing.add(step);
  }

  // Twin entrance stair handrails
  [-6.12, -2.88].forEach((hx) => {
    const postTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 8), materials.metalPole);
    postTop.position.set(hx, 0.62, -4.62);
    const postBot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.48, 8), materials.metalPole);
    postBot.position.set(hx, 0.35, -3.9);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 8), materials.pastelBlue);
    rail.position.set(hx, 0.72, -4.26);
    rail.rotation.x = Math.PI * 0.34;
    mainWing.add(postTop, postBot, rail);
  });

  // Twin potted flowering shrubs beside front entrance steps
  [-6.55, -2.45].forEach((px) => {
    const shrub = createPottedShrub(1.08, materials);
    shrub.position.set(px, 0.36, -4.85);
    mainWing.add(shrub);
  });

  // Main building body walls (rounded corners, warm cream stucco)
  const mainBody = new THREE.Mesh(
    new RoundedBoxGeometry(19.6, 2.9, 4.6, 3, 0.14),
    materials.plasterWall,
  );
  mainBody.position.set(-4.5, 1.8, -8.8);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  mainWing.add(mainBody);

  // Coral & Sky Blue rounded wainscot + upper frieze band
  const mainDado = new THREE.Mesh(
    new RoundedBoxGeometry(19.72, 0.72, 4.72, 2, 0.08),
    materials.pastelCoral,
  );
  mainDado.position.set(-4.5, 0.71, -8.8);
  mainDado.receiveShadow = true;

  const mainFrieze = new THREE.Mesh(
    new RoundedBoxGeometry(19.72, 0.2, 4.72, 2, 0.05),
    materials.pastelBlue,
  );
  mainFrieze.position.set(-4.5, 3.08, -8.8);
  mainWing.add(mainDado, mainFrieze);

  // Rounded pastel corner pilasters framing the main facade
  [-14.22, 5.22].forEach((px) => {
    const pilaster = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 2.96, 0.28, 2, 0.07),
      materials.pastelAmber,
    );
    pilaster.position.set(px, 1.83, -6.5);
    pilaster.castShadow = true;
    mainWing.add(pilaster);
  });

  addAoStrip(mainWing, -4.5, 0.38, -6.34, 19.6, 0.34, 0, materials);

  const mainDoor = createDoorUnit(1.5, 2.15, materials, materials.pastelBlue);
  mainDoor.position.set(-4.5, 0.35, -6.48);
  mainWing.add(mainDoor);

  [-11.2, 2.2].forEach((dx, idx) => {
    const sideDoor = createDoorUnit(
      1.05,
      2.05,
      materials,
      idx === 0 ? materials.pastelAmber : materials.pastelMint,
    );
    sideDoor.position.set(dx, 0.35, -6.48);
    mainWing.add(sideDoor);
  });

  [-13.0, -8.5, -6.8, -2.2, -0.5, 3.8].forEach((wx, idx) => {
    const accent = idx % 2 === 0 ? materials.pastelBlue : materials.pastelAmber;
    const winFront = createWindowUnit(1.25, 1.15, materials, accent, true, idx === 1 || idx === 3);
    winFront.position.set(wx, 1.85, -6.44);
    mainWing.add(winFront);

    const winBack = createWindowUnit(1.25, 1.15, materials, accent, false, false);
    winBack.position.set(wx, 1.85, -11.14);
    winBack.rotation.y = Math.PI;
    mainWing.add(winBack);
  });

  // Colorful school Mading / Bulletin Board mounted on veranda front wall
  const madingFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.24, 0.84, 0.07, 2, 0.025),
    materials.darkWood,
  );
  madingFrame.position.set(1.05, 1.72, -6.45);
  const madingBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.68), materials.pastelBlue);
  madingBoard.position.set(1.05, 1.72, -6.41);
  const note1 = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), materials.pastelAmber);
  note1.position.set(0.76, 1.8, -6.405);
  const note2 = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), materials.roofTrim);
  note2.position.set(1.08, 1.74, -6.405);
  const note3 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.22), materials.pastelMint);
  note3.position.set(1.36, 1.66, -6.405);
  mainWing.add(madingFrame, madingBoard, note1, note2, note3);

  // Brass school bell ("Lonceng Sekolah") beside main entrance
  const bellArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.06, 0.06, 0.24, 2, 0.015),
    materials.darkWood,
  );
  bellArm.position.set(-3.3, 2.38, -6.36);
  const bellCup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.16, 12), materials.buckleGold);
  bellCup.position.set(-3.3, 2.25, -6.28);
  mainWing.add(bellArm, bellCup);

  // Rounded veranda columns + colorful bases + warm porch lanterns
  [-14.0, -9.8, -6.3, -2.7, 0.8, 4.8].forEach((cx, idx) => {
    const baseMat = idx % 2 === 0 ? materials.pastelBlue : materials.pastelCoral;
    const colBase = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.28, 0.36, 2, 0.06),
      baseMat,
    );
    colBase.position.set(cx, 0.49, -4.95);
    const colShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.13, 2.65, 14),
      materials.roofTrim,
    );
    colShaft.position.set(cx, 1.9, -4.95);
    colShaft.castShadow = true;
    const colCap = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.12, 0.32, 2, 0.04),
      materials.pastelAmber,
    );
    colCap.position.set(cx, 3.22, -4.95);
    mainWing.add(colBase, colShaft, colCap);
  });

  [-11.8, -8.0, -0.95, 2.8].forEach((lx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), materials.darkWood);
    cord.position.set(lx, 3.04, -5.05);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), materials.lampGlow);
    globe.position.set(lx, 2.86, -5.05);
    mainWing.add(cord, globe);
  });

  // Rainwater downspouts on veranda corners
  [-14.15, 4.95].forEach((rx) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.9, 8), materials.pastelBlue);
    pipe.position.set(rx, 1.8, -6.44);
    mainWing.add(pipe);
  });

  // Pitched coral-terracotta roof over main school wing + veranda
  const mainRoof = createPitchedRoof(20.0, 6.6, 2.1, 0.55, materials);
  mainRoof.position.set(-4.5, 3.25, -8.0);
  mainWing.add(mainRoof);

  // Architectural Entrance Portico Gable, Wall Clock & Signboard "SDN INDONESIA EMAS"
  const porticoRoof = createPitchedRoof(4.3, 2.25, 0.98, 0.25, materials);
  porticoRoof.position.set(-4.5, 3.32, -5.0);
  mainWing.add(porticoRoof);

  const porticoClock = createWallClock(0.25, materials);
  porticoClock.position.set(-4.5, 4.26, -3.55);
  mainWing.add(porticoClock);

  const signBacking = new THREE.Mesh(
    new RoundedBoxGeometry(4.28, 0.8, 0.16, 2, 0.05),
    materials.darkWood,
  );
  signBacking.position.set(-4.5, 3.58, -3.58);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(4.02, 0.64), materials.schoolSign);
  signFace.position.set(-4.5, 3.58, -3.495);
  mainWing.add(signBacking, signFace);

  group.add(mainWing);

  // =========================================================================
  // LOKASI 3: RUANG KELAS CUTAWAY (West Wing: x=-15.5..-5.5, z=-4.7..5.5)
  // =========================================================================
  const classWing = new THREE.Group();
  classWing.name = 'ruang-kelas-group';

  const classBase = new THREE.Mesh(
    new RoundedBoxGeometry(10.2, 0.35, 10.2, 2, 0.08),
    materials.whiteConcrete,
  );
  classBase.position.set(-10.5, 0.175, 0.4);
  classBase.receiveShadow = true;
  classBase.castShadow = true;
  classWing.add(classBase);

  addAoStrip(classWing, -10.5, 0.052, 5.65, 10.2, 0.42, 0, materials);

  const classFloor = new THREE.Mesh(
    new RoundedBoxGeometry(9.8, 0.03, 9.8, 2, 0.015),
    materials.ceramicFloor,
  );
  classFloor.position.set(-10.5, 0.36, 0.4);
  classFloor.receiveShadow = true;
  classWing.add(classFloor);

  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.11, 1.8, 2, 0.03),
      materials.whiteConcrete,
    );
    step.position.set(-5.25 + i * 0.3, 0.3 - i * 0.11, 2.1);
    step.receiveShadow = true;
    classWing.add(step);
  }

  const northWall = new THREE.Mesh(
    new RoundedBoxGeometry(10.0, 2.75, 0.26, 2, 0.06),
    materials.plasterWall,
  );
  northWall.position.set(-10.5, 1.72, -4.58);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  classWing.add(northWall);

  const westWall = new THREE.Mesh(
    new RoundedBoxGeometry(0.26, 2.75, 10.0, 2, 0.06),
    materials.plasterWall,
  );
  westWall.position.set(-15.38, 1.72, 0.4);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  classWing.add(westWall);

  addAoStrip(classWing, -10.5, 0.38, -4.34, 9.6, 0.3, 0, materials);
  addAoStrip(classWing, -15.14, 0.38, 0.4, 9.6, 0.3, Math.PI / 2, materials);

  // Sky-blue classroom accent dado & upper wall band
  const westDado = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.72, 10.04, 2, 0.04),
    materials.pastelBlue,
  );
  westDado.position.set(-15.38, 0.71, 0.4);
  const northDado = new THREE.Mesh(
    new RoundedBoxGeometry(9.8, 0.72, 0.3, 2, 0.04),
    materials.pastelBlue,
  );
  northDado.position.set(-10.5, 0.71, -4.58);
  classWing.add(westDado, northDado);

  const southDwarf = new THREE.Mesh(
    new RoundedBoxGeometry(10.0, 0.68, 0.24, 2, 0.05),
    materials.plasterWall,
  );
  southDwarf.position.set(-10.5, 0.69, 5.38);
  southDwarf.castShadow = true;
  southDwarf.receiveShadow = true;
  const southTrim = new THREE.Mesh(
    new RoundedBoxGeometry(10.08, 0.1, 0.3, 2, 0.03),
    materials.pastelBlue,
  );
  southTrim.position.set(-10.5, 1.05, 5.38);
  classWing.add(southDwarf, southTrim);

  const eastDwarfNorth = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.68, 5.6, 2, 0.05),
    materials.plasterWall,
  );
  eastDwarfNorth.position.set(-5.6, 0.69, -1.8);
  eastDwarfNorth.castShadow = true;
  const eastDwarfNorthTrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.09, 5.66, 2, 0.03),
    materials.pastelBlue,
  );
  eastDwarfNorthTrim.position.set(-5.6, 1.04, -1.8);

  const eastDwarfSouth = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.68, 2.4, 2, 0.05),
    materials.plasterWall,
  );
  eastDwarfSouth.position.set(-5.6, 0.69, 4.2);
  eastDwarfSouth.castShadow = true;
  const eastDwarfSouthTrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.09, 2.46, 2, 0.03),
    materials.pastelBlue,
  );
  eastDwarfSouthTrim.position.set(-5.6, 1.04, 4.2);
  classWing.add(eastDwarfNorth, eastDwarfNorthTrim, eastDwarfSouth, eastDwarfSouthTrim);

  [-2.0, 2.2].forEach((wz, idx) => {
    const win = createWindowUnit(1.5, 1.2, materials, materials.pastelAmber, true, idx === 1);
    win.position.set(-15.36, 1.9, wz);
    win.rotation.y = Math.PI / 2;
    classWing.add(win);
  });

  const classEaveNorth = new THREE.Mesh(
    new RoundedBoxGeometry(10.6, 0.24, 1.32, 2, 0.05),
    materials.terracottaRoof,
  );
  classEaveNorth.position.set(-10.5, 3.18, -4.3);
  classEaveNorth.rotation.x = 0.18;
  classEaveNorth.castShadow = true;
  const classEaveWest = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.24, 10.6, 2, 0.05),
    materials.terracottaRoof,
  );
  classEaveWest.position.set(-15.1, 3.18, 0.4);
  classEaveWest.rotation.z = -0.18;
  classEaveWest.castShadow = true;
  classWing.add(classEaveNorth, classEaveWest);

  // Classroom Zone Signboard above south dwarf wall
  const classSignBack = new THREE.Mesh(
    new RoundedBoxGeometry(2.68, 0.6, 0.12, 2, 0.04),
    materials.darkWood,
  );
  classSignBack.position.set(-10.5, 1.18, 5.42);
  const classSignFace = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 0.46), materials.classroomSign);
  classSignFace.position.set(-10.5, 1.18, 5.485);
  classWing.add(classSignBack, classSignFace);

  // 1. Green Chalkboard + chalk tray + eraser + wall clock + Pancasila & Rules posters + artwork pinboard
  const boardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(3.86, 1.5, 0.09, 2, 0.03),
    materials.darkWood,
  );
  boardFrame.position.set(-10.5, 1.86, -4.42);
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(3.62, 1.26), materials.chalkboard);
  boardFace.position.set(-10.5, 1.86, -4.37);
  const chalkTray = new THREE.Mesh(
    new RoundedBoxGeometry(3.54, 0.055, 0.14, 2, 0.015),
    materials.woodFurniture,
  );
  chalkTray.position.set(-10.5, 1.13, -4.36);
  const chalk1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 6), materials.roofTrim);
  chalk1.rotation.z = Math.PI / 2;
  chalk1.position.set(-10.8, 1.17, -4.34);
  const chalk2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 6), materials.pastelAmber);
  chalk2.rotation.z = Math.PI / 2;
  chalk2.position.set(-10.65, 1.17, -4.34);
  const boardEraser = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.045, 0.06, 2, 0.01),
    materials.pastelCoral,
  );
  boardEraser.position.set(-9.6, 1.18, -4.34);

  const classClock = createWallClock(0.24, materials);
  classClock.position.set(-10.5, 2.84, -4.41);

  const posterFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.86, 1.08, 0.05, 2, 0.02),
    materials.darkWood,
  );
  posterFrame.position.set(-7.65, 1.9, -4.43);
  const posterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.98), materials.classroomPoster);
  posterFace.position.set(-7.65, 1.9, -4.395);

  // Educational Class Rules Poster on West Wall
  const rulesFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.96, 1.06, 0.05, 2, 0.02),
    materials.pastelBlue,
  );
  rulesFrame.position.set(-15.22, 1.9, 0.15);
  rulesFrame.rotation.y = Math.PI / 2;
  const rulesFace = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.94), materials.classroomRulesPoster);
  rulesFace.position.set(-15.185, 1.9, 0.15);
  rulesFace.rotation.y = Math.PI / 2;

  const artworkFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.9, 0.05, 2, 0.02),
    materials.darkWood,
  );
  artworkFrame.position.set(-15.22, 1.88, -3.25);
  artworkFrame.rotation.y = Math.PI / 2;
  const artworkFace = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.78), materials.classroomArtwork);
  artworkFace.position.set(-15.185, 1.88, -3.25);
  artworkFace.rotation.y = Math.PI / 2;

  classWing.add(
    boardFrame,
    boardFace,
    chalkTray,
    chalk1,
    chalk2,
    boardEraser,
    classClock,
    posterFrame,
    posterFace,
    rulesFrame,
    rulesFace,
    artworkFrame,
    artworkFace,
  );

  // 2. Teacher's rounded desk, chair, mini globe & book stack
  const teacherDesk = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.68, 0.78, 2, 0.04),
    materials.darkWood,
  );
  teacherDesk.position.set(-13.4, 0.71, -3.1);
  teacherDesk.castShadow = true;
  const teacherDeskTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.58, 0.06, 0.84, 2, 0.025),
    materials.woodFurniture,
  );
  teacherDeskTop.position.set(-13.4, 1.06, -3.1);
  const teacherChair = new THREE.Mesh(
    new RoundedBoxGeometry(0.44, 0.42, 0.44, 2, 0.04),
    materials.pastelBlue,
  );
  teacherChair.position.set(-13.4, 0.58, -3.75);
  const teacherChairBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.44, 0.4, 0.06, 2, 0.02),
    materials.pastelBlue,
  );
  teacherChairBack.position.set(-13.4, 0.9, -3.94);

  const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 10), materials.darkWood);
  globeStand.position.set(-13.85, 1.13, -3.15);
  const globeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), materials.pastelBlue);
  globeSphere.position.set(-13.85, 1.27, -3.15);
  const teacherBook1 = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.045, 0.22, 2, 0.01),
    materials.bookPalette[0],
  );
  teacherBook1.position.set(-13.0, 1.11, -3.0);
  const teacherBook2 = new THREE.Mesh(
    new RoundedBoxGeometry(0.25, 0.04, 0.2, 2, 0.01),
    materials.bookPalette[2],
  );
  teacherBook2.position.set(-13.0, 1.15, -3.02);
  teacherBook2.rotation.y = 0.15;

  classWing.add(
    teacherDesk,
    teacherDeskTop,
    teacherChair,
    teacherChairBack,
    globeStand,
    globeSphere,
    teacherBook1,
    teacherBook2,
  );

  // 3. Bookshelf flush against West Wall (exact coordinates preserved for cls-help-1/2)
  const classBookshelf = createBookshelf(1.6, 1.85, materials);
  classBookshelf.rotation.y = Math.PI / 2;
  classBookshelf.position.set(-14.95, 0.37, -1.2);
  classWing.add(classBookshelf);

  // 4. Classroom Cabinet ("Lemari Kelas") flush against North-East Wall (clear of desks & sweepers)
  const classCabinet = createClassroomCabinet(materials);
  classCabinet.position.set(-6.55, 0.37, -4.16);
  classWing.add(classCabinet);

  // 5. Four student desk sets arranged cleanly in 2 rows
  const deskPositions: [number, number][] = [
    [-11.2, -1.8],
    [-8.2, -1.8],
    [-11.2, 0.9],
    [-8.2, 0.9],
  ];
  const deskAccents = [
    materials.pastelBlue,
    materials.pastelAmber,
    materials.pastelMint,
    materials.pastelCoral,
  ];
  deskPositions.forEach(([dx, dz], idx) => {
    const deskSet = createStudentDeskSet(materials, deskAccents[idx % deskAccents.length]);
    deskSet.position.set(dx, 0.37, dz);
    classWing.add(deskSet);
  });

  // 6. Open notebooks, pencil cups & rounded student backpacks
  const backpackPositions: Array<[number, number, THREE.Material]> = [
    [-11.96, -1.82, materials.pastelBlue],
    [-7.44, -1.82, materials.pastelCoral],
    [-11.96, 0.92, materials.pastelAmber],
    [-7.44, 0.92, materials.pastelMint],
  ];
  backpackPositions.forEach(([bx, bz, mat]) => {
    const bag = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.32, 0.24, 2, 0.045), mat);
    bag.position.set(bx, 0.54, bz);
    bag.castShadow = true;
    const pocket = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.16, 0.18, 2, 0.02),
      materials.roofTrim,
    );
    pocket.position.set(bx + (bx < -10 ? -0.07 : 0.07), 0.49, bz);
    classWing.add(bag, pocket);
  });

  deskPositions.forEach(([dx, dz], idx) => {
    // Keep Desk 1 (-11.12, 1.025, -1.8) clear for discBook
    if (idx > 0) {
      const book = new THREE.Mesh(
        new RoundedBoxGeometry(0.32, 0.032, 0.24, 2, 0.01),
        idx % 2 === 0 ? materials.pastelAmber : materials.pastelBlue,
      );
      book.position.set(dx - 0.24, 1.03, dz);
      classWing.add(book);
    }
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.035, 0.1, 10),
      materials.pastelCoral,
    );
    cup.position.set(dx + 0.36, 1.06, dz - 0.14);
    const pencilTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6),
      materials.pastelAmber,
    );
    pencilTop.position.set(dx + 0.36, 1.12, dz - 0.14);
    pencilTop.rotation.z = 0.22;
    classWing.add(cup, pencilTop);
  });

  // 7. Classroom corner trash bin tucked against East Dwarf Wall (clear of cabinet & sweepers)
  const classBin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.17, 0.46, 14),
    materials.pastelMint,
  );
  classBin.position.set(-6.05, 0.6, -2.35);
  classBin.castShadow = true;
  const classBinRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.025, 8, 16),
    materials.roofTrim,
  );
  classBinRim.rotation.x = Math.PI / 2;
  classBinRim.position.set(-6.05, 0.83, -2.35);
  classWing.add(classBin, classBinRim);

  group.add(classWing);

  // =========================================================================
  // LOKASI 4: PERPUSTAKAAN CUTAWAY (East Wing: x=6..15.5, z=-10.5..-0.5)
  // =========================================================================
  const libWing = new THREE.Group();
  libWing.name = 'perpustakaan-group';

  const connectorFloor = new THREE.Mesh(
    new RoundedBoxGeometry(1.4, 0.35, 3.2, 2, 0.06),
    materials.whiteConcrete,
  );
  connectorFloor.position.set(5.9, 0.175, -6.5);
  const connectorRoof = new THREE.Mesh(
    new RoundedBoxGeometry(1.64, 0.18, 3.4, 2, 0.05),
    materials.terracottaRoof,
  );
  connectorRoof.position.set(5.9, 3.1, -6.5);
  libWing.add(connectorFloor, connectorRoof);

  const libBase = new THREE.Mesh(
    new RoundedBoxGeometry(9.6, 0.35, 10.0, 2, 0.08),
    materials.whiteConcrete,
  );
  libBase.position.set(10.8, 0.175, -5.5);
  libBase.receiveShadow = true;
  libBase.castShadow = true;
  libWing.add(libBase);

  addAoStrip(libWing, 10.8, 0.052, -0.32, 9.6, 0.42, 0, materials);

  const libFloor = new THREE.Mesh(
    new RoundedBoxGeometry(9.2, 0.03, 9.6, 2, 0.015),
    materials.woodFurniture,
  );
  libFloor.position.set(10.8, 0.36, -5.5);
  libFloor.receiveShadow = true;
  libWing.add(libFloor);

  // Library reading rug in center-south + colorful rounded reading cushions
  const libRug = new THREE.Mesh(
    new RoundedBoxGeometry(3.84, 0.028, 2.84, 2, 0.012),
    materials.libraryRug,
  );
  libRug.position.set(10.6, 0.385, -3.2);
  libRug.receiveShadow = true;
  libWing.add(libRug);

  [
    [9.15, -2.28, materials.pastelAmber],
    [12.05, -2.28, materials.pastelMint],
    [12.15, -3.75, materials.pastelLavender],
  ].forEach(([cx, cz, cMat]) => {
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.32, 0.09, 14),
      cMat as THREE.Material,
    );
    cushion.position.set(cx as number, 0.43, cz as number);
    cushion.castShadow = true;
    libWing.add(cushion);
  });

  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.11, 1.8, 2, 0.03),
      materials.whiteConcrete,
    );
    step.position.set(5.75 - i * 0.3, 0.3 - i * 0.11, -2.8);
    step.receiveShadow = true;
    libWing.add(step);
  }

  const libNorthWall = new THREE.Mesh(
    new RoundedBoxGeometry(9.4, 2.75, 0.26, 2, 0.06),
    materials.plasterWall,
  );
  libNorthWall.position.set(10.8, 1.72, -10.38);
  libNorthWall.castShadow = true;
  libNorthWall.receiveShadow = true;

  const libEastWall = new THREE.Mesh(
    new RoundedBoxGeometry(0.26, 2.75, 9.8, 2, 0.06),
    materials.plasterWall,
  );
  libEastWall.position.set(15.48, 1.72, -5.5);
  libEastWall.castShadow = true;
  libEastWall.receiveShadow = true;

  // Lavender accent wainscot for Perpustakaan
  const libEastDado = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.72, 9.84, 2, 0.04),
    materials.pastelLavender,
  );
  libEastDado.position.set(15.48, 0.71, -5.5);
  const libNorthDado = new THREE.Mesh(
    new RoundedBoxGeometry(9.44, 0.72, 0.3, 2, 0.04),
    materials.pastelLavender,
  );
  libNorthDado.position.set(10.8, 0.71, -10.38);
  libWing.add(libNorthWall, libEastWall, libEastDado, libNorthDado);

  addAoStrip(libWing, 10.8, 0.38, -10.14, 9.0, 0.3, 0, materials);
  addAoStrip(libWing, 15.24, 0.38, -5.5, 9.2, 0.3, Math.PI / 2, materials);

  // Framed Poster "POJOK BACA" + Library Clock on North wall
  const libPosterFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 1.14, 0.05, 2, 0.02),
    materials.darkWood,
  );
  libPosterFrame.position.set(10.45, 1.88, -10.22);
  const libPosterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), materials.libraryPoster);
  libPosterFace.position.set(10.45, 1.88, -10.185);

  const libClock = createWallClock(0.2, materials);
  libClock.position.set(15.32, 2.38, -5.5);
  libClock.rotation.y = -Math.PI / 2;
  libWing.add(libPosterFrame, libPosterFace, libClock);

  // Indoor potted plants in library corners
  const libPlant = createPottedShrub(0.95, materials);
  libPlant.position.set(14.75, 0.38, -9.75);
  const libPlant2 = createPottedShrub(0.82, materials);
  libPlant2.position.set(6.75, 0.38, -9.75);
  libWing.add(libPlant, libPlant2);

  const libSouthDwarf = new THREE.Mesh(
    new RoundedBoxGeometry(9.4, 0.68, 0.24, 2, 0.05),
    materials.plasterWall,
  );
  libSouthDwarf.position.set(10.8, 0.69, -0.62);
  libSouthDwarf.castShadow = true;
  const libSouthTrim = new THREE.Mesh(
    new RoundedBoxGeometry(9.48, 0.1, 0.3, 2, 0.03),
    materials.pastelLavender,
  );
  libSouthTrim.position.set(10.8, 1.05, -0.62);
  libWing.add(libSouthDwarf, libSouthTrim);

  const libWestDwarf = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.68, 3.8, 2, 0.05),
    materials.plasterWall,
  );
  libWestDwarf.position.set(6.1, 0.69, -8.5);
  libWing.add(libWestDwarf);

  [8.6, 12.6].forEach((wx) => {
    const win = createWindowUnit(1.45, 1.2, materials, materials.pastelLavender, true, false);
    win.position.set(wx, 1.9, -10.34);
    libWing.add(win);
  });
  [-7.5, -3.5].forEach((wz) => {
    const win = createWindowUnit(1.5, 1.2, materials, materials.pastelLavender, true, true);
    win.position.set(15.44, 1.9, wz);
    win.rotation.y = Math.PI / 2;
    libWing.add(win);
  });

  const libEaveNorth = new THREE.Mesh(
    new RoundedBoxGeometry(9.9, 0.24, 1.32, 2, 0.05),
    materials.terracottaRoof,
  );
  libEaveNorth.position.set(10.8, 3.18, -10.1);
  libEaveNorth.rotation.x = 0.18;
  const libEaveEast = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.24, 10.2, 2, 0.05),
    materials.terracottaRoof,
  );
  libEaveEast.position.set(15.2, 3.18, -5.5);
  libEaveEast.rotation.z = 0.18;
  libWing.add(libEaveNorth, libEaveEast);

  // Library Zone Signboard above south dwarf wall + pastel pennant bunting
  const libSignBack = new THREE.Mesh(
    new RoundedBoxGeometry(2.68, 0.6, 0.12, 2, 0.04),
    materials.darkWood,
  );
  libSignBack.position.set(10.8, 1.18, -0.58);
  const libSignFace = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 0.46), materials.librarySign);
  libSignFace.position.set(10.8, 1.18, -0.515);
  libWing.add(libSignBack, libSignFace);

  const buntingMats = [
    materials.pastelAmber,
    materials.pastelBlue,
    materials.pastelCoral,
    materials.pastelLavender,
  ];
  for (let b = 0; b < 7; b++) {
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.22, 3),
      buntingMats[b % buntingMats.length],
    );
    flag.rotation.z = Math.PI;
    flag.position.set(7.4 + b * 1.12, 2.72, -9.35);
    libWing.add(flag);
  }

  const shelfNorth1 = createBookshelf(1.9, 1.95, materials);
  shelfNorth1.position.set(8.6, 0.37, -10.0);
  const shelfNorth2 = createBookshelf(1.9, 1.95, materials);
  shelfNorth2.position.set(12.2, 0.37, -10.0);
  const shelfEast = createBookshelf(2.1, 1.95, materials);
  shelfEast.rotation.y = -Math.PI / 2;
  shelfEast.position.set(15.05, 0.37, -4.6);
  libWing.add(shelfNorth1, shelfNorth2, shelfEast);

  // Reading table & chairs (top at y=0.62 local, chair seat at y=0.38 local for lib-read-1 & tableBook)
  const buildReadingTable = (tx: number, tz: number) => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0.37, tz);
    const top = new THREE.Mesh(
      new RoundedBoxGeometry(1.66, 0.065, 1.0, 2, 0.03),
      materials.woodFurniture,
    );
    top.position.y = 0.62;
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(top);

    [
      [-0.72, -0.4],
      [0.72, -0.4],
      [-0.72, 0.4],
      [0.72, 0.4],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.6, 8), materials.darkWood);
      leg.position.set(lx, 0.3, lz);
      tbl.add(leg);
    });

    [-0.45, 0.45].forEach((cz, idx) => {
      const seat = new THREE.Mesh(
        new RoundedBoxGeometry(0.38, 0.045, 0.38, 2, 0.018),
        materials.woodFurniture,
      );
      seat.position.set(-1.04, 0.38, cz * 0.6);
      const back = new THREE.Mesh(
        new RoundedBoxGeometry(0.045, 0.36, 0.38, 2, 0.018),
        idx === 0 ? materials.pastelLavender : materials.pastelBlue,
      );
      back.position.set(-1.21, 0.58, cz * 0.6);
      tbl.add(seat, back);
    });

    // Small reading table bookmark cup on far east side (clear of tableBook at 11.35, 1.025, -6.83)
    const tableCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.04, 0.09, 10),
      materials.pastelAmber,
    );
    tableCup.position.set(0.55, 0.695, -0.22);
    tbl.add(tableCup);

    libWing.add(tbl);
  };
  buildReadingTable(11.8, -7.1);

  // Library borrowing/return desk near entrance + warm glowing desk lamp + stacked books
  const libCounter = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.78, 1.92, 2, 0.05),
    materials.pastelLavender,
  );
  libCounter.position.set(7.2, 0.76, -2.9);
  libCounter.castShadow = true;
  const counterTop = new THREE.Mesh(
    new RoundedBoxGeometry(0.86, 0.065, 2.04, 2, 0.025),
    materials.woodFurniture,
  );
  counterTop.position.set(7.2, 1.16, -2.9);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 10), materials.metalPole);
  lampBase.position.set(7.15, 1.21, -3.55);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), materials.metalPole);
  lampStem.position.set(7.15, 1.35, -3.55);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 12), materials.lampGlow);
  lampShade.position.set(7.15, 1.49, -3.55);

  const stackBook1 = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.045, 0.18, 2, 0.01),
    materials.bookPalette[1],
  );
  stackBook1.position.set(7.22, 1.21, -2.32);
  const stackBook2 = new THREE.Mesh(
    new RoundedBoxGeometry(0.22, 0.04, 0.17, 2, 0.01),
    materials.bookPalette[3],
  );
  stackBook2.position.set(7.22, 1.25, -2.32);
  stackBook2.rotation.y = 0.2;

  libWing.add(libCounter, counterTop, lampBase, lampStem, lampShade, stackBook1, stackBook2);

  group.add(libWing);

  // =========================================================================
  // INDONESIAN MERAH-PUTIH FLAGPOLE IN CENTRAL COURTYARD
  // =========================================================================
  const flagGroup = new THREE.Group();
  flagGroup.position.set(-0.4, 0, -2.5);

  const pedBase = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 0.2, 1.56, 2, 0.05),
    materials.whiteConcrete,
  );
  pedBase.position.y = 0.1;
  pedBase.receiveShadow = true;
  const pedTrim = new THREE.Mesh(
    new RoundedBoxGeometry(1.62, 0.065, 1.62, 2, 0.025),
    materials.pastelCoral,
  );
  pedTrim.position.y = 0.21;
  const pedTop = new THREE.Mesh(
    new RoundedBoxGeometry(0.94, 0.22, 0.94, 2, 0.04),
    materials.whiteConcrete,
  );
  pedTop.position.y = 0.34;

  // Four corner miniature flowerpots framing the flagpole ceremonial podium
  [
    [-0.58, -0.58],
    [0.58, -0.58],
    [-0.58, 0.58],
    [0.58, 0.58],
  ].forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 10), materials.pastelCoral);
    pot.position.set(px, 0.3, pz);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 8),
      idx % 2 === 0 ? materials.flagRed : materials.flagWhite,
    );
    bloom.position.set(px, 0.42, pz);
    flagGroup.add(pot, bloom);
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 5.2, 14), materials.metalPole);
  pole.position.y = 3.0;
  pole.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), materials.buckleGold);
  finial.position.y = 5.64;

  const flagGeo = new THREE.PlaneGeometry(1.35, 0.85, 10, 4);
  const flagMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const posAttr = flagGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const py = posAttr.getY(i);
    const isRed = py >= 0;
    colors[i * 3] = isRed ? 0.88 : 0.99;
    colors[i * 3 + 1] = isRed ? 0.14 : 0.99;
    colors[i * 3 + 2] = isRed ? 0.16 : 1.0;
  }
  flagGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  flagMat.vertexColors = true;

  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.7, 5.1, 0);
  flagMesh.castShadow = true;

  flagGroup.add(pedBase, pedTrim, pedTop, pole, finial, flagMesh);
  group.add(flagGroup);

  return { group, flagMesh };
}
