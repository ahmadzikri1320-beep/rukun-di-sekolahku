import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface SchoolMaterials {
  plasterWall: THREE.MeshStandardMaterial;
  wallWainscot: THREE.MeshStandardMaterial;
  terracottaRoof: THREE.MeshStandardMaterial;
  roofTrim: THREE.MeshStandardMaterial;
  ceramicFloor: THREE.MeshStandardMaterial;
  woodFurniture: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  oakPlinth: THREE.MeshStandardMaterial;
  courtyardPaver: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  courtSurface: THREE.MeshStandardMaterial;
  glassWindow: THREE.MeshPhysicalMaterial;
  chalkboard: THREE.MeshStandardMaterial;
  schoolSign: THREE.MeshStandardMaterial;
  canteenSign: THREE.MeshStandardMaterial;
  canteenMenu: THREE.MeshStandardMaterial;
  classroomPoster: THREE.MeshStandardMaterial;
  classroomSign: THREE.MeshStandardMaterial;
  classroomArtwork: THREE.MeshStandardMaterial;
  classroomRulesPoster: THREE.MeshStandardMaterial;
  libraryPoster: THREE.MeshStandardMaterial;
  librarySign: THREE.MeshStandardMaterial;
  gardenSign: THREE.MeshStandardMaterial;
  welcomeBanner: THREE.MeshStandardMaterial;
  libraryRug: THREE.MeshStandardMaterial;
  whiteConcrete: THREE.MeshStandardMaterial;
  fenceTeal: THREE.MeshStandardMaterial;
  pastelBlue: THREE.MeshStandardMaterial;
  pastelAmber: THREE.MeshStandardMaterial;
  pastelMint: THREE.MeshStandardMaterial;
  pastelCoral: THREE.MeshStandardMaterial;
  pastelLavender: THREE.MeshStandardMaterial;
  cloudCream: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  stoneTrim: THREE.MeshStandardMaterial;
  metalPole: THREE.MeshStandardMaterial;
  flagRed: THREE.MeshStandardMaterial;
  flagWhite: THREE.MeshStandardMaterial;
  foliagePrimary: THREE.MeshStandardMaterial;
  foliageSecondary: THREE.MeshStandardMaterial;
  foliagePalette: THREE.MeshStandardMaterial[];
  blossomPalette: THREE.MeshStandardMaterial[];
  bookPalette: THREE.MeshStandardMaterial[];
  flowerPetals: THREE.MeshStandardMaterial[];
  butterflyPalette: THREE.MeshStandardMaterial[];
  flowerCenter: THREE.MeshStandardMaterial;
  trunkBark: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  aoStrip: THREE.MeshBasicMaterial;
  uniformShirt: THREE.MeshPhysicalMaterial;
  uniformRed: THREE.MeshPhysicalMaterial;
  socksWhite: THREE.MeshPhysicalMaterial;
  shoesBlack: THREE.MeshPhysicalMaterial;
  shoeSoleMat: THREE.MeshStandardMaterial;
  beltMat: THREE.MeshStandardMaterial;
  buckleGold: THREE.MeshStandardMaterial;
  uniformBadgeMat: THREE.MeshStandardMaterial;
  eyeIrisMat: THREE.MeshPhysicalMaterial;
  hairStrandTex: THREE.CanvasTexture;
  hairBumpTex: THREE.CanvasTexture;
  fabricBumpTex: THREE.CanvasTexture;
  faceWarmthTex: THREE.CanvasTexture;
  waterDroplet: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSchoolMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): SchoolMaterials {
  const allMaterials: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    allMaterials.push(m);
    return m;
  };

  const plasterWall = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.plasterWall,
      bumpMap: textures.plasterBump,
      bumpScale: 0.02,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.34,
    }),
  );

  const wallWainscot = reg(
    new THREE.MeshStandardMaterial({
      color: 0xff927e,
      bumpMap: textures.plasterBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.34,
    }),
  );

  const terracottaRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.roofTile,
      bumpMap: textures.roofBump,
      bumpScale: 0.055,
      roughness: 0.74,
      metalness: 0.02,
      envMapIntensity: 0.34,
    }),
  );

  const roofTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      roughness: 0.78,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
  );

  const ceramicFloor = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.ceramicFloor,
      roughness: 0.58,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const woodFurniture = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodGrain,
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.38,
    }),
  );

  const darkWood = reg(
    new THREE.MeshStandardMaterial({
      color: 0x633c1f,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
  );

  const oakPlinth = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd9b384,
      map: textures.woodGrain,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
  );

  const courtyardPaver = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.courtyardPaver,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const grass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.grass,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );

  const soil = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5c3d2e,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.25,
    }),
  );

  const courtSurface = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.courtSurface,
      roughness: 0.8,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
  );

  const glassWindow = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x9bd3f2,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.7,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 0.88,
      ior: 1.5,
      reflectivity: 0.78,
      clearcoat: 1.0,
      envMapIntensity: 0.95,
    }),
  );

  const chalkboard = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.chalkboard,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.25,
    }),
  );

  const schoolSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.schoolSign,
      roughness: 0.45,
      metalness: 0.1,
      envMapIntensity: 0.45,
    }),
  );

  const canteenSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.canteenSign,
      roughness: 0.45,
      metalness: 0.1,
      envMapIntensity: 0.45,
    }),
  );

  const canteenMenu = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.canteenMenu,
      roughness: 0.55,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
  );

  const classroomPoster = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.classroomPoster,
      roughness: 0.6,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
  );

  const classroomSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.classroomSign,
      roughness: 0.48,
      metalness: 0.06,
      envMapIntensity: 0.4,
    }),
  );

  const classroomArtwork = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.classroomArtwork,
      roughness: 0.68,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const classroomRulesPoster = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.classroomRulesPoster,
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const libraryPoster = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.libraryPoster,
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.3,
    }),
  );

  const librarySign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.librarySign,
      roughness: 0.52,
      metalness: 0.04,
      envMapIntensity: 0.38,
    }),
  );

  const gardenSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gardenSign,
      roughness: 0.54,
      metalness: 0.04,
      envMapIntensity: 0.36,
    }),
  );

  const welcomeBanner = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.welcomeBanner,
      roughness: 0.5,
      metalness: 0.05,
      envMapIntensity: 0.38,
    }),
  );

  const libraryRug = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.libraryRug,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );

  const whiteConcrete = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf2e4ca,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
  );

  const fenceTeal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x79c9f5,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.38,
    }),
  );

  const pastelBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x79c9f5,
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const pastelAmber = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffd66b,
      roughness: 0.62,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const pastelMint = reg(
    new THREE.MeshStandardMaterial({
      color: 0x8edb87,
      roughness: 0.66,
      metalness: 0.02,
      envMapIntensity: 0.34,
    }),
  );

  const pastelCoral = reg(
    new THREE.MeshStandardMaterial({
      color: 0xff927e,
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const pastelLavender = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb9a5f5,
      roughness: 0.65,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const cloudCream = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff8ea,
      roughness: 0.92,
      metalness: 0.0,
      emissive: 0xfff1d6,
      emissiveIntensity: 0.14,
      envMapIntensity: 0.25,
    }),
  );

  const lampGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffd66b,
      emissive: 0xffc845,
      emissiveIntensity: 0.45,
      roughness: 0.42,
      metalness: 0.02,
    }),
  );

  const waterDroplet = reg(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88,
    }),
  );

  const stoneTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc2b29a,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.28,
    }),
  );

  const metalPole = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdbe3ed,
      roughness: 0.28,
      metalness: 0.8,
      envMapIntensity: 0.85,
    }),
  );

  const flagRed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
      envMapIntensity: 0.32,
    }),
  );

  const flagWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff8ed,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
      envMapIntensity: 0.32,
    }),
  );

  const foliagePrimary = reg(
    new THREE.MeshStandardMaterial({
      color: 0x6dc265,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.26,
    }),
  );

  const foliageSecondary = reg(
    new THREE.MeshStandardMaterial({
      color: 0x8edb87,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.26,
    }),
  );

  const foliagePalette = [0x63b95d, 0x7ad073, 0x8edb87, 0x52a64c].map((hex) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.85,
        metalness: 0.0,
        envMapIntensity: 0.26,
      }),
    ),
  );

  const blossomPalette = [0xff927e, 0xffb3a6, 0xb9a5f5].map((hex) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.32,
      }),
    ),
  );

  const bookPalette = [0xff927e, 0x79c9f5, 0x8edb87, 0xffd66b, 0xb9a5f5, 0xfb7185].map((hex) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.68,
        metalness: 0.02,
        envMapIntensity: 0.34,
      }),
    ),
  );

  const flowerPetals = [0xff927e, 0xffd66b, 0xb9a5f5, 0x79c9f5, 0xf472b6].map((hex) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.64,
        metalness: 0.0,
        envMapIntensity: 0.34,
      }),
    ),
  );

  const butterflyPalette = [0xffd66b, 0xff927e, 0xb9a5f5, 0x79c9f5].map((hex) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.55,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    ),
  );

  const flowerCenter = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffd66b,
      roughness: 0.56,
      metalness: 0.02,
      envMapIntensity: 0.35,
    }),
  );

  const trunkBark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x7d573c,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.24,
    }),
  );

  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    }),
  );

  const aoStrip = reg(
    new THREE.MeshBasicMaterial({
      map: textures.aoShadow,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const uniformShirt = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.fabricWhite,
      bumpMap: textures.fabricBump,
      bumpScale: 0.015,
      roughness: 0.84,
      metalness: 0.01,
      sheen: 0.45,
      sheenRoughness: 0.76,
      sheenColor: new THREE.Color(0xf8fafc),
      envMapIntensity: 0.42,
    }),
  );

  const uniformRed = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.fabricRed,
      bumpMap: textures.fabricBump,
      bumpScale: 0.016,
      roughness: 0.78,
      metalness: 0.02,
      sheen: 0.42,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xfca5a5),
      side: THREE.DoubleSide,
      envMapIntensity: 0.42,
    }),
  );

  const socksWhite = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      bumpMap: textures.fabricBump,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(0xffffff),
      envMapIntensity: 0.4,
    }),
  );

  const shoesBlack = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x181c24,
      roughness: 0.34,
      metalness: 0.1,
      clearcoat: 0.24,
      clearcoatRoughness: 0.4,
      envMapIntensity: 0.75,
    }),
  );

  const shoeSoleMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.65,
      metalness: 0.02,
      envMapIntensity: 0.38,
    }),
  );

  const beltMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.08,
      envMapIntensity: 0.5,
    }),
  );

  const buckleGold = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.24,
      metalness: 0.85,
      envMapIntensity: 1.0,
    }),
  );

  const uniformBadgeMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.uniformBadge,
      roughness: 0.65,
      metalness: 0.05,
      envMapIntensity: 0.4,
    }),
  );

  const eyeIrisMat = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.eyeIris,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.45,
      envMapIntensity: 1.0,
    }),
  );

  return {
    plasterWall,
    wallWainscot,
    terracottaRoof,
    roofTrim,
    ceramicFloor,
    woodFurniture,
    darkWood,
    oakPlinth,
    courtyardPaver,
    grass,
    soil,
    courtSurface,
    glassWindow,
    chalkboard,
    schoolSign,
    canteenSign,
    canteenMenu,
    classroomPoster,
    classroomSign,
    classroomArtwork,
    classroomRulesPoster,
    libraryPoster,
    librarySign,
    gardenSign,
    welcomeBanner,
    libraryRug,
    whiteConcrete,
    fenceTeal,
    pastelBlue,
    pastelAmber,
    pastelMint,
    pastelCoral,
    pastelLavender,
    cloudCream,
    lampGlow,
    stoneTrim,
    metalPole,
    flagRed,
    flagWhite,
    foliagePrimary,
    foliageSecondary,
    foliagePalette,
    blossomPalette,
    bookPalette,
    flowerPetals,
    butterflyPalette,
    flowerCenter,
    trunkBark,
    contactShadow,
    aoStrip,
    uniformShirt,
    uniformRed,
    socksWhite,
    shoesBlack,
    shoeSoleMat,
    beltMat,
    buckleGold,
    uniformBadgeMat,
    eyeIrisMat,
    hairStrandTex: textures.hairStrand,
    hairBumpTex: textures.hairBump,
    fabricBumpTex: textures.fabricBump,
    faceWarmthTex: textures.faceWarmth,
    waterDroplet,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
