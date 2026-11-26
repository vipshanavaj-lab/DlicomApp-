import * as THREE from 'three';
import {
  BlockDef,
  BossDef,
  CheckpointDef,
  CoinDef,
  DecorDef,
  EnemyDef,
  HazardDef,
  LevelDef,
  PlatformDef,
  PlatformKind,
} from './types';

export const DLICOM_LOGO_URL = '/assets/aistudio/Screenshot_2026_1108_114216_301ab9be.png';
export const DLICOM_MASCOT_URL = '/assets/aistudio/Screenshot_2026_1122_211606_6c82e30b.png';

export interface LivePlatform {
  def: PlatformDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  fallingState: 'idle' | 'shaking' | 'falling' | 'respawning';
  stateTimer: number;
  baseX: number;
  baseY: number;
  phaseMats?: THREE.MeshStandardMaterial[];
  phaseWarning?: boolean;
}

export interface LiveBlock {
  def: BlockDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  w: number;
  h: number;
  used: boolean;
  broken: boolean;
  bumpOffset: number;
  shakeTimer: number;
  glowTimer: number;
  powerTriggered: boolean;
  remainingCoins: number;
  faceMat?: THREE.MeshStandardMaterial;
}

export interface LiveCoin {
  def: CoinDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  collected: boolean;
  collectAnim: number;
  baseY: number;
}

export interface LiveEnemy {
  def: EnemyDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  alive: boolean;
  squishTimer: number;
  baseY: number;
  jumpTimer: number;
  fireTimer: number;
  chargeTimer: number;
  limbs: THREE.Object3D[];
}

export interface LiveBoss {
  def: BossDef;
  mesh: THREE.Group;
  arenaBackGate: THREE.Mesh;
  arenaExitGate: THREE.Mesh;
  crownMesh: THREE.Mesh;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  haloMesh?: THREE.Object3D;
  armorMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  active: boolean;
  defeated: boolean;
  aiState: 'idle' | 'patrol' | 'telegraphCharge' | 'charge' | 'leapUp' | 'slam' | 'vulnerable';
  stateTimer: number;
  hitTimer: number;
  shootCooldown: number;
  facingRight: boolean;
}

export interface LiveHazard {
  def: HazardDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  flameActive: boolean;
  flameMesh?: THREE.Mesh;
}

export interface LiveCheckpoint {
  def: CheckpointDef;
  mesh: THREE.Group;
  flagMesh: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  activated: boolean;
  raiseProgress: number;
}

export interface FloatingBackdropIsland {
  group: THREE.Group;
  baseY: number;
  phase: number;
}

export interface BuiltWorld {
  group: THREE.Group;
  platforms: LivePlatform[];
  blocks: LiveBlock[];
  coins: LiveCoin[];
  enemies: LiveEnemy[];
  boss?: LiveBoss;
  hazards: LiveHazard[];
  checkpoints: LiveCheckpoint[];
  finishGroup: THREE.Group;
  finishFlag: THREE.Mesh;
  clouds: THREE.Group[];
  floatingIslands: FloatingBackdropIsland[];
  waterMeshes: THREE.Mesh[];
  waterNormalTex?: THREE.CanvasTexture;
  waterfallTex?: THREE.CanvasTexture;
  dispose: () => void;
}

