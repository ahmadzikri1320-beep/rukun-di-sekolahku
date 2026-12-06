import * as THREE from 'three';

export interface ProceduralTextureSet {
  plasterWall: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  ceramicFloor: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  courtyardPaver: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  courtSurface: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  schoolSign: THREE.CanvasTexture;
  libraryRug: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  canteenSign: THREE.CanvasTexture;
  canteenMenu: THREE.CanvasTexture;
  classroomPoster: THREE.CanvasTexture;
  classroomSign: THREE.CanvasTexture;
  classroomArtwork: THREE.CanvasTexture;
  classroomRulesPoster: THREE.CanvasTexture;
  libraryPoster: THREE.CanvasTexture;
  librarySign: THREE.CanvasTexture;
  gardenSign: THREE.CanvasTexture;
  welcomeBanner: THREE.CanvasTexture;
  aoShadow: THREE.CanvasTexture;
  eyeIris: THREE.CanvasTexture;
  hairStrand: THREE.CanvasTexture;
  hairBump: THREE.CanvasTexture;
  fabricWhite: THREE.CanvasTexture;
  fabricRed: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  uniformBadge: THREE.CanvasTexture;
  faceWarmth: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function makePlasterCanvas(isBump: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Warm Cream (#FFF1D6) stylized stucco without stark white blowout
  ctx.fillStyle = isBump ? '#808080' : '#FFF1D6';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3200; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 23421.6312) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    const delta = (i % 2 === 0 ? 1 : -1) * (isBump ? 14 : 6);
    if (isBump) {
      const v = Math.max(0, Math.min(255, 128 + delta));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
    } else {
      ctx.fillStyle = delta > 0 ? 'rgba(255,248,232,0.55)' : 'rgba(232,208,172,0.38)';
    }
    ctx.fillRect(px, py, 2.5, 2.5);
  }
  return canvas;
}

function makeRoofTileCanvas(isBump: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Stylized Coral (#FF927E) terracotta tile base with crisp shadow seams
  ctx.fillStyle = isBump ? '#4c4c4c' : '#c24d3b';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const w = 256 / cols;
  const h = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 0 ? 0 : w * 0.5;
      const x = (c * w + offsetX) % 256;
      const y = r * h;
      const shade = ((r * 7 + c * 13) % 16) - 8;

      const drawTile = (tx: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tx + 1.5, y + 1);
        ctx.lineTo(tx + w - 1.5, y + 1);
        ctx.lineTo(tx + w - 1.5, y + h - 7);
        ctx.quadraticCurveTo(tx + w * 0.5, y + h + 2, tx + 1.5, y + h - 7);
        ctx.closePath();

        if (isBump) {
          const grad = ctx.createLinearGradient(tx, y, tx, y + h);
          grad.addColorStop(0, '#444444');
          grad.addColorStop(0.32, '#e2e2e2');
          grad.addColorStop(1, '#7c7c7c');
          ctx.fillStyle = grad;
        } else {
          // Coral #FF927E (255, 146, 126) enriched so sunlit roofs hold scalloped tile texture
          const rr = Math.min(255, Math.max(0, 240 + shade));
          const gg = Math.min(255, Math.max(0, 122 + Math.floor(shade * 0.7)));
          const bb = Math.min(255, Math.max(0, 102 + Math.floor(shade * 0.6)));
          const grad = ctx.createLinearGradient(tx, y, tx, y + h);
          grad.addColorStop(0, `rgb(${Math.max(0, rr - 32)},${Math.max(0, gg - 26)},${Math.max(0, bb - 22)})`);
          grad.addColorStop(0.3, `rgb(${Math.min(255, rr + 14)},${Math.min(255, gg + 18)},${Math.min(255, bb + 18)})`);
          grad.addColorStop(1, `rgb(${Math.max(0, rr - 18)},${Math.max(0, gg - 16)},${Math.max(0, bb - 12)})`);
          ctx.fillStyle = grad;
        }
        ctx.fill();
        ctx.restore();
      };

      drawTile(x);
      if (x + w > 256) {
        drawTile(x - 256);
      }
    }
  }
  return canvas;
}

function makeCeramicFloorCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#DFC9A6';
  ctx.fillRect(0, 0, 256, 256);

  const tiles = 4;
  const step = 256 / tiles;
  ctx.strokeStyle = '#C7AF89';
  ctx.lineWidth = 3;

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const alt = (r + c) % 2 === 0;
      ctx.fillStyle = alt ? '#FAECD0' : '#EED9B4';
      ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
      ctx.strokeRect(c * step, r * step, step, step);
    }
  }
  return canvas;
}

function makeWoodGrainCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#bf7e43';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const wave = Math.sin(y * 0.14) * 12 + Math.cos(y * 0.05) * 7;
    const tone = Math.floor(wave);
    ctx.fillStyle = `rgb(${194 + tone},${128 + Math.floor(tone * 0.72)},${69 + Math.floor(tone * 0.4)})`;
    ctx.fillRect(0, y, 256, 2);
  }
  ctx.strokeStyle = 'rgba(92, 54, 22, 0.28)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return canvas;
}

function makeCourtyardPaverCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#BDA784';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 4;
  const w = 256 / cols;
  const h = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 0 ? 0 : w * 0.5;
      const x = (c * w + offsetX) % 256;
      const y = r * h;
      const v = ((r * 11 + c * 7) % 14) - 7;
      const warm = (r + c) % 3 === 0 ? 6 : 0;
      ctx.fillStyle = `rgb(${236 + v + warm},${218 + v},${188 + v - warm})`;
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      if (x + w > 256) {
        ctx.fillRect(x - 256 + 2, y + 2, w - 4, h - 4);
      }
    }
  }
  return canvas;
}

function makeGrassCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Vivid stylized Grass Green (#8EDB87) with soft mowed bands
  ctx.fillStyle = '#8EDB87';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#7ECF78';
  ctx.fillRect(0, 0, 128, 256);

  for (let i = 0; i < 3600; i++) {
    const px = Math.abs((Math.sin(i * 19.13) * 43758.5) % 1) * 256;
    const py = Math.abs((Math.cos(i * 41.77) * 24634.6) % 1) * 256;
    const dark = i % 3 === 0;
    ctx.fillStyle = dark ? '#6BC166' : '#A4E79D';
    ctx.fillRect(px, py, 2, 4);
  }
  return canvas;
}

function makeCourtSurfaceCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  // Cheerful Sky Blue (#79C9F5) court surface with Coral & Sunny Yellow accents
  ctx.fillStyle = '#79C9F5';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle inner playing zone
  ctx.fillStyle = '#68BCEB';
  ctx.fillRect(36, 36, 440, 440);

  for (let i = 0; i < 2800; i++) {
    const px = Math.abs((Math.sin(i * 15.7) * 32145.1) % 1) * 512;
    const py = Math.abs((Math.cos(i * 31.3) * 65432.7) % 1) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,241,214,0.12)' : 'rgba(15,23,42,0.04)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Sunny Yellow end-zone arcs
  ctx.fillStyle = '#FFD66B';
  ctx.beginPath();
  ctx.arc(256, 36, 72, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 476, 72, Math.PI, Math.PI * 2);
  ctx.fill();

  // Warm Cream outer boundary & center line
  ctx.strokeStyle = '#FFF1D6';
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, 460, 460);

  ctx.beginPath();
  ctx.moveTo(26, 256);
  ctx.lineTo(486, 256);
  ctx.stroke();

  // Coral center circle
  ctx.fillStyle = '#FF927E';
  ctx.beginPath();
  ctx.arc(256, 256, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFF1D6';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(256, 256, 72, 0, Math.PI * 2);
  ctx.stroke();

  return canvas;
}

function makeChalkboardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b4f3a';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(24, 24, 464, 208);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Hidup Rukun di Sekolah', 256, 78);

  ctx.fillStyle = '#fde68a';
  ctx.font = '24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('1. Saling Menolong   2. Berbagi Alat Tulis', 256, 134);
  ctx.fillText('3. Piket Bersama      4. Mendengarkan Teman', 256, 178);

  return canvas;
}

function makeSignCanvas(
  title: string,
  subtitle: string,
  bg: string,
  fg: string,
  border = '#d97706',
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = fg;
  ctx.font = 'bold 36px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 62);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 98);
  return canvas;
}

function makeLibraryRugCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Cozy Lavender (#B9A5F5) & Cream (#FFF1D6) & Sunny Yellow (#FFD66B) stylized library rug
  ctx.fillStyle = '#E6DEFF';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#B9A5F5';
  ctx.lineWidth = 16;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.strokeStyle = '#FFD66B';
  ctx.lineWidth = 7;
  ctx.strokeRect(34, 34, 188, 188);

  ctx.fillStyle = '#B9A5F5';
  ctx.beginPath();
  ctx.arc(128, 128, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF1D6';
  ctx.beginPath();
  ctx.arc(128, 128, 26, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

function makeAoStripCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(18, 28, 46, 0.44)');
  grad.addColorStop(0.55, 'rgba(18, 28, 46, 0.14)');
  grad.addColorStop(1, 'rgba(18, 28, 46, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
}

function makePosterCanvas(title: string, lines: string[], bg: string, border: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 176);

  ctx.fillStyle = border;
  ctx.fillRect(20, 20, 216, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 47);

  ctx.fillStyle = '#1e293b';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 128, 92 + idx * 32);
  });
  return canvas;
}

function makeArtworkBoardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c98a52';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#6d4423';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 182);

  // Two student artwork sheets pinned to corkboard
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(24, 28, 92, 132);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(140, 28, 92, 132);

  // Simple sun + house + flower doodles
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(88, 56, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(42, 96, 44, 36);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(28, 132, 84, 14);

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(186, 86, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(170, 126, 11, 0, Math.PI * 2);
  ctx.arc(202, 126, 11, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

function makeContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.5)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

function makeEyeIrisCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Soft shaded sclera (warm off-white with subtle edge shadow)
  const scleraGrad = ctx.createRadialGradient(64, 64, 24, 64, 64, 64);
  scleraGrad.addColorStop(0, '#ffffff');
  scleraGrad.addColorStop(0.65, '#f8fafc');
  scleraGrad.addColorStop(1, '#dce3ec');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, 128, 128);

  // Equirectangular SphereGeometry stretches U 2x wider than V; compensate with 0.52x horizontal scale
  ctx.save();
  ctx.translate(64, 64);
  ctx.scale(0.52, 1.0);

  const irisGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
  irisGrad.addColorStop(0, '#120c0a');
  irisGrad.addColorStop(0.32, '#140e0c');
  irisGrad.addColorStop(0.38, '#664028');
  irisGrad.addColorStop(0.75, '#3b2416');
  irisGrad.addColorStop(0.92, '#24150d');
  irisGrad.addColorStop(1, '#160d08');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(180, 128, 82, 0.42)';
  ctx.lineWidth = 1.5;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
    ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
    ctx.stroke();
  }

  // Deep Pupil
  ctx.fillStyle = '#070505';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  // Primary & secondary studio catchlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.arc(-11, -13, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(10, 12, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return canvas;
}