function createTurquoiseGrassTexture(
  baseHex: string,
  turquoiseHex: string,
  highlightHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.55, turquoiseHex);
  grad.addColorStop(1, baseHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Organic emerald & turquoise turf flecks and blade strokes
  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 3 === 0 ? highlightHex : i % 2 === 0 ? turquoiseHex : 'rgba(255,255,255,0.12)';
    ctx.globalAlpha = i % 3 === 0 ? 0.28 : 0.22;
    ctx.fillRect(x, y, 3 + (i % 4), 2);
  }
  ctx.globalAlpha = 1;

  // Subtle woven sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let y = 8; y < 256; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(64, y + 6, 192, y - 6, 256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createDeepBlueTerrainTexture(baseHex: string, stratumHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle stone/earth strata bands in deep sapphire and indigo
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = stratumHex;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, y, 256, 14);
  }
  ctx.globalAlpha = 1;

  // Carved stone blocks & bevel highlights
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const ry = r * 64;
    const offset = r % 2 === 0 ? 0 : 48;
    for (let c = -1; c < 4; c++) {
      ctx.strokeRect(c * 96 + offset + 3, ry + 3, 90, 58);
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(6,182,212,0.09)';
    ctx.fillRect((i * 59) % 256, (i * 97) % 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createPlatformPanelTexture(
  primaryHex: string,
  secondaryHex: string,
  seamHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, primaryHex);
  grad.addColorStop(1, secondaryHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle geometric panel lines and bevels
  ctx.strokeStyle = seamHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 240, 240);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(128, 8);
  ctx.lineTo(128, 248);
  ctx.moveTo(8, 128);
  ctx.lineTo(248, 128);
  ctx.stroke();

  // Corner tech inlays
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (const [cx, cy] of [
    [22, 22],
    [234, 22],
    [22, 234],
    [234, 234],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const dx =
        Math.cos(u * 3 + v * 2) * 0.35 +
        Math.cos(u * 6 - v * 4) * 0.2;
      const dy =
        Math.sin(v * 4 + u * 2) * 0.35 +
        Math.sin(v * 7 - u * 3) * 0.2;
      const nx = Math.max(0, Math.min(255, Math.round((dx * 0.5 + 0.5) * 255)));
      const ny = Math.max(0, Math.min(255, Math.round((dy * 0.5 + 0.5) * 255)));
      const idx = (y * size + x) * 4;
      data[idx] = nx;
      data[idx + 1] = ny;
      data[idx + 2] = 240;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  // Normal map stays in linear (NoColorSpace)
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  return tex;
}

function createRewardBlockTexture(used: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  if (used) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 118, 118);
  } else {
    // Premium royal blue & purple gradient block face
    const grad = ctx.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, '#1e40af');
    grad.addColorStop(0.5, '#4f46e5');
    grad.addColorStop(1, '#7c3aed');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Subtle inner bevel highlight
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 100, 100);
  }

  // Metallic corner rivets
  ctx.fillStyle = used ? '#475569' : '#e0f2fe';
  const corners = [
    [18, 18],
    [110, 18],
    [18, 110],
    [110, 110],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!used) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 76px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 67, 69);

    const qGrad = ctx.createLinearGradient(0, 28, 0, 96);
    qGrad.addColorStop(0, '#ffffff');
    qGrad.addColorStop(1, '#a5f3fc');
    ctx.fillStyle = qGrad;
    ctx.fillText('?', 64, 65);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrickTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Deep navy mortar with carved royal blue & purple stone bricks
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);

  const rows = 4;
  const rowH = 32;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 32;
    for (let c = -1; c < 3; c++) {
      const bx = c * 64 + offset + 3;
      const by = r * rowH + 3;
      const grad = ctx.createLinearGradient(bx, by, bx + 58, by + rowH - 6);
      grad.addColorStop(0, (r + c) % 2 === 0 ? '#1d4ed8' : '#4338ca');
      grad.addColorStop(1, (r + c) % 2 === 0 ? '#3730a3' : '#6d28d9');
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, 58, rowH - 6);

      // Crisp top highlight bevel
      ctx.fillStyle = 'rgba(165, 243, 252, 0.28)';
      ctx.fillRect(bx, by, 58, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFallbackDlicomCoinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#021238');
  grad.addColorStop(0.55, '#072a7a');
  grad.addColorStop(1, '#00b4d8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < 256; x += 10) {
    ctx.fillRect(x, 0, 4, 256);
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(64, 152);
  ctx.quadraticCurveTo(56, 86, 128, 60);
  ctx.lineTo(208, 60);
  ctx.quadraticCurveTo(216, 60, 212, 68);
  ctx.lineTo(156, 102);
  ctx.lineTo(128, 76);
  ctx.lineTo(96, 118);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(192, 104);
  ctx.quadraticCurveTo(200, 170, 128, 196);
  ctx.lineTo(48, 196);
  ctx.quadraticCurveTo(40, 196, 44, 188);
  ctx.lineTo(100, 154);
  ctx.lineTo(128, 180);
  ctx.lineTo(160, 138);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-18, -18, 36, 36);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildLevelWorld(
  level: LevelDef,
  maxAnisotropy: number,
  sharedLogoTexture?: THREE.Texture
): BuiltWorld {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = maxAnisotropy;
    textures.push(t);
    return t;
  };

  // Load or reuse official DlicomApp logo texture
  let coinFaceTexture: THREE.Texture;
  if (sharedLogoTexture) {
    coinFaceTexture = sharedLogoTexture;
  } else {
    coinFaceTexture = trackTex(createFallbackDlicomCoinTexture());
    const loader = new THREE.TextureLoader();
    loader.load(DLICOM_LOGO_URL, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = maxAnisotropy;
      coinFaceTexture.image = loaded.image;
      coinFaceTexture.needsUpdate = true;
    });
  }

  // Per-biome palette strictly anchored in Blue, Cyan, Purple, White, and Turquoise/Emerald grass
  const getBiomeTheme = () => {
    switch (level.biome) {
      case 'mushroom':
        return {
          grassBase: '#059669',
          grassTurq: '#2dd4bf',
          grassHi: '#99f6e4',
          bodyBase: '#1e3a6e',
          bodyStratum: '#312e81',
          treeTurq: 0x14b8a6,
          treePurple: 0xa855f7,
          hillNear: 0x1d4ed8,
          hillMid: 0x4c1d95,
          hillFar: 0x6d28d9,
        };
      case 'floating':
        return {
          grassBase: '#0d9488',
          grassTurq: '#22d3ee',
          grassHi: '#cffafe',
          bodyBase: '#1e3a8a',
          bodyStratum: '#4338ca',
          treeTurq: 0x2dd4bf,
          treePurple: 0x8b5cf6,
          hillNear: 0x2563eb,
          hillMid: 0x4f46e5,
          hillFar: 0x7c3aed,
        };
      case 'river':
        return {
          grassBase: '#047857',
          grassTurq: '#14b8a6',
          grassHi: '#67e8f9',
          bodyBase: '#172e5c',
          bodyStratum: '#1e40af',
          treeTurq: 0x10b981,
          treePurple: 0x7c3aed,
          hillNear: 0x0369a1,
          hillMid: 0x3730a3,
          hillFar: 0x5b21b6,
        };
      case 'cave':
        return {
          grassBase: '#0e7490',
          grassTurq: '#06b6d4',
          grassHi: '#a5f3fc',
          bodyBase: '#0f172a',
          bodyStratum: '#1e1b4b',
          treeTurq: 0x06b6d4,
          treePurple: 0x7c3aed,
          hillNear: 0x1e293b,
          hillMid: 0x312e81,
          hillFar: 0x4c1d95,
        };
      case 'moving':
        return {
          grassBase: '#0284c7',
          grassTurq: '#22d3ee',
          grassHi: '#e0f2fe',
          bodyBase: '#172554',
          bodyStratum: '#312e81',
          treeTurq: 0x2dd4bf,
          treePurple: 0x8b5cf6,
          hillNear: 0x1e3a8a,
          hillMid: 0x4338ca,
          hillFar: 0x6d28d9,
        };
      case 'mountain':
        return {
          grassBase: '#0f766e',
          grassTurq: '#5eead4',
          grassHi: '#f0f9ff',
          bodyBase: '#1e293b',
          bodyStratum: '#3b2f6e',
          treeTurq: 0x14b8a6,
          treePurple: 0x8b5cf6,
          hillNear: 0x1e3a8a,
          hillMid: 0x4338ca,
          hillFar: 0x6d28d9,
        };
      case 'darkforest':
        return {
          grassBase: '#065f46',
          grassTurq: '#0d9488',
          grassHi: '#5eead4',
          bodyBase: '#17153b',
          bodyStratum: '#2e1a6b',
          treeTurq: 0x14b8a6,
          treePurple: 0x9333ea,
          hillNear: 0x1e1b4b,
          hillMid: 0x3b0764,
          hillFar: 0x581c87,
        };
      case 'skykingdom':
        return {
          grassBase: '#0d9488',
          grassTurq: '#38bdf8',
          grassHi: '#f8fafc',
          bodyBase: '#1e3a8a',
          bodyStratum: '#4c1d95',
          treeTurq: 0x2dd4bf,
          treePurple: 0xa855f7,
          hillNear: 0x2563eb,
          hillMid: 0x5b21b6,
          hillFar: 0x7c3aed,
        };
      case 'castle':
      case 'darkcastle':
        return {
          grassBase: '#1e1b4b',
          grassTurq: '#4338ca',
          grassHi: '#38bdf8',
          bodyBase: '#0b1026',
          bodyStratum: '#2e1065',
          treeTurq: 0x06b6d4,
          treePurple: 0x9333ea,
          hillNear: 0x17153b,
          hillMid: 0x3b0764,
          hillFar: 0x5b21b6,
        };
      case 'bossarena':
        return {
          grassBase: '#1e1b4b',
          grassTurq: '#312e81',
          grassHi: '#67e8f9',
          bodyBase: '#0a0f24',
          bodyStratum: '#3b0764',
          treeTurq: 0x22d3ee,
          treePurple: 0xa855f7,
          hillNear: 0x17153b,
          hillMid: 0x311054,
          hillFar: 0x4c1d95,
        };
      case 'volcano':
        return {
          grassBase: '#3b0764',
          grassTurq: '#6d28d9',
          grassHi: '#f472b6',
          bodyBase: '#130b24',
          bodyStratum: '#3b0764',
          treeTurq: 0x22d3ee,
          treePurple: 0xc026d3,
          hillNear: 0x1e1338,
          hillMid: 0x4a044e,
          hillFar: 0x701a75,
        };
      case 'frozen':
        return {
          grassBase: '#0284c7',
          grassTurq: '#7dd3fc',
          grassHi: '#ffffff',
          bodyBase: '#163567',
          bodyStratum: '#312e81',
          treeTurq: 0x38bdf8,
          treePurple: 0xa5b4fc,
          hillNear: 0x1d4ed8,
          hillMid: 0x4f46e5,
          hillFar: 0x818cf8,
        };
      default: // Level 1 Starter World
        return {
          grassBase: '#059669',
          grassTurq: '#14b8a6',
          grassHi: '#67e8f9',
          bodyBase: '#173061',
          bodyStratum: '#1e3a8a',
          treeTurq: 0x14b8a6,
          treePurple: 0x8b5cf6,
          hillNear: 0x1d4ed8,
          hillMid: 0x4338ca,
          hillFar: 0x6d28d9,
        };
    }
  };
  const theme = getBiomeTheme();

  // Procedural textures
  const grassTex = trackTex(
    createTurquoiseGrassTexture(theme.grassBase, theme.grassTurq, theme.grassHi)
  );
  const terrainBodyTex = trackTex(
    createDeepBlueTerrainTexture(theme.bodyBase, theme.bodyStratum)
  );
  const stonePanelTex = trackTex(
    createPlatformPanelTexture('#1e3a8a', '#312e81', 'rgba(125, 211, 252, 0.35)')
  );
  const cyanWhitePanelTex = trackTex(
    createPlatformPanelTexture('#e0f2fe', '#bae6fd', 'rgba(14, 165, 233, 0.35)')
  );
  const movingPanelTex = trackTex(
    createPlatformPanelTexture('#0284c7', '#1d4ed8', 'rgba(255, 255, 255, 0.45)')
  );
  const fallingPanelTex = trackTex(
    createPlatformPanelTexture('#4338ca', '#6d28d9', 'rgba(224, 242, 254, 0.48)')
  );
  const castlePanelTex = trackTex(
    createPlatformPanelTexture('#171b3d', '#2e1065', 'rgba(56, 189, 248, 0.38)')
  );

  // Calibrated PBR platform materials (varied roughness & metalness, no flat colors)
  const matDirt = trackMat(
    new THREE.MeshStandardMaterial({ map: terrainBodyTex, roughness: 0.82, metalness: 0.08 })
  );
  const matGrassTop = trackMat(
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.62, metalness: 0.05 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ map: stonePanelTex, roughness: 0.52, metalness: 0.18 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ map: cyanWhitePanelTex, roughness: 0.42, metalness: 0.14 })
  );
  const matBridgeRail = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.65 })
  );
  const matIce = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: cyanWhitePanelTex,
      color: 0xe0f2fe,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );
  const matCloud = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, metalness: 0.02 })
  );
  const matCloudUnder = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.9, metalness: 0.02 })
  );
  const matCastle = trackMat(
    new THREE.MeshStandardMaterial({ map: castlePanelTex, roughness: 0.48, metalness: 0.28 })
  );
  const matMoving = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: movingPanelTex,
      roughness: 0.28,
      metalness: 0.35,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    })
  );
  const matMovingRim = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.45 })
  );
  const matFalling = trackMat(
    new THREE.MeshStandardMaterial({ map: fallingPanelTex, roughness: 0.5, metalness: 0.22 })
  );
  const matMushroomCap = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7c3aed,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.4,
    })
  );
  const matMushroomSpot = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.45 })
  );

  const rewardActiveTex = trackTex(createRewardBlockTexture(false));
  const rewardUsedTex = trackTex(createRewardBlockTexture(true));
  const brickTex = trackTex(createBrickTexture());

  const matRewardActive = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: rewardActiveTex,
      roughness: 0.26,
      metalness: 0.22,
      clearcoat: 0.5,
      clearcoatRoughness: 0.18,
    })
  );
  const matRewardUsed = trackMat(
    new THREE.MeshStandardMaterial({ map: rewardUsedTex, roughness: 0.72, metalness: 0.12 })
  );
  const matBrick = trackMat(
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.52, metalness: 0.18 })
  );

  // --- 1. BUILD PLATFORMS ---
  const platforms: LivePlatform[] = [];

  const getPlatformTopMaterial = (kind: PlatformKind): THREE.Material => {
    switch (kind) {
      case 'stone':
        return matStone;
      case 'wood':
      case 'bridge':
        return matWood;
      case 'ice':
        return matIce;
      case 'cloud':
        return matCloud;
      case 'castle':
        return matCastle;
      case 'moving':
      case 'rotating':
        return matMoving;
      case 'falling':
        return matFalling;
      case 'mushroomBounce':
        return matMushroomCap;
      default:
        return matGrassTop;
    }
  };

  for (const pDef of level.platforms) {
    const pGroup = new THREE.Group();
    const depth = pDef.d ?? 3.6;
    const kind: PlatformKind = pDef.kind ?? 'grass';
    let phaseMats: THREE.MeshStandardMaterial[] | undefined;

    if (kind === 'mushroomBounce') {
      const stalkGeo = trackGeo(new THREE.CylinderGeometry(0.35, 0.48, Math.max(0.8, pDef.h), 16));
      const stalk = new THREE.Mesh(stalkGeo, matCloud);
      stalk.position.y = -pDef.h * 0.3;
      stalk.castShadow = true;
      pGroup.add(stalk);

      const capGeo = trackGeo(new THREE.CylinderGeometry(pDef.w * 0.5, pDef.w * 0.56, pDef.h * 0.55, 20));
      const cap = new THREE.Mesh(capGeo, matMushroomCap);
      cap.position.y = pDef.h * 0.22;
      cap.castShadow = true;
      cap.receiveShadow = true;
      pGroup.add(cap);

      for (let s = -1; s <= 1; s++) {
        const spotGeo = trackGeo(new THREE.SphereGeometry(0.19, 10, 8));
        spotGeo.scale(1, 0.42, 1);
        const spot = new THREE.Mesh(spotGeo, matMushroomSpot);
        spot.position.set(s * (pDef.w * 0.25), pDef.h * 0.5, s === 0 ? 0.25 : -0.2);
        pGroup.add(spot);
      }
    } else if (kind === 'bridge') {
      const plankCount = Math.max(2, Math.floor(pDef.w / 0.8));
      const plankW = pDef.w / plankCount;
      const plankGeo = trackGeo(new THREE.BoxGeometry(plankW * 0.9, pDef.h, depth * 0.85));
      for (let i = 0; i < plankCount; i++) {
        const plank = new THREE.Mesh(plankGeo, i % 2 === 0 ? matWood : matIce);
        plank.position.x = -pDef.w / 2 + plankW * (i + 0.5);
        plank.castShadow = true;
        plank.receiveShadow = true;
        pGroup.add(plank);
      }
      const railGeo = trackGeo(new THREE.BoxGeometry(pDef.w, 0.1, 0.12));
      const railBack = new THREE.Mesh(railGeo, matBridgeRail);
      railBack.position.set(0, pDef.h * 0.5 + 0.45, -depth * 0.4);
      pGroup.add(railBack);
      const postGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.65, 0.14));
      for (const px of [-pDef.w / 2 + 0.2, 0, pDef.w / 2 - 0.2]) {
        const post = new THREE.Mesh(postGeo, matBridgeRail);
        post.position.set(px, pDef.h * 0.5 + 0.25, -depth * 0.4);
        pGroup.add(post);
      }
    } else if (kind === 'moving') {
      const coreGeo = trackGeo(new THREE.BoxGeometry(pDef.w, pDef.h * 0.72, depth * 0.82));
      const core = new THREE.Mesh(coreGeo, matMoving);
      core.castShadow = true;
      core.receiveShadow = true;
      pGroup.add(core);

      const trimGeo = trackGeo(new THREE.BoxGeometry(pDef.w + 0.14, pDef.h * 0.28, depth * 0.88));
      const trim = new THREE.Mesh(trimGeo, matMovingRim);
      trim.position.y = pDef.h * 0.36;
      trim.receiveShadow = true;
      pGroup.add(trim);
    } else if (kind === 'rotating') {
      // Static orbital hub & track ring centered at (pDef.x, pDef.y) so player clearly sees the orbit
      const orbitR = pDef.orbitRadius ?? 2.6;
      const hubGroup = new THREE.Group();
      const hubMesh = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.35, 0.35, 0.32, 16)),
        matBridgeRail
      );
      hubMesh.rotation.x = Math.PI / 2;
      hubGroup.add(hubMesh);
      const trackRingMat = trackMat(
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
      );
      const trackRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(orbitR, 0.045, 8, 40)), trackRingMat);
      hubGroup.add(trackRing);
      hubGroup.position.set(pDef.x, pDef.y, -0.5);
      group.add(hubGroup);

      // Moving orbital platform deck
      const coreGeo = trackGeo(new THREE.BoxGeometry(pDef.w, pDef.h * 0.72, depth * 0.8));
      const core = new THREE.Mesh(coreGeo, matMoving);
      core.castShadow = true;
      core.receiveShadow = true;
      pGroup.add(core);

      const trimGeo = trackGeo(new THREE.BoxGeometry(pDef.w + 0.12, pDef.h * 0.28, depth * 0.86));
      const trim = new THREE.Mesh(trimGeo, matMovingRim);
      trim.position.y = pDef.h * 0.36;
      pGroup.add(trim);
    } else if (kind === 'disappearing') {
      const phaseBodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.35,
          roughness: 0.22,
          metalness: 0.35,
          transparent: true,
          opacity: 0.92,
        })
      );
      const phaseTrimMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0x7c3aed,
          emissiveIntensity: 0.3,
          roughness: 0.2,
          transparent: true,
          opacity: 0.96,
        })
      );
      phaseMats = [phaseBodyMat, phaseTrimMat];

      const bodyGeo = trackGeo(new THREE.BoxGeometry(pDef.w, pDef.h * 0.72, depth * 0.85));
      const body = new THREE.Mesh(bodyGeo, phaseBodyMat);
      body.castShadow = true;
      body.receiveShadow = true;
      pGroup.add(body);

      const capGeo = trackGeo(new THREE.BoxGeometry(pDef.w + 0.12, pDef.h * 0.3, depth * 0.92));
      const cap = new THREE.Mesh(capGeo, phaseTrimMat);
      cap.position.y = pDef.h * 0.35;
      pGroup.add(cap);
    } else if (kind === 'cloud') {
      const puffCount = Math.max(3, Math.ceil(pDef.w / 1.2));
      for (let i = 0; i < puffCount; i++) {
        const puffGeo = trackGeo(new THREE.SphereGeometry(pDef.h * 0.75, 14, 12));
        puffGeo.scale(1.15, 0.78, 1.0);
        const puff = new THREE.Mesh(puffGeo, i % 2 === 0 ? matCloud : matCloudUnder);
        const t = puffCount === 1 ? 0 : i / (puffCount - 1) - 0.5;
        puff.position.set(t * (pDef.w - 0.9), 0, (i % 2 === 0 ? 1 : -1) * 0.2);
        puff.castShadow = true;
        puff.receiveShadow = true;
        pGroup.add(puff);
      }
      const slabGeo = trackGeo(new THREE.BoxGeometry(pDef.w, pDef.h * 0.45, depth * 0.65));
      const slab = new THREE.Mesh(slabGeo, matIce);
      slab.position.y = pDef.h * 0.2;
      slab.receiveShadow = true;
      pGroup.add(slab);
    } else {
      const capH = Math.min(0.42, pDef.h * 0.35);
      const bodyH = Math.max(0.2, pDef.h - capH);

      const bodyGeo = trackGeo(new THREE.BoxGeometry(pDef.w - 0.12, bodyH, depth - 0.14));
      const bodyMesh = new THREE.Mesh(
        bodyGeo,
        kind === 'castle' ? matCastle : kind === 'stone' ? matStone : matDirt
      );
      bodyMesh.position.y = -capH * 0.5;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      pGroup.add(bodyMesh);

      const capGeo = trackGeo(new THREE.BoxGeometry(pDef.w + 0.08, capH, depth + 0.08));
      const capMesh = new THREE.Mesh(capGeo, getPlatformTopMaterial(kind));
      capMesh.position.y = pDef.h * 0.5 - capH * 0.5;
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      pGroup.add(capMesh);

      // Subtle cyan-white architectural trim strip on white/blue/ice/secret platforms
      if (pDef.secret || kind === 'stone' || kind === 'castle' || kind === 'ice') {
        const trimGeo = trackGeo(new THREE.BoxGeometry(pDef.w + 0.14, 0.07, depth + 0.14));
        const trimMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: pDef.secret ? 0x22d3ee : kind === 'ice' ? 0xe0f2fe : 0x38bdf8,
            emissive: pDef.secret ? 0x0891b2 : kind === 'ice' ? 0x0ea5e9 : 0x0284c7,
            emissiveIntensity: pDef.secret ? 0.35 : 0.14,
            roughness: 0.28,
            metalness: 0.38,
          })
        );
        const trim = new THREE.Mesh(trimGeo, trimMat);
        trim.position.y = pDef.h * 0.5 - capH;
        pGroup.add(trim);
      }
    }

    const startX =
      kind === 'rotating'
        ? pDef.x + Math.cos(pDef.phase ?? 0) * (pDef.orbitRadius ?? 2.6)
        : pDef.x;
    const startY =
      kind === 'rotating'
        ? pDef.y + Math.sin(pDef.phase ?? 0) * (pDef.orbitRadius ?? 2.6)
        : pDef.y;

    pGroup.position.set(startX, startY, 0);
    group.add(pGroup);

    platforms.push({
      def: pDef,
      mesh: pGroup,
      x: startX,
      y: startY,
      w: pDef.w,
      h: pDef.h,
      vx: 0,
      vy: 0,
      fallingState: 'idle',
      stateTimer: 0,
      baseX: pDef.x,
      baseY: pDef.y,
      phaseMats,
      phaseWarning: false,
    });
  }

  // --- 2. REWARD & BREAKABLE BLOCKS (Blue & Purple Premium Finish) ---
  const blocks: LiveBlock[] = [];
  const blockGeo = trackGeo(new THREE.BoxGeometry(1.0, 1.0, 1.0));

  for (const bDef of level.blocks) {
    const bGroup = new THREE.Group();
    const isReward = bDef.kind === 'reward';
    const faceMat = isReward
      ? (trackMat(matRewardActive.clone()) as THREE.MeshStandardMaterial)
      : matBrick;

    const cube = new THREE.Mesh(blockGeo, faceMat);
    cube.castShadow = true;
    cube.receiveShadow = true;
    bGroup.add(cube);

    bGroup.position.set(bDef.x, bDef.y, 0);
    group.add(bGroup);

    blocks.push({
      def: bDef,
      mesh: bGroup,
      x: bDef.x,
      y: bDef.y,
      w: 1.0,
      h: 1.0,
      used: false,
      broken: false,
      bumpOffset: 0,
      shakeTimer: 0,
      glowTimer: 0,
      powerTriggered: false,
      remainingCoins: bDef.reward === 'multiCoin' ? 5 : 1,
      faceMat: isReward ? faceMat : undefined,
    });
  }

  // --- 3. COLLECTIBLE DLICOMAPP LOGO COINS (Golden Metallic, Exact Upright Orientation) ---
  const coins: LiveCoin[] = [];
  const coinRimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf5b82e, metalness: 0.9, roughness: 0.16 })
  );
  const bonusRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x00d8c4,
      emissive: 0x008899,
      emissiveIntensity: 0.25,
      metalness: 0.88,
      roughness: 0.14,
    })
  );
  const coinFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: coinFaceTexture,
      roughness: 0.3,
      metalness: 0.14,
    })
  );

  const rimGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.065, 10, 24));
  const bodyGeo = trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 24));
  bodyGeo.rotateX(Math.PI / 2);
  const faceGeo = trackGeo(new THREE.CircleGeometry(0.39, 32));

  for (const cDef of level.coins) {
    const cGroup = new THREE.Group();
    const scale = cDef.bonus ? 1.45 : 1.0;
    const edgeMat = cDef.bonus ? bonusRimMat : coinRimMat;

    const rim = new THREE.Mesh(rimGeo, edgeMat);
    rim.castShadow = true;
    cGroup.add(rim);

    const body = new THREE.Mesh(bodyGeo, edgeMat);
    body.castShadow = true;
    cGroup.add(body);

    const frontFace = new THREE.Mesh(faceGeo, coinFaceMat);
    frontFace.position.z = 0.042;
    cGroup.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, coinFaceMat);
    backFace.position.z = -0.042;
    backFace.rotation.y = Math.PI;
    cGroup.add(backFace);

    cGroup.scale.setScalar(scale);
    cGroup.position.set(cDef.x, cDef.y, 0);
    group.add(cGroup);

    coins.push({
      def: cDef,
      mesh: cGroup,
      x: cDef.x,
      y: cDef.y,
      collected: false,
      collectAnim: 0,
      baseY: cDef.y,
    });
  }

  // --- 4. ENEMIES (Stylized 3D Critters Harmonized with Palette) ---
  const enemies: LiveEnemy[] = [];
  const matEnemyBody = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xc026d3, roughness: 0.4, metalness: 0.1, clearcoat: 0.35 })
  );
  const matEnemyShell = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.55, metalness: 0.2 })
  );
  const matFlyerBody = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x6d28d9, roughness: 0.35, metalness: 0.15, clearcoat: 0.4 })
  );
  const matFlyerWing = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide })
  );
  const matJumperBody = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x9333ea, roughness: 0.38, clearcoat: 0.35 })
  );
  const matEyeW = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const matEyeB = trackMat(new THREE.MeshBasicMaterial({ color: 0x0f172a }));

  function matGoldSimple(): THREE.MeshStandardMaterial {
    return trackMat(new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.25, metalness: 0.8 }));
  }

  const matChaserBody = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.35, clearcoat: 0.5 })
  );
  const matChaserFin = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xbe185d, emissiveIntensity: 0.45, roughness: 0.3 })
  );
  const matGuardArmor = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, roughness: 0.32, metalness: 0.55, clearcoat: 0.45 })
  );
  const matGuardShield = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.65 })
  );
  const matShooterBody = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x4c1d95, roughness: 0.26, metalness: 0.42, clearcoat: 0.55 })
  );

  for (const eDef of level.enemies) {
    const eGroup = new THREE.Group();
    const limbs: THREE.Object3D[] = [];
    let enemyW = 0.85;
    let enemyH = 0.9;
    let initVx = eDef.speed ?? 2.4;

    if (eDef.kind === 'flyer') {
      const bodyGeo = trackGeo(new THREE.SphereGeometry(0.36, 16, 14));
      const body = new THREE.Mesh(bodyGeo, matFlyerBody);
      body.position.y = 0.45;
      body.castShadow = true;
      eGroup.add(body);

      const wingGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.06, 0.28));
      const leftWing = new THREE.Mesh(wingGeo, matFlyerWing);
      leftWing.position.set(-0.45, 0.55, 0);
      eGroup.add(leftWing);
      const rightWing = new THREE.Mesh(wingGeo, matFlyerWing);
      rightWing.position.set(0.45, 0.55, 0);
      eGroup.add(rightWing);
      limbs.push(leftWing, rightWing);

      const eyeGeo = trackGeo(new THREE.SphereGeometry(0.085, 8, 8));
      const pupilGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
      for (const sx of [-0.14, 0.14]) {
        const ew = new THREE.Mesh(eyeGeo, matEyeW);
        ew.position.set(sx, 0.48, 0.31);
        const eb = new THREE.Mesh(pupilGeo, matEyeB);
        eb.position.set(0, 0, 0.06);
        ew.add(eb);
        eGroup.add(ew);
      }
    } else if (eDef.kind === 'jumper') {
      const springGeo = trackGeo(new THREE.TorusGeometry(0.22, 0.05, 8, 16));
      springGeo.rotateX(Math.PI / 2);
      const spring = new THREE.Mesh(springGeo, matStone);
      spring.position.y = 0.14;
      eGroup.add(spring);

      const bodyGeo = trackGeo(new THREE.SphereGeometry(0.4, 16, 14));
      bodyGeo.scale(1.0, 0.9, 1.0);
      const body = new THREE.Mesh(bodyGeo, matJumperBody);
      body.position.y = 0.52;
      body.castShadow = true;
      eGroup.add(body);

      const crestGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.28, 8));
      const crest = new THREE.Mesh(crestGeo, matMushroomSpot);
      crest.position.y = 0.94;
      eGroup.add(crest);

      const eyeGeo = trackGeo(new THREE.SphereGeometry(0.09, 8, 8));
      const pupilGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
      for (const sx of [-0.14, 0.14]) {
        const ew = new THREE.Mesh(eyeGeo, matEyeW);
        ew.position.set(sx, 0.56, 0.34);
        const eb = new THREE.Mesh(pupilGeo, matEyeB);
        eb.position.set(0, 0, 0.06);
        ew.add(eb);
        eGroup.add(ew);
      }
      limbs.push(spring);
    } else if (eDef.kind === 'chaser') {
      // Sleek horned dasher with glowing magenta-cyan visor & speed fins
      enemyW = 0.95;
      enemyH = 0.95;
      const bodyGeo = trackGeo(new THREE.SphereGeometry(0.4, 16, 12));
      bodyGeo.scale(1.05, 0.85, 1.15);
      const body = new THREE.Mesh(bodyGeo, matChaserBody);
      body.position.y = 0.48;
      body.castShadow = true;
      eGroup.add(body);

      const hornGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.34, 8));
      for (const sx of [-0.18, 0.18]) {
        const horn = new THREE.Mesh(hornGeo, matChaserFin);
        horn.position.set(sx, 0.84, 0.06);
        horn.rotation.z = sx < 0 ? 0.3 : -0.3;
        eGroup.add(horn);
      }
      const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.13, 0.12)), matChaserFin);
      visor.position.set(0, 0.52, 0.42);
      eGroup.add(visor);

      const footGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.18, 0.3));
      const leftFoot = new THREE.Mesh(footGeo, matEnemyShell);
      leftFoot.position.set(-0.2, 0.09, 0.04);
      const rightFoot = new THREE.Mesh(footGeo, matEnemyShell);
      rightFoot.position.set(0.2, 0.09, 0.04);
      eGroup.add(leftFoot, rightFoot);
      limbs.push(leftFoot, rightFoot);
    } else if (eDef.kind === 'guard') {
      // Heavy armored sentinel guarding platforms
      enemyW = 1.05;
      enemyH = 1.15;
      const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.46, 0.78, 12)), matGuardArmor);
      torso.position.y = 0.52;
      torso.castShadow = true;
      eGroup.add(torso);

      const helm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 14, 10)), matGuardArmor);
      helm.position.y = 0.96;
      eGroup.add(helm);

      const shield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.56, 0.14)), matGuardShield);
      shield.position.set(0, 0.5, 0.42);
      eGroup.add(shield);

      const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.1, 0.1)), matEyeW);
      visor.position.set(0, 0.96, 0.28);
      eGroup.add(visor);

      const footGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.2, 0.3));
      const lf = new THREE.Mesh(footGeo, matEnemyShell);
      lf.position.set(-0.22, 0.1, 0);
      const rf = new THREE.Mesh(footGeo, matEnemyShell);
      rf.position.set(0.22, 0.1, 0);
      eGroup.add(lf, rf);
      limbs.push(lf, rf);
    } else if (eDef.kind === 'shooter') {
      // Hovering arcane caster turret with ring halo and front barrel
      enemyW = 0.95;
      enemyH = 1.0;
      initVx = eDef.speed ?? 0;
      const core = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.42, 1)), matShooterBody);
      core.position.y = 0.55;
      core.castShadow = true;
      eGroup.add(core);

      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.55, 0.06, 8, 22)), matGuardShield);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.55;
      eGroup.add(ring);

      const cannon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.45, 10)), matChaserFin);
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(0, 0.55, 0.42);
      eGroup.add(cannon);

      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 10)), matEyeW);
      eye.position.set(0, 0.72, 0.34);
      eGroup.add(eye);
      limbs.push(ring, cannon);
    } else {
      const bodyGeo = trackGeo(new THREE.SphereGeometry(0.38, 16, 12));
      bodyGeo.scale(1.05, 0.82, 1.0);
      const body = new THREE.Mesh(bodyGeo, matEnemyBody);
      body.position.y = 0.45;
      body.castShadow = true;
      eGroup.add(body);

      const capGeo = trackGeo(new THREE.SphereGeometry(0.41, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52));
      const cap = new THREE.Mesh(capGeo, matEnemyShell);
      cap.position.y = 0.48;
      cap.castShadow = true;
      eGroup.add(cap);

      const footGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.18, 0.28));
      const leftFoot = new THREE.Mesh(footGeo, matEnemyShell);
      leftFoot.position.set(-0.18, 0.09, 0.05);
      const rightFoot = new THREE.Mesh(footGeo, matEnemyShell);
      rightFoot.position.set(0.18, 0.09, 0.05);
      eGroup.add(leftFoot, rightFoot);
      limbs.push(leftFoot, rightFoot);

      const eyeGeo = trackGeo(new THREE.SphereGeometry(0.085, 8, 8));
      const pupilGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
      for (const sx of [-0.14, 0.14]) {
        const ew = new THREE.Mesh(eyeGeo, matEyeW);
        ew.position.set(sx, 0.43, 0.33);
        const eb = new THREE.Mesh(pupilGeo, matEyeB);
        eb.position.set(0, 0, 0.06);
        ew.add(eb);
        eGroup.add(ew);
      }
    }

    eGroup.position.set(eDef.x, eDef.y, 0);
    group.add(eGroup);

    enemies.push({
      def: eDef,
      mesh: eGroup,
      x: eDef.x,
      y: eDef.y,
      w: enemyW,
      h: enemyH,
      vx: initVx,
      vy: 0,
      alive: true,
      squishTimer: 0,
      baseY: eDef.y,
      jumpTimer: Math.random() * 1.4,
      fireTimer: 0.8 + Math.random() * 1.2,
      chargeTimer: 0,
      limbs,
    });
  }

  // --- 4B. BOSS BUILDER (Levels 5 & 10) ---
  let boss: LiveBoss | undefined;
  if (level.boss) {
    const bDef = level.boss;
    const isOverlord = bDef.kind === 'finalOverlord';
    const bScale = bDef.scale ?? (isOverlord ? 1.32 : 1.12);
    const bGroup = new THREE.Group();

    const armorMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: isOverlord ? 0x3b0764 : 0x1e3a8a,
        roughness: 0.28,
        metalness: 0.58,
        clearcoat: 0.65,
      })
    );
    const coreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isOverlord ? 0xf472b6 : 0x22d3ee,
        emissive: isOverlord ? 0xc026d3 : 0x06b6d4,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    const bossDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 }));

    // Armored Torso
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.85, 0.65, 1.45, 12)), armorMat);
    torso.position.y = 1.05;
    torso.castShadow = true;
    bGroup.add(torso);

    // Chest Reactor
    const reactor = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.38, 0)), coreMat);
    reactor.position.set(0, 1.1, 0.72);
    bGroup.add(reactor);

    // Head + Glowing Weak-Spot Crown Crystal on top (clear Mario-style stomp target)
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.62, 16, 14)), bossDarkMat);
    head.position.y = 2.05;
    head.castShadow = true;
    bGroup.add(head);

    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.12, 8, 8));
    for (const sx of [-0.22, 0.22]) {
      const eye = new THREE.Mesh(eyeGeo, coreMat);
      eye.position.set(sx, 2.08, 0.52);
      bGroup.add(eye);
    }

    const crownMesh = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.42, 0)), coreMat);
    crownMesh.scale.set(1.1, 0.9, 1.1);
    crownMesh.position.y = 2.75;
    bGroup.add(crownMesh);

    // Horns / Shoulder Pauldrons
    const hornGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.75, 8));
    for (const sx of [-0.52, 0.52]) {
      const horn = new THREE.Mesh(hornGeo, armorMat);
      horn.position.set(sx, 2.45, 0);
      horn.rotation.z = sx < 0 ? 0.55 : -0.55;
      bGroup.add(horn);
    }

    // Floating Weapon Gauntlet Arms
    const armGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.95, 0.48));
    const leftArm = new THREE.Mesh(armGeo, armorMat);
    leftArm.position.set(-1.18, 1.25, 0.15);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(armGeo, armorMat);
    rightArm.position.set(1.18, 1.25, 0.15);
    rightArm.castShadow = true;
    bGroup.add(leftArm, rightArm);

    let haloMesh: THREE.Object3D | undefined;
    if (isOverlord) {
      const haloGroup = new THREE.Group();
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.55, 0.08, 10, 32)), coreMat);
      haloGroup.add(ring);
      haloGroup.position.set(0, 1.65, -0.55);
      bGroup.add(haloGroup);
      haloMesh = haloGroup;
    }

    bGroup.scale.setScalar(bScale);
    bGroup.position.set(bDef.x, bDef.y, 0);
    group.add(bGroup);

    // Energy Gates guarding entrance (locked during battle) & exit (unlocked on victory)
    const gateGeo = trackGeo(new THREE.BoxGeometry(0.35, 9.0, 4.0));
    const backGateMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
    );
    const exitGateMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xc026d3, transparent: true, opacity: 0.42 })
    );
    const arenaBackGate = new THREE.Mesh(gateGeo, backGateMat);
    arenaBackGate.position.set(bDef.arenaMinX - 0.5, bDef.y + 4.2, 0);
    arenaBackGate.visible = false;
    group.add(arenaBackGate);

    const arenaExitGate = new THREE.Mesh(gateGeo, exitGateMat);
    arenaExitGate.position.set(bDef.arenaMaxX + 0.5, bDef.y + 4.2, 0);
    arenaExitGate.visible = true;
    group.add(arenaExitGate);

    boss = {
      def: bDef,
      mesh: bGroup,
      arenaBackGate,
      arenaExitGate,
      crownMesh,
      leftArm,
      rightArm,
      haloMesh,
      armorMat,
      coreMat,
      x: bDef.x,
      y: bDef.y,
      baseY: bDef.y,
      w: 1.9 * bScale,
      h: 2.9 * bScale,
      vx: 0,
      vy: 0,
      hp: bDef.maxHp,
      maxHp: bDef.maxHp,
      active: false,
      defeated: false,
      aiState: 'idle',
      stateTimer: 0,
      hitTimer: 0,
      shootCooldown: 1.5,
      facingRight: false,
    };
  }

  // --- 5. HAZARDS (Polished Chrome Spikes, Sapphire-Violet Plasma Firebars & Flamejets) ---
  const hazards: LiveHazard[] = [];
  const matSpikeMetal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.88, roughness: 0.16 })
  );
  const matSpikeBase = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.3 })
  );
  const matFireCore = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.72,
      roughness: 0.25,
    })
  );

  for (const hDef of level.hazards) {
    const hGroup = new THREE.Group();
    if (hDef.kind === 'spikes') {
      const stripW = hDef.w ?? 2.0;
      const baseGeo = trackGeo(new THREE.BoxGeometry(stripW, 0.16, 1.2));
      const base = new THREE.Mesh(baseGeo, matSpikeBase);
      base.position.y = 0.08;
      hGroup.add(base);

      const count = Math.max(2, Math.round(stripW / 0.5));
      const coneGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.58, 8));
      for (let i = 0; i < count; i++) {
        const cone = new THREE.Mesh(coneGeo, matSpikeMetal);
        const t = count === 1 ? 0 : i / (count - 1) - 0.5;
        cone.position.set(t * (stripW - 0.45), 0.42, 0);
        cone.castShadow = true;
        hGroup.add(cone);
      }
      hGroup.position.set(hDef.x, hDef.y, 0);
      group.add(hGroup);
      hazards.push({ def: hDef, mesh: hGroup, x: hDef.x, y: hDef.y, w: stripW, h: 0.65, angle: 0, flameActive: true });
    } else if (hDef.kind === 'firebar') {
      const hubGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.7, 0.7));
      const hub = new THREE.Mesh(hubGeo, matSpikeBase);
      hGroup.add(hub);

      const arm = new THREE.Group();
      const radius = hDef.radius ?? 2.4;
      const orbCount = Math.max(3, Math.round(radius / 0.55));
      const orbGeo = trackGeo(new THREE.SphereGeometry(0.26, 10, 10));
      for (let i = 1; i <= orbCount; i++) {
        const orb = new THREE.Mesh(orbGeo, matFireCore);
        orb.position.x = (i / orbCount) * radius;
        arm.add(orb);
      }
      hGroup.add(arm);
      hGroup.position.set(hDef.x, hDef.y, 0);
      group.add(hGroup);
      hazards.push({ def: hDef, mesh: arm, x: hDef.x, y: hDef.y, w: radius, h: radius, angle: 0, flameActive: true });
    } else {
      const nozzleGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.4, 12));
      const nozzle = new THREE.Mesh(nozzleGeo, matSpikeBase);
      nozzle.position.y = 0.2;
      hGroup.add(nozzle);

      const flameGeo = trackGeo(new THREE.ConeGeometry(0.34, 2.2, 12));
      const flame = new THREE.Mesh(flameGeo, matFireCore);
      flame.position.y = 1.4;
      hGroup.add(flame);

      hGroup.position.set(hDef.x, hDef.y, 0);
      group.add(hGroup);
      hazards.push({
        def: hDef,
        mesh: hGroup,
        x: hDef.x,
        y: hDef.y,
        w: 0.7,
        h: 2.3,
        angle: 0,
        flameActive: true,
        flameMesh: flame,
      });
    }
  }

  // --- 6. CHECKPOINTS ---
  const checkpoints: LiveCheckpoint[] = [];
  const matPole = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.78, roughness: 0.2 }));

  for (const cpDef of level.checkpoints) {
    const cpGroup = new THREE.Group();
    const baseGeo = trackGeo(new THREE.CylinderGeometry(0.35, 0.45, 0.25, 14));
    const base = new THREE.Mesh(baseGeo, matStone);
    base.position.y = 0.125;
    cpGroup.add(base);

    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 10));
    const pole = new THREE.Mesh(poleGeo, matPole);
    pole.position.y = 1.4;
    pole.castShadow = true;
    cpGroup.add(pole);

    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x64748b, emissive: 0x1e293b, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    const orbGeo = trackGeo(new THREE.SphereGeometry(0.18, 12, 12));
    const orb = new THREE.Mesh(orbGeo, beaconMat);
    orb.position.y = 2.85;
    cpGroup.add(orb);

    const flagGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.55, 0.06));
    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({ map: coinFaceTexture, roughness: 0.32 })
    );
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(0.5, 0.85, 0);
    cpGroup.add(flag);

    cpGroup.position.set(cpDef.x, cpDef.y, 0);
    group.add(cpGroup);

    checkpoints.push({
      def: cpDef,
      mesh: cpGroup,
      flagMesh: flag,
      beaconMat,
      activated: false,
      raiseProgress: 0,
    });
  }

  // --- 7. FINISH FLAG & ROYAL VICTORY ARCH ---
  const finishGroup = new THREE.Group();
  const fBaseGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.7, 0.35, 16));
  const fBase = new THREE.Mesh(fBaseGeo, matGoldSimple());
  fBase.position.y = 0.175;
  finishGroup.add(fBase);

  const fPoleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 12));
  const fPole = new THREE.Mesh(fPoleGeo, matPole);
  fPole.position.y = 2.6;
  fPole.castShadow = true;
  finishGroup.add(fPole);

  const fTopGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
  const fTop = new THREE.Mesh(fTopGeo, coinRimMat);
  fTop.position.y = 5.3;
  finishGroup.add(fTop);

  const fFlagGeo = trackGeo(new THREE.BoxGeometry(1.75, 1.0, 0.08));
  const fFlagMat = trackMat(new THREE.MeshStandardMaterial({ map: coinFaceTexture, roughness: 0.28 }));
  const finishFlag = new THREE.Mesh(fFlagGeo, fFlagMat);
  finishFlag.position.set(0.92, 4.4, 0);
  finishGroup.add(finishFlag);

  const archMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f1f4a, roughness: 0.42, metalness: 0.35 }));
  const archTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0284c7, emissiveIntensity: 0.28, roughness: 0.25 })
  );
  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.55, 3.6, 0.55));
  const leftPillar = new THREE.Mesh(pillarGeo, archMat);
  leftPillar.position.set(2.4, 1.8, -1.2);
  const rightPillar = new THREE.Mesh(pillarGeo, archMat);
  rightPillar.position.set(5.2, 1.8, -1.2);
  const lintelGeo = trackGeo(new THREE.BoxGeometry(3.6, 0.65, 0.75));
  const lintel = new THREE.Mesh(lintelGeo, archTrimMat);
  lintel.position.set(3.8, 3.85, -1.2);
  finishGroup.add(leftPillar, rightPillar, lintel);

  finishGroup.position.set(level.finishX, level.finishY, 0);
  group.add(finishGroup);

  // --- 8. FANTASY TREES (Turquoise & Purple Leaves), CRYSTALS & DECOR ---
  const matTrunk = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b3561, roughness: 0.85, metalness: 0.06 }));
  const matLeafTurq = trackMat(
    new THREE.MeshStandardMaterial({ color: theme.treeTurq, roughness: 0.65, metalness: 0.05 })
  );
  const matLeafTurqLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.6, metalness: 0.05 })
  );
  const matLeafPurple = trackMat(
    new THREE.MeshStandardMaterial({ color: theme.treePurple, roughness: 0.65, metalness: 0.05 })
  );
  const matPineBase = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.68 }));
  const matPineTip = trackMat(new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.52 }));
  const matCrystal = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 0.9,
    })
  );

  // Waterfall procedural stripe texture
  let waterfallTex: THREE.CanvasTexture | undefined;
  const hasWaterfall = level.decor.some((d) => d.kind === 'waterfall');
  if (hasWaterfall) {
    const wfCanvas = document.createElement('canvas');
    wfCanvas.width = 128;
    wfCanvas.height = 256;
    const wfCtx = wfCanvas.getContext('2d')!;
    const wfGrad = wfCtx.createLinearGradient(0, 0, 128, 0);
    wfGrad.addColorStop(0, '#0284c7');
    wfGrad.addColorStop(0.3, '#38bdf8');
    wfGrad.addColorStop(0.5, '#e0f2fe');
    wfGrad.addColorStop(0.7, '#38bdf8');
    wfGrad.addColorStop(1, '#0284c7');
    wfCtx.fillStyle = wfGrad;
    wfCtx.fillRect(0, 0, 128, 256);
    wfCtx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 28; i++) {
      wfCtx.fillRect((i * 23) % 120, (i * 37) % 240, 4 + (i % 5), 24 + (i % 20));
    }
    waterfallTex = trackTex(new THREE.CanvasTexture(wfCanvas));
    waterfallTex.colorSpace = THREE.SRGBColorSpace;
    waterfallTex.wrapS = THREE.RepeatWrapping;
    waterfallTex.wrapT = THREE.RepeatWrapping;
    waterfallTex.repeat.set(1, 2);
  }

  for (const dec of level.decor) {
    const dGroup = new THREE.Group();
    const s = dec.scale ?? 1.0;

    if (dec.kind === 'tree') {
      const rootGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 0.35, 8));
      const root = new THREE.Mesh(rootGeo, matTrunk);
      root.position.y = 0.175;
      dGroup.add(root);

      const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 1.45, 8));
      const trunk = new THREE.Mesh(trunkGeo, matTrunk);
      trunk.position.y = 0.85;
      trunk.castShadow = true;
      dGroup.add(trunk);

      const cMain = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.76, 14, 12)), matLeafTurq);
      cMain.position.y = 1.98;
      cMain.castShadow = true;

      const cLeft = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 12, 10)), matLeafPurple);
      cLeft.position.set(-0.48, 1.62, 0.12);
      cLeft.castShadow = true;

      const cRight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.54, 12, 10)), matLeafTurqLight);
      cRight.position.set(0.46, 1.65, -0.1);
      cRight.castShadow = true;

      const cTop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 10, 8)), matLeafPurple);
      cTop.position.set(0.12, 2.45, 0.16);

      dGroup.add(cMain, cLeft, cRight, cTop);
    } else if (dec.kind === 'pine') {
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 1.1, 8)), matTrunk);
      trunk.position.y = 0.55;
      dGroup.add(trunk);
      for (let tier = 0; tier < 3; tier++) {
        const coneMat = tier === 2 ? matPineTip : tier === 1 ? matLeafPurple : matPineBase;
        const cone = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.85 - tier * 0.18, 1.1, 10)),
          coneMat
        );
        cone.position.y = 1.25 + tier * 0.65;
        cone.castShadow = true;
        dGroup.add(cone);
      }
    } else if (dec.kind === 'mushroom') {
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 10)), matCloud);
      stalk.position.y = 0.35;
      const cap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.52, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        matMushroomCap
      );
      cap.position.y = 0.65;
      const spot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 8, 8)), matMushroomSpot);
      spot.position.set(0.16, 1.05, 0.18);
      dGroup.add(stalk, cap, spot);
    } else if (dec.kind === 'flower') {
      const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6)), matLeafTurq);
      stem.position.y = 0.175;
      const petalMat = trackMat(
        new THREE.MeshStandardMaterial({ color: dec.color ?? '#38bdf8', roughness: 0.4 })
      );
      const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 8)), petalMat);
      head.scale.set(1.25, 0.5, 1.25);
      head.position.y = 0.38;
      dGroup.add(stem, head);
    } else if (dec.kind === 'crystal') {
      for (let i = 0; i < 3; i++) {
        const shard = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.35 - i * 0.06, 0)), matCrystal);
        shard.scale.set(0.6, 1.8, 0.6);
        shard.position.set((i - 1) * 0.25, 0.5 - i * 0.08, (i % 2) * 0.12);
        shard.rotation.z = (i - 1) * 0.28;
        dGroup.add(shard);
      }
    } else if (dec.kind === 'torch') {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8)), matStone);
      post.position.y = 0.6;
      const orb = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.22, 0)), matCrystal);
      orb.position.y = 1.32;
      dGroup.add(post, orb);
    } else if (dec.kind === 'pillar') {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 3.2, 12)), matWood);
      col.position.y = 1.6;
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.25, 0.95)), matBridgeRail);
      cap.position.y = 3.25;
      dGroup.add(col, cap);
    } else if (dec.kind === 'banner') {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8)), matPole);
      pole.position.y = 1.4;
      const cloth = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.8, 1.4, 0.04)),
        trackMat(new THREE.MeshStandardMaterial({ map: coinFaceTexture, roughness: 0.4 }))
      );
      cloth.position.set(0, 1.8, 0.04);
      dGroup.add(pole, cloth);
    } else if (dec.kind === 'bush') {
      const bLeft = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.3, 10, 8)), matLeafPurple);
      bLeft.position.set(-0.28, 0.26, 0);
      const bCenter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 10, 8)), matLeafTurq);
      bCenter.position.set(0, 0.3, 0);
      const bRight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.3, 10, 8)), matLeafTurqLight);
      bRight.position.set(0.28, 0.26, 0);
      dGroup.add(bLeft, bCenter, bRight);
    } else if (dec.kind === 'waterfall' && waterfallTex) {
      const cliff = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 9.0, 2.2)), matStone);
      cliff.position.set(0, 4.2, -0.8);
      const streamMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: waterfallTex,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.28,
          roughness: 0.15,
          transparent: true,
          opacity: 0.88,
        })
      );
      const stream = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.8, 8.6)), streamMat);
      stream.position.set(0, 4.2, 0.35);
      const foam = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.95, 12, 8)), matCloud);
      foam.scale.set(1.4, 0.45, 0.8);
      foam.position.set(0, 0.1, 0.4);
      dGroup.add(cliff, stream, foam);
    } else if (dec.kind === 'icepillar') {
      const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.85, 5.2, 6)), matIce);
      spire.position.y = 2.6;
      const subSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 3.0, 6)), matCrystal);
      subSpire.position.set(0.55, 1.5, 0.25);
      dGroup.add(spire, subSpire);
    } else if (dec.kind === 'volcano') {
      const cone = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 3.6, 8.5, 10)), matCastle);
      cone.position.y = 4.2;
      const crater = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 0.85, 0.4, 10)), matFireCore);
      crater.position.y = 8.4;
      dGroup.add(cone, crater);
    } else if (dec.kind === 'arch') {
      const pGeo = trackGeo(new THREE.BoxGeometry(0.65, 4.6, 0.75));
      const lp = new THREE.Mesh(pGeo, matCastle);
      lp.position.set(-1.5, 2.3, 0);
      const rp = new THREE.Mesh(pGeo, matCastle);
      rp.position.set(1.5, 2.3, 0);
      const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.75, 0.85)), matStone);
      topBar.position.set(0, 4.75, 0);
      dGroup.add(lp, rp, topBar);
    } else {
      const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.45, 0)), matStone);
      rock.scale.set(1.2, 0.75, 1.0);
      rock.position.y = 0.28;
      dGroup.add(rock);
    }

    dGroup.scale.setScalar(s);
    dGroup.position.set(dec.x, dec.y, dec.z ?? -1.35);
    group.add(dGroup);
  }

  // --- 9. BLUE & PURPLE MOUNTAINS (Multi-layered with Snow/Frost Caps) + BACKGROUND FLOATING ISLANDS ---
  const matHillNear = trackMat(new THREE.MeshStandardMaterial({ color: theme.hillNear, roughness: 0.85 }));
  const matHillMid = trackMat(new THREE.MeshStandardMaterial({ color: theme.hillMid, roughness: 0.88 }));
  const matHillFar = trackMat(new THREE.MeshStandardMaterial({ color: theme.hillFar, roughness: 0.92 }));
  const matPeakSnow = trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.72 }));

  const hillCount = Math.ceil((level.finishX + 50) / 11);
  for (let i = -2; i < hillCount; i++) {
    const hx = i * 11 + ((i * 5) % 4);
    const layer = i % 3;
    const hRadius = 6.5 + (i % 3) * 2.6 + layer * 1.4;
    const hHeight = 10 + (i % 4) * 3.8 + layer * 3.2;
    const mGroup = new THREE.Group();

    const hillGeo = trackGeo(new THREE.ConeGeometry(hRadius, hHeight, 10));
    const hillMat = layer === 0 ? matHillNear : layer === 1 ? matHillMid : matHillFar;
    const hill = new THREE.Mesh(hillGeo, hillMat);
    mGroup.add(hill);

    if (hHeight > 11.5 && level.biome !== 'volcano') {
      const capGeo = trackGeo(new THREE.ConeGeometry(hRadius * 0.34, hHeight * 0.34, 10));
      const cap = new THREE.Mesh(capGeo, matPeakSnow);
      cap.position.y = hHeight * 0.335;
      mGroup.add(cap);
    }

    mGroup.position.set(hx, level.pitY + hHeight * 0.32, -18 - layer * 9);
    group.add(mGroup);
  }

  // Background Floating Islands for depth (skip inside enclosed cave ceiling)
  const floatingIslands: FloatingBackdropIsland[] = [];
  if (level.biome !== 'cave' && level.biome !== 'volcano') {
    const islandCount = Math.ceil((level.finishX + 20) / 18);
    for (let i = 0; i < islandCount; i++) {
      const islGroup = new THREE.Group();
      const ix = 6 + i * 18 + (i % 2) * 3;
      const iy = 4.6 + (i % 3) * 1.9;
      const iz = -10.5 - (i % 3) * 4.2;
      const widthScale = 1.6 + (i % 3) * 0.55;

      const underGeo = trackGeo(new THREE.ConeGeometry(widthScale, 2.2, 8));
      underGeo.rotateX(Math.PI);
      const under = new THREE.Mesh(underGeo, i % 2 === 0 ? matHillMid : matHillNear);
      under.position.y = -1.1;
      islGroup.add(under);

      const topGeo = trackGeo(new THREE.CylinderGeometry(widthScale * 1.05, widthScale * 0.98, 0.42, 10));
      const top = new THREE.Mesh(topGeo, matGrassTop);
      top.position.y = 0.18;
      islGroup.add(top);

      if (i % 2 === 0) {
        const miniTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.65, 6)), matTrunk);
        miniTrunk.position.set(-0.25, 0.68, 0);
        const miniLeafA = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 8)), matLeafTurq);
        miniLeafA.position.set(-0.25, 1.15, 0);
        const miniLeafB = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 8, 8)), matLeafPurple);
        miniLeafB.position.set(0.04, 1.02, 0.06);
        islGroup.add(miniTrunk, miniLeafA, miniLeafB);
      } else {
        const miniCrystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), matCrystal);
        miniCrystal.scale.set(0.65, 1.6, 0.65);
        miniCrystal.position.set(0.2, 0.72, 0);
        islGroup.add(miniCrystal);
      }

      islGroup.position.set(ix, iy, iz);
      group.add(islGroup);
      floatingIslands.push({ group: islGroup, baseY: iy, phase: i * 1.3 });
    }
  }

  // Soft White Clouds
  const clouds: THREE.Group[] = [];
  if (level.biome !== 'cave' && level.biome !== 'volcano') {
    const cloudCount = Math.ceil((level.finishX + 35) / 11);
    for (let i = 0; i < cloudCount; i++) {
      const cGroup = new THREE.Group();
      for (let p = -1; p <= 1; p++) {
        const puff = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(p === 0 ? 1.25 : 0.88, 12, 10)),
          p === 0 ? matCloud : matCloudUnder
        );
        puff.scale.set(1.35, 0.72, 0.9);
        puff.position.set(p * 0.98, p === 0 ? 0.22 : 0, 0);
        cGroup.add(puff);
      }
      cGroup.position.set(i * 11 - 5, 9.2 + (i % 3) * 2.1, -9 - (i % 4) * 3.5);
      group.add(cGroup);
      clouds.push(cGroup);
    }
  }

  // --- 10. REALISTIC REFLECTIVE BRIGHT BLUE WATER / ARCANE LAVA / MIST ---
  const waterMeshes: THREE.Mesh[] = [];
  let waterNormalTex: THREE.CanvasTexture | undefined;

  if (level.waterZones && level.waterZones.length > 0) {
    waterNormalTex = trackTex(createWaterNormalTexture());

    for (const wz of level.waterZones) {
      if (wz.kind === 'mist') {
        const mistMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x312e81,
            emissiveIntensity: 0.22,
            roughness: 0.75,
            transparent: true,
            opacity: 0.52,
          })
        );
        const mGeo = trackGeo(new THREE.BoxGeometry(wz.w, wz.h, 12));
        const mMesh = new THREE.Mesh(mGeo, mistMat);
        mMesh.position.set(wz.x, wz.y, 0);
        group.add(mMesh);
        waterMeshes.push(mMesh);
      } else if (wz.kind === 'lava') {
        // Vivid glowing molten magenta-purple-violet magma harmonized with brand palette
        const lavaMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xdb2777,
            emissive: 0x9333ea,
            emissiveIntensity: 0.95,
            roughness: 0.22,
            metalness: 0.12,
            normalMap: waterNormalTex,
            normalScale: new THREE.Vector2(0.5, 0.5),
          })
        );
        const wGeo = trackGeo(new THREE.BoxGeometry(wz.w, wz.h, 12));
        const wMesh = new THREE.Mesh(wGeo, lavaMat);
        wMesh.position.set(wz.x, wz.y, 0);
        group.add(wMesh);
        waterMeshes.push(wMesh);

        const crestMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xf472b6,
            transparent: true,
            opacity: 0.62,
          })
        );
        const sGeo = trackGeo(new THREE.PlaneGeometry(wz.w, 12));
        sGeo.rotateX(-Math.PI / 2);
        const sMesh = new THREE.Mesh(sGeo, crestMat);
        sMesh.position.set(wz.x, wz.y + wz.h * 0.5 + 0.03, 0);
        group.add(sMesh);
      } else {
        const waterMat = trackMat(
          new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            emissive: 0x0369a1,
            emissiveIntensity: 0.16,
            roughness: 0.07,
            metalness: 0.16,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            reflectivity: 1.0,
            envMapIntensity: 1.9,
            normalMap: waterNormalTex,
            normalScale: new THREE.Vector2(0.42, 0.42),
            transparent: true,
            opacity: 0.85,
          })
        );
        const wGeo = trackGeo(new THREE.BoxGeometry(wz.w, wz.h, 12));
        const wMesh = new THREE.Mesh(wGeo, waterMat);
        wMesh.position.set(wz.x, wz.y, 0);
        wMesh.receiveShadow = true;
        group.add(wMesh);
        waterMeshes.push(wMesh);

        const surfaceMat = trackMat(
          new THREE.MeshPhysicalMaterial({
            color: 0x7dd3fc,
            roughness: 0.04,
            metalness: 0.2,
            clearcoat: 1.0,
            envMapIntensity: 2.0,
            normalMap: waterNormalTex,
            normalScale: new THREE.Vector2(0.55, 0.55),
            transparent: true,
            opacity: 0.36,
          })
        );
        const sGeo = trackGeo(new THREE.PlaneGeometry(wz.w, 12));
        sGeo.rotateX(-Math.PI / 2);
        const sMesh = new THREE.Mesh(sGeo, surfaceMat);
        sMesh.position.set(wz.x, wz.y + wz.h * 0.5 + 0.02, 0);
        group.add(sMesh);
      }
    }
  }

  const dispose = (): void => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    platforms,
    blocks,
    coins,
    enemies,
    boss,
    hazards,
    checkpoints,
    finishGroup,
    finishFlag,
    clouds,
    floatingIslands,
    waterMeshes,
    waterNormalTex,
    waterfallTex,
    dispose,
  };
}