function makeHairStrandCanvas(isBump: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isBump ? '#808080' : '#ececec';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 2) {
    const wave = Math.sin(x * 0.22) * 16 + Math.cos(x * 0.53) * 8 + ((x * 17) % 16) - 8;
    const val = isBump ? 128 + wave * 2.1 : 230 + wave * 0.85;
    const c = Math.max(35, Math.min(255, Math.round(val)));
    ctx.strokeStyle = `rgb(${c},${c},${c})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 85, x - 4, 170, x, 256);
    ctx.stroke();
  }

  if (!isBump) {
    const shine = ctx.createLinearGradient(0, 60, 0, 140);
    shine.addColorStop(0, 'rgba(255,255,255,0)');
    shine.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 60, 256, 80);
  }
  return canvas;
}

function makeFabricCanvas(baseHex: string, foldHex: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.032)';
  for (let y = 0; y < 256; y += 3) {
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillRect(x, 0, 1, 256);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let d = -256; d < 256; d += 6) {
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + 256, 256);
    ctx.stroke();
  }

  for (let i = 0; i < 6; i++) {
    const gx = 24 + i * 42;
    const grad = ctx.createLinearGradient(gx - 14, 150, gx + 14, 256);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, foldHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 14, 115, 28, 141);
  }

  return canvas;
}

function makeFabricBumpCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = '#949494';
    ctx.fillRect(0, y, 256, 1.5);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = '#707070';
    ctx.fillRect(x, 0, 1.5, 256);
  }

  for (let i = 0; i < 6; i++) {
    const gx = 22 + i * 42;
    const grad = ctx.createLinearGradient(gx - 12, 125, gx + 12, 256);
    grad.addColorStop(0, 'rgba(128,128,128,0)');
    grad.addColorStop(0.4, 'rgba(70,70,70,0.58)');
    grad.addColorStop(0.65, 'rgba(186,186,186,0.58)');
    grad.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 12, 120, 24, 136);
  }

  return canvas;
}

function makeUniformBadgeCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 64, 32);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 32, 64, 32);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 58, 58);

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 20px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SD', 32, 47);

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(32, 17, 7, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function makeFaceWarmthCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  // Rosy cheerful child cheeks
  [46, 82].forEach((cx) => {
    const blush = ctx.createRadialGradient(cx, 142, 1, cx, 142, 16);
    blush.addColorStop(0, 'rgba(240, 110, 102, 0.34)');
    blush.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.ellipse(cx, 142, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  const nose = ctx.createRadialGradient(64, 134, 1, 64, 134, 8);
  nose.addColorStop(0, 'rgba(232, 125, 110, 0.24)');
  nose.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.arc(64, 134, 8, 0, Math.PI * 2);
  ctx.fill();

  [52, 76].forEach((ex) => {
    const eyeShade = ctx.createRadialGradient(ex, 122, 1, ex, 122, 10);
    eyeShade.addColorStop(0, 'rgba(170, 110, 92, 0.16)');
    eyeShade.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = eyeShade;
    ctx.beginPath();
    ctx.arc(ex, 122, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const plasterWall = configureTexture(makePlasterCanvas(false), true, maxAnisotropy, 3, 2);
  const plasterBump = configureTexture(makePlasterCanvas(true), false, maxAnisotropy, 3, 2);
  const roofTile = configureTexture(makeRoofTileCanvas(false), true, maxAnisotropy, 3, 2);
  const roofBump = configureTexture(makeRoofTileCanvas(true), false, maxAnisotropy, 3, 2);
  const ceramicFloor = configureTexture(makeCeramicFloorCanvas(), true, maxAnisotropy, 4, 4);
  const woodGrain = configureTexture(makeWoodGrainCanvas(), true, maxAnisotropy, 2, 2);
  const courtyardPaver = configureTexture(makeCourtyardPaverCanvas(), true, maxAnisotropy, 6, 6);
  const grass = configureTexture(makeGrassCanvas(), true, maxAnisotropy, 8, 8);
  const courtSurface = configureTexture(makeCourtSurfaceCanvas(), true, maxAnisotropy, 1, 1);
  const chalkboard = configureTexture(makeChalkboardCanvas(), true, maxAnisotropy, 1, 1);
  const schoolSign = configureTexture(
    makeSignCanvas('SDN INDONESIA EMAS', 'Sekolah Ramah & Hidup Rukun', '#1e3a5f', '#FFF1D6', '#FFD66B'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const welcomeBanner = configureTexture(
    makeSignCanvas('SELAMAT DATANG', 'Hidup Rukun di Sekolah', '#0369a1', '#FFF1D6', '#FFD66B'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const canteenSign = configureTexture(
    makeSignCanvas('KANTIN SEHAT', 'Antre Tertib · Makan Bersama', '#c2410c', '#FFF1D6', '#FFD66B'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const canteenMenu = configureTexture(
    makePosterCanvas('MENU SEHAT', ['Buah Segar', 'Roti & Susu', 'Bubur Kacang'], '#FFF1D6', '#FF927E'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const classroomPoster = configureTexture(
    makePosterCanvas('PANCASILA', ['1. Ketuhanan', '2. Kemanusiaan', '3. Persatuan'], '#FFF1D6', '#79C9F5'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const classroomRulesPoster = configureTexture(
    makePosterCanvas('ATURAN KELAS', ['Saling Tolong', 'Jaga Kebersihan', 'Dengar Teman'], '#FFF1D6', '#8EDB87'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const classroomSign = configureTexture(
    makeSignCanvas('RUANG KELAS 2', 'Belajar Bersama · Piket Rukun', '#0284c7', '#FFF1D6', '#FFD66B'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const classroomArtwork = configureTexture(
    makeArtworkBoardCanvas(),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const libraryPoster = configureTexture(
    makePosterCanvas('POJOK BACA', ['Baca Tenang', 'Rawat Buku', 'Antre Tertib'], '#FFF1D6', '#B9A5F5'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const librarySign = configureTexture(
    makeSignCanvas('PERPUSTAKAAN', 'Baca Tenang · Kembalikan Buku', '#6d28d9', '#FFF1D6', '#B9A5F5'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const gardenSign = configureTexture(
    makeSignCanvas('TAMAN SEKOLAH', 'Siram Tanaman · Jaga Kebersihan', '#15803d', '#FFF1D6', '#8EDB87'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const libraryRug = configureTexture(makeLibraryRugCanvas(), true, maxAnisotropy, 1, 1);
  const aoShadow = configureTexture(makeAoStripCanvas(), true, maxAnisotropy, 1, 1);
  aoShadow.wrapS = THREE.ClampToEdgeWrapping;
  aoShadow.wrapT = THREE.ClampToEdgeWrapping;

  const contactShadow = configureTexture(makeContactShadowCanvas(), true, maxAnisotropy, 1, 1);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  const eyeIris = configureTexture(makeEyeIrisCanvas(), true, maxAnisotropy, 1, 1);
  eyeIris.wrapS = THREE.ClampToEdgeWrapping;
  eyeIris.wrapT = THREE.ClampToEdgeWrapping;

  const hairStrand = configureTexture(makeHairStrandCanvas(false), true, maxAnisotropy, 2, 1);
  const hairBump = configureTexture(makeHairStrandCanvas(true), false, maxAnisotropy, 2, 1);

  const fabricWhite = configureTexture(
    makeFabricCanvas('#f8fafc', 'rgba(148, 163, 184, 0.22)'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const fabricRed = configureTexture(
    makeFabricCanvas('#c82828', 'rgba(69, 10, 10, 0.26)'),
    true,
    maxAnisotropy,
    1,
    1,
  );
  const fabricBump = configureTexture(makeFabricBumpCanvas(), false, maxAnisotropy, 1, 1);
  const uniformBadge = configureTexture(makeUniformBadgeCanvas(), true, maxAnisotropy, 1, 1);
  uniformBadge.wrapS = THREE.ClampToEdgeWrapping;
  uniformBadge.wrapT = THREE.ClampToEdgeWrapping;
  const faceWarmth = configureTexture(makeFaceWarmthCanvas(), true, maxAnisotropy, 1, 1);
  faceWarmth.wrapS = THREE.ClampToEdgeWrapping;
  faceWarmth.wrapT = THREE.ClampToEdgeWrapping;

  return {
    plasterWall,
    plasterBump,
    roofTile,
    roofBump,
    ceramicFloor,
    woodGrain,
    courtyardPaver,
    grass,
    courtSurface,
    chalkboard,
    schoolSign,
    libraryRug,
    contactShadow,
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
    aoShadow,
    eyeIris,
    hairStrand,
    hairBump,
    fabricWhite,
    fabricRed,
    fabricBump,
    uniformBadge,
    faceWarmth,
    dispose: () => {
      plasterWall.dispose();
      plasterBump.dispose();
      roofTile.dispose();
      roofBump.dispose();
      ceramicFloor.dispose();
      woodGrain.dispose();
      courtyardPaver.dispose();
      grass.dispose();
      courtSurface.dispose();
      chalkboard.dispose();
      schoolSign.dispose();
      libraryRug.dispose();
      contactShadow.dispose();
      canteenSign.dispose();
      canteenMenu.dispose();
      classroomPoster.dispose();
      classroomSign.dispose();
      classroomArtwork.dispose();
      classroomRulesPoster.dispose();
      libraryPoster.dispose();
      librarySign.dispose();
      gardenSign.dispose();
      welcomeBanner.dispose();
      aoShadow.dispose();
      eyeIris.dispose();
      hairStrand.dispose();
      hairBump.dispose();
      fabricWhite.dispose();
      fabricRed.dispose();
      fabricBump.dispose();
      uniformBadge.dispose();
      faceWarmth.dispose();
    },
  };
}
