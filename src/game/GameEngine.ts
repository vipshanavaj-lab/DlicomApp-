import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { audioManager } from './AudioManager';
import { getLevelById } from './levels';
import { createMascotRig, MascotAnimState, MascotRig } from './MascotModel';
import { GameScreen, HudSnapshot, LevelCompleteStats, LevelDef } from './types';
import { BuiltWorld, buildLevelWorld, DLICOM_LOGO_URL, LiveBoss } from './WorldBuilder';

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface PowerSymbolOrb {
  mesh: THREE.Group;
  x: number;
  y: number;
  startX: number;
  startY: number;
  age: number;
  emergeDuration: number;
  trailTimer: number;
  ringMesh: THREE.Mesh;
}

interface EnergyShockwave {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxLife: number;
}

interface LiveProjectile {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxLife: number;
  groundWave: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLevelComplete: (stats: LevelCompleteStats) => void;
  onGameOver: (score: number, coins: number) => void;
}

const GRAVITY = -34.0;
const MOVE_ACCEL = 52.0;
const AIR_ACCEL = 38.0;
const MAX_SPEED = 9.2;
const JUMP_VEL = 14.3;
const DOUBLE_JUMP_VEL = 12.8;
const PLAYER_HALF_W = 0.36;
const PLAYER_H = 1.55;

const _vec3 = new THREE.Vector3();

function createSkyTexture(topHex: string, midHex: string | undefined, bottomHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.55, midHex ?? topHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly cloud wisps high in the sky for atmospheric depth
  for (let i = 0; i < 14; i++) {
    const cx = ((i * 97) % 480) + 16;
    const cy = 90 + ((i * 53) % 210);
    const rx = 55 + (i % 4) * 28;
    const ry = 16 + (i % 3) * 8;
    const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    rg.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
    rg.addColorStop(0.55, 'rgba(224, 242, 254, 0.09)');
    rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.35, 'rgba(103, 232, 249, 0.55)');
  grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.16)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private graphicsQuality: 'high' | 'mobile' = 'high';

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;

  private mascot: MascotRig;
  private contactShadow: THREE.Mesh;
  private sharedLogoTex: THREE.Texture | undefined;

  private currentLevel: LevelDef;
  private builtWorld: BuiltWorld | null = null;
  private skyTex: THREE.CanvasTexture | null = null;

  private particles: Particle[] = [];
  private particleGeo: THREE.BufferGeometry;
  private particleMats: Record<string, THREE.MeshBasicMaterial>;
  private ambientMotes: THREE.Points;
  private ambientMoteGeo: THREE.BufferGeometry;
  private ambientMoteMat: THREE.PointsMaterial;
  private ambientMoteTex: THREE.CanvasTexture;
  private ambientMoteBaseX: Float32Array;
  private ambientMoteSpeeds: Float32Array;

  // Loop state
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private screenMode: GameScreen = 'menu';

  // Player state
  private px = 1;
  private py = 0.5;
  private vx = 0;
  private vy = 0;
  private grounded = false;
  private groundedOnIce = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private doubleJumpAvailable = true;
  private justDoubleJumped = false;
  private facingRight = true;
  private invulnTimer = 0;
  private animState: MascotAnimState = 'idle';
  private landTimer = 0;
  private celebrating = false;
  private celebrateTimer = 0;

  // Projectiles
  private projectiles: LiveProjectile[] = [];
  private projGeo = new THREE.SphereGeometry(0.24, 12, 10);
  private projMatEnemy = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
  private projMatBoss = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Power-Up state
  private powerUpTimer = 0;
  private powerUpTriggerId = 0;
  private powerUpTrailTimer = 0;
  private powerOrbs: PowerSymbolOrb[] = [];
  private shockwaves: EnergyShockwave[] = [];
  private powerLogoGeo: THREE.BufferGeometry;
  private powerLogoMat: THREE.MeshBasicMaterial;
  private powerRingGeo: THREE.BufferGeometry;
  private powerRingMat: THREE.MeshBasicMaterial;
  private powerHaloMat: THREE.SpriteMaterial;
  private shockwaveGeo: THREE.BufferGeometry;
  private powerAuraLight: THREE.PointLight;

  // Score / Progression
  private score = 0;
  private levelCoins = 0;
  private totalLevelCoins = 0;
  private lives = 5;
  private levelTime = 0;
  private checkpointX = 1;
  private checkpointY = 0.5;
  private checkpointReached = false;
  private lastHudEmit = 0;

  // Input state
  private inputLeft = false;
  private inputRight = false;
  private touchLeft = false;
  private touchRight = false;
  private jumpHeld = false;

  // Camera
  private camX = 3;
  private camY = 3.2;

  constructor(container: HTMLElement, callbacks: EngineCallbacks, initialQuality: 'high' | 'mobile') {
    this.container = container;
    this.callbacks = callbacks;
    this.graphicsQuality = initialQuality;

    // Software WebGL probe
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.applyQualitySettings();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 180);
    this.camera.position.set(3, 3.6, 15.5);

    // Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3-point + Hemisphere Lighting
    this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.88);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    this.keyLight.position.set(12, 22, 14);
    this.keyLight.castShadow = !this.isSoftwareGl && this.graphicsQuality === 'high';
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 65;
    const d = 18;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x67e8f9, 0.52);
    this.rimLight.position.set(-10, 12, -14);
    this.scene.add(this.rimLight);

    // Mascot & Contact shadow
    this.mascot = createMascotRig();
    this.scene.add(this.mascot.root);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.15, 1.15);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.scene.add(this.contactShadow);

    // Preload official DlicomApp logo texture for coins & flags
    const texLoader = new THREE.TextureLoader();
    this.sharedLogoTex = texLoader.load(DLICOM_LOGO_URL, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    });
    this.sharedLogoTex.colorSpace = THREE.SRGBColorSpace;

    // Shared particle pool resources
    this.particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    this.particleMats = {
      gold: new THREE.MeshBasicMaterial({ color: 0xf5b82e }),
      cyan: new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
      blue: new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
      white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      brick: new THREE.MeshBasicMaterial({ color: 0x6366f1 }),
      red: new THREE.MeshBasicMaterial({ color: 0xc026d3 }),
    };

    // Subtle ambient cyan & blue glowing motes
    const moteCount = 90;
    const motePositions = new Float32Array(moteCount * 3);
    const moteColors = new Float32Array(moteCount * 3);
    this.ambientMoteBaseX = new Float32Array(moteCount);
    this.ambientMoteSpeeds = new Float32Array(moteCount);
    const cCyan = new THREE.Color(0x67e8f9);
    const cBlue = new THREE.Color(0x60a5fa);
    const cWhite = new THREE.Color(0xe0f2fe);
    for (let i = 0; i < moteCount; i++) {
      const mx = (i / moteCount) * 124 - 4;
      const my = -2 + ((i * 37) % 130) / 10;
      const mz = -1.2 - (i % 5) * 1.4;
      motePositions[i * 3] = mx;
      motePositions[i * 3 + 1] = my;
      motePositions[i * 3 + 2] = mz;
      this.ambientMoteBaseX[i] = mx;
      this.ambientMoteSpeeds[i] = 0.25 + (i % 6) * 0.08;
      const col = i % 3 === 0 ? cCyan : i % 3 === 1 ? cBlue : cWhite;
      moteColors[i * 3] = col.r;
      moteColors[i * 3 + 1] = col.g;
      moteColors[i * 3 + 2] = col.b;
    }
    this.ambientMoteGeo = new THREE.BufferGeometry();
    this.ambientMoteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    this.ambientMoteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
    this.ambientMoteTex = createGlowMoteTexture();
    this.ambientMoteMat = new THREE.PointsMaterial({
      size: 0.42,
      map: this.ambientMoteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ambientMotes = new THREE.Points(this.ambientMoteGeo, this.ambientMoteMat);
    this.ambientMotes.frustumCulled = false;
    this.scene.add(this.ambientMotes);

    // DlicomApp Power-Up shared 3D resources (official upright logo symbol + rings + aura light)
    this.powerLogoGeo = new THREE.CircleGeometry(0.44, 32);
    this.powerLogoMat = new THREE.MeshBasicMaterial({
      map: this.sharedLogoTex,
      side: THREE.FrontSide,
    });
    this.powerRingGeo = new THREE.TorusGeometry(0.52, 0.055, 10, 28);
    this.powerRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.95,
    });
    this.powerHaloMat = new THREE.SpriteMaterial({
      map: this.ambientMoteTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shockwaveGeo = new THREE.RingGeometry(0.48, 0.78, 36);
    this.powerAuraLight = new THREE.PointLight(0x38bdf8, 0, 8.5, 1.6);
    this.scene.add(this.powerAuraLight);

    // Load initial level 1 for vibrant menu backdrop
    this.currentLevel = getLevelById(1);
    this.loadLevel(1, true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.lastTime = performance.now();
    this.tick();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  public setQuality(quality: 'high' | 'mobile'): void {
    this.graphicsQuality = quality;
    this.applyQualitySettings();
  }

  private applyQualitySettings(): void {
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
    } else {
      const cap = this.graphicsQuality === 'mobile' ? 1.5 : 2;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap));
      this.renderer.shadowMap.enabled = this.graphicsQuality === 'high';
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (this.keyLight) {
        this.keyLight.castShadow = this.graphicsQuality === 'high';
      }
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public clearInputs(): void {
    this.inputLeft = false;
    this.inputRight = false;
    this.touchLeft = false;
    this.touchRight = false;
    this.jumpHeld = false;
    this.jumpBufferTimer = 0;
    this.vx = 0;
  }

  public setScreenMode(mode: GameScreen): void {
    this.screenMode = mode;
    if (mode !== 'playing') {
      this.clearInputs();
    }
    if (mode === 'playing') {
      audioManager.startMusic(this.currentLevel.musicStyle);
    } else if (mode === 'menu') {
      if (this.currentLevel.id !== 1 || !this.mascot.root.visible) {
        this.loadLevel(1, true);
      }
      audioManager.startMusic('menu');
    }
  }

  public setKeyboardInput(dir: 'left' | 'right', pressed: boolean): void {
    if (this.screenMode !== 'playing' && pressed) return;
    if (dir === 'left') this.inputLeft = pressed;
    else this.inputRight = pressed;
  }

  public setTouchInput(dir: 'left' | 'right', pressed: boolean): void {
    if (this.screenMode !== 'playing' && pressed) return;
    if (dir === 'left') this.touchLeft = pressed;
    else this.touchRight = pressed;
  }

  public triggerJumpPress(): void {
    if (this.screenMode !== 'playing') return;
    this.jumpBufferTimer = 0.14;
    this.jumpHeld = true;
  }

  public triggerJumpRelease(): void {
    this.jumpHeld = false;
    // Variable jump height: cut upward velocity gently when released early
    if (this.vy > 5.5) {
      this.vy *= 0.58;
    }
  }

  public startLevel(levelId: number, resetScore = true): void {
    this.clearInputs();
    this.loadLevel(levelId, resetScore);
    this.screenMode = 'playing';
    audioManager.startMusic(this.currentLevel.musicStyle);
  }

  private loadLevel(levelId: number, resetScore: boolean): void {
    this.clearInputs();
    if (this.builtWorld) {
      this.scene.remove(this.builtWorld.group);
      this.builtWorld.dispose();
      this.builtWorld = null;
    }
    if (this.skyTex) {
      this.skyTex.dispose();
      this.skyTex = null;
    }
    this.clearParticles();
    this.clearPowerEffects();
    this.clearProjectiles();
    this.powerUpTimer = 0;
    this.powerUpTrailTimer = 0;
    this.powerAuraLight.intensity = 0;

    this.currentLevel = getLevelById(levelId);
    this.skyTex = createSkyTexture(
      this.currentLevel.skyTop,
      this.currentLevel.skyMid,
      this.currentLevel.skyBottom
    );
    this.scene.background = this.skyTex;
    this.scene.fog = new THREE.FogExp2(this.currentLevel.fogColor, this.currentLevel.fogDensity);

    this.hemiLight.color.set(this.currentLevel.ambientSky);
    this.hemiLight.groundColor.set(this.currentLevel.ambientGround);
    this.keyLight.color.set(this.currentLevel.sunColor);

    this.builtWorld = buildLevelWorld(
      this.currentLevel,
      this.renderer.capabilities.getMaxAnisotropy(),
      this.sharedLogoTex
    );
    this.scene.add(this.builtWorld.group);

    this.px = this.currentLevel.spawn.x;
    this.py = this.currentLevel.spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.groundedOnIce = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.doubleJumpAvailable = true;
    this.justDoubleJumped = false;
    this.facingRight = true;
    this.invulnTimer = 0;
    this.celebrating = false;
    this.celebrateTimer = 0;
    this.animState = 'idle';

    this.checkpointX = this.currentLevel.spawn.x;
    this.checkpointY = this.currentLevel.spawn.y;
    this.checkpointReached = false;

    if (resetScore) {
      this.score = 0;
      this.lives = 5;
    }
    this.levelCoins = 0;
    this.levelTime = 0;

    // Count total coins including coin blocks
    let blockCoins = 0;
    for (const b of this.currentLevel.blocks) {
      if (b.kind === 'reward') {
        blockCoins += b.reward === 'multiCoin' ? 5 : b.reward === 'life' ? 0 : 1;
      }
    }
    this.totalLevelCoins = this.currentLevel.coins.length + blockCoins;

    this.camX = this.px + 2.5;
    this.camY = this.py + 2.6;
    this.mascot.root.position.set(this.px, this.py, 0);
    this.mascot.root.visible = true;

    this.emitHud(true);
  }

  private emitHud(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudEmit < 90) return;
    this.lastHudEmit = now;
    const boss = this.builtWorld?.boss;
    const bossInfo =
      boss && boss.active && !boss.defeated
        ? {
            name: boss.def.name,
            hp: boss.hp,
            maxHp: boss.maxHp,
            defeated: boss.defeated,
          }
        : null;

    this.callbacks.onHudUpdate({
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      score: this.score,
      coins: this.levelCoins,
      totalLevelCoins: this.totalLevelCoins,
      lives: this.lives,
      checkpointReached: this.checkpointReached,
      elapsedSeconds: Math.floor(this.levelTime),
      powerUpTimeLeft: this.powerUpTimer,
      powerUpTriggerId: this.powerUpTriggerId,
      levelCompleted: this.celebrating,
      boss: bossInfo,
    });
  }

  private spawnParticles(x: number, y: number, colorKey: keyof GameEngine['particleMats'], count = 10, speed = 5.5): void {
    const mat = this.particleMats[colorKey] ?? this.particleMats.gold;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.5 + Math.random() * 0.7);
      mesh.position.set(x, y, (Math.random() - 0.5) * 0.6);
      mesh.scale.setScalar(0.65 + Math.random() * 0.7);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd + 2.2,
        vz: (Math.random() - 0.5) * 3.0,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        gravity: -16,
      });
    }
  }

  private clearParticles(): void {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
    }
    this.particles = [];
  }

  private clearProjectiles(): void {
    for (const pr of this.projectiles) {
      this.scene.remove(pr.mesh);
    }
    this.projectiles = [];
  }

  private spawnProjectile(
    x: number,
    y: number,
    vx: number,
    vy: number,
    fromBoss: boolean,
    groundWave = false
  ): void {
    const mesh = new THREE.Mesh(this.projGeo, fromBoss ? this.projMatBoss : this.projMatEnemy);
    const scale = groundWave ? 1.35 : fromBoss ? 1.25 : 0.9;
    mesh.scale.set(scale, groundWave ? 0.8 : scale, scale);
    mesh.position.set(x, y, 0);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      x,
      y,
      vx,
      vy,
      radius: groundWave ? 0.44 : fromBoss ? 0.38 : 0.3,
      age: 0,
      maxLife: groundWave ? 3.2 : 4.2,
      groundWave,
    });
  }

  private clearPowerEffects(): void {
    for (const orb of this.powerOrbs) {
      this.scene.remove(orb.mesh);
    }
    this.powerOrbs = [];
    for (const sw of this.shockwaves) {
      this.scene.remove(sw.mesh);
      sw.mat.dispose();
    }
    this.shockwaves = [];
  }

  private spawnPowerSymbol(x: number, y: number): void {
    const group = new THREE.Group();

    const haloSprite = new THREE.Sprite(this.powerHaloMat);
    haloSprite.scale.set(2.1, 2.1, 1);
    haloSprite.position.z = -0.05;
    group.add(haloSprite);

    const ringMesh = new THREE.Mesh(this.powerRingGeo, this.powerRingMat);
    group.add(ringMesh);

    const frontLogo = new THREE.Mesh(this.powerLogoGeo, this.powerLogoMat);
    frontLogo.position.z = 0.04;
    group.add(frontLogo);

    const backLogo = new THREE.Mesh(this.powerLogoGeo, this.powerLogoMat);
    backLogo.position.z = -0.04;
    backLogo.rotation.y = Math.PI;
    group.add(backLogo);

    group.position.set(x, y, 0.15);
    group.scale.setScalar(0.2);
    this.scene.add(group);

    this.powerOrbs.push({
      mesh: group,
      x,
      y,
      startX: x,
      startY: y,
      age: 0,
      emergeDuration: 0.38,
      trailTimer: 0,
      ringMesh,
    });
  }

  private spawnShockwave(x: number, y: number, colorHex: number): void {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(this.shockwaveGeo, mat);
    mesh.position.set(x, y, 0.25);
    mesh.scale.setScalar(0.5);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, mat, age: 0, maxLife: 0.52 });
  }

  private collectPowerSymbol(orb: PowerSymbolOrb): void {
    this.scene.remove(orb.mesh);

    const cx = this.px;
    const cy = this.py + 0.85;

    // Powerful blue & cyan energy explosion around mascot
    this.spawnParticles(cx, cy, 'cyan', 26, 9.2);
    this.spawnParticles(cx, cy, 'blue', 20, 8.2);
    this.spawnParticles(cx, cy, 'white', 12, 7.0);
    this.spawnShockwave(cx, cy, 0x22d3ee);
    this.spawnShockwave(cx, cy, 0x3b82f6);

    this.powerUpTimer = 8.0;
    this.powerUpTriggerId += 1;
    this.score += 300;

    audioManager.playPowerUpCollect();
    audioManager.playPowerUpVoice();
    audioManager.startMusic('powerup');
    this.emitHud(true);
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 8;
      p.mesh.rotation.y += dt * 6;
      const s = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, s));
    }

    // Drift subtle ambient cyan & blue glowing motes
    const posAttr = this.ambientMoteGeo?.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (posAttr && this.ambientMoteBaseX && this.ambientMoteSpeeds) {
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < this.ambientMoteSpeeds.length; i++) {
        const spd = this.ambientMoteSpeeds[i];
        arr[i * 3] = this.ambientMoteBaseX[i] + Math.sin(this.elapsed * 0.9 + i) * 0.55;
        arr[i * 3 + 1] += spd * dt;
        if (arr[i * 3 + 1] > 12.5) {
          arr[i * 3 + 1] = -3.0;
        }
      }
      posAttr.needsUpdate = true;
    }
  }

  private hurtPlayer(fallPit = false): void {
    if (!fallPit && (this.invulnTimer > 0 || this.powerUpTimer > 0 || this.celebrating)) return;
    audioManager.playHurt();
    this.lives -= 1;
    this.spawnParticles(this.px, this.py + 0.8, 'red', 12, 6);

    if (this.lives <= 0) {
      this.lives = 0;
      this.emitHud(true);
      this.screenMode = 'gameOver';
      audioManager.stopMusic();
      audioManager.playGameOver();
      this.callbacks.onGameOver(this.score, this.levelCoins);
      return;
    }

    if (fallPit) {
      this.px = this.checkpointX;
      this.py = this.checkpointY + 0.6;
      this.vx = 0;
      this.vy = 0;
      this.invulnTimer = 2.0;
      const boss = this.builtWorld?.boss;
      if (boss && !boss.defeated && this.checkpointX < boss.def.arenaMinX) {
        boss.active = false;
        boss.arenaBackGate.visible = false;
        boss.aiState = 'idle';
        boss.hp = boss.maxHp;
        boss.x = boss.def.x;
        boss.y = boss.def.y;
        boss.mesh.position.set(boss.x, boss.y, 0);
        this.clearProjectiles();
      }
    } else {
      this.vy = 9.5;
      this.vx = this.facingRight ? -4.5 : 4.5;
      this.invulnTimer = 1.7;
    }
    this.emitHud(true);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.045);
    this.elapsed += dt;

    if (this.screenMode === 'playing') {
      this.updateGameplay(dt);
    } else if (this.screenMode === 'menu') {
      this.updateMenuShowcase(dt);
    }

    this.updateParticles(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private updateMenuShowcase(dt: number): void {
    const world = this.builtWorld;
    if (!world) return;

    // Spin coins & drift clouds gently
    for (const c of world.coins) {
      c.mesh.rotation.y += dt * 2.4;
      c.mesh.position.y = c.baseY + Math.sin(this.elapsed * 2.5 + c.x) * 0.12;
    }
    for (const cl of world.clouds) {
      cl.position.x += dt * 0.35;
      if (cl.position.x > this.currentLevel.finishX + 20) cl.position.x = -12;
    }
    for (const isl of world.floatingIslands) {
      isl.group.position.y = isl.baseY + Math.sin(this.elapsed * 0.9 + isl.phase) * 0.25;
    }
    if (world.waterNormalTex) {
      world.waterNormalTex.offset.x += dt * 0.08;
      world.waterNormalTex.offset.y += dt * 0.04;
    }
    if (world.waterfallTex) {
      world.waterfallTex.offset.y -= dt * 1.1;
    }
    world.finishFlag.rotation.y = Math.sin(this.elapsed * 3) * 0.15;

    this.mascot.root.position.set(2.2, 0, 0);
    this.mascot.updateAnimation(dt, this.elapsed, 'idle', 0, true, false);
    this.contactShadow.position.set(2.2, 0.02, 0);

    // Cinematic gentle camera pan around mascot in the starter world
    const targetCamX = 4.2 + Math.sin(this.elapsed * 0.35) * 1.4;
    const targetCamY = 2.8 + Math.cos(this.elapsed * 0.28) * 0.35;
    this.camX = THREE.MathUtils.damp(this.camX, targetCamX, 4, dt);
    this.camY = THREE.MathUtils.damp(this.camY, targetCamY, 4, dt);
    this.camera.position.set(this.camX, this.camY, 11.8);
    this.camera.lookAt(this.camX - 0.8, this.camY - 0.7, 0);
  }

  private updateGameplay(dt: number): void {
    const world = this.builtWorld;
    if (!world) return;

    // Animate ambient scenery (clouds, floating islands, water ripples, waterfalls, coins, finish flag)
    for (const cl of world.clouds) {
      cl.position.x += dt * 0.4;
      if (cl.position.x > this.currentLevel.finishX + 25) cl.position.x = -15;
    }
    for (const isl of world.floatingIslands) {
      isl.group.position.y = isl.baseY + Math.sin(this.elapsed * 0.9 + isl.phase) * 0.25;
    }
    if (world.waterNormalTex) {
      world.waterNormalTex.offset.x += dt * 0.09;
      world.waterNormalTex.offset.y += dt * 0.045;
    }
    if (world.waterfallTex) {
      world.waterfallTex.offset.y -= dt * 1.15;
    }
    for (const c of world.coins) {
      if (!c.collected) {
        c.mesh.rotation.y += dt * 3.0;
        c.mesh.position.y = c.baseY + Math.sin(this.elapsed * 3.2 + c.x * 0.8) * 0.13;
      } else if (c.collectAnim > 0) {
        c.collectAnim += dt * 4.5;
        c.mesh.position.y += dt * 5.2;
        c.mesh.rotation.y += dt * 14;
        const s = Math.max(0.01, 1 - c.collectAnim * 0.7);
        c.mesh.scale.setScalar(s);
        if (c.collectAnim >= 1.3) {
          c.collectAnim = 0;
          c.mesh.visible = false;
        }
      }
    }
    world.finishFlag.rotation.y = Math.sin(this.elapsed * 3.5) * 0.18;

    // Smooth, short level-complete transition with mascot standing naturally on platform
    if (this.celebrating) {
      this.celebrateTimer += dt;
      this.py = THREE.MathUtils.damp(this.py, this.currentLevel.finishY, 18, dt);
      this.mascot.root.position.set(this.px, this.py, 0);
      this.mascot.updateAnimation(
        dt,
        this.elapsed,
        'celebrate',
        0,
        this.facingRight,
        false,
        this.powerUpTimer
      );

      this.contactShadow.visible = true;
      this.contactShadow.position.set(this.px, this.currentLevel.finishY + 0.025, 0);
      this.contactShadow.scale.setScalar(1);

      this.camera.position.set(
        THREE.MathUtils.damp(this.camera.position.x, this.px + 2.0, 5, dt),
        THREE.MathUtils.damp(this.camera.position.y, this.currentLevel.finishY + 2.6, 5, dt),
        THREE.MathUtils.damp(this.camera.position.z, 12.0, 5, dt)
      );
      this.camera.lookAt(this.px + 0.5, this.currentLevel.finishY + 1.2, 0);

      if (this.celebrateTimer >= 0.95) {
        this.celebrating = false;
        this.screenMode = 'levelComplete';
        const coinRatio = this.totalLevelCoins > 0 ? this.levelCoins / this.totalLevelCoins : 1;
        const stars = coinRatio >= 0.78 ? 3 : coinRatio >= 0.4 ? 2 : 1;
        const timeBonus = Math.max(0, Math.round((150 - this.levelTime) * 10));
        const finalScore = this.score + timeBonus + this.lives * 200;
        this.score = finalScore;
        this.emitHud(true);
        this.callbacks.onLevelComplete({
          levelId: this.currentLevel.id,
          levelName: this.currentLevel.name,
          score: finalScore,
          coinsCollected: this.levelCoins,
          totalCoins: this.totalLevelCoins,
          stars,
          isNewBest: false,
          timeSeconds: Math.round(this.levelTime),
        });
      }
      return;
    }

    this.levelTime += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.landTimer > 0) this.landTimer = Math.max(0, this.landTimer - dt);

    // 8-second DlicomApp Power-Up countdown, glowing aura light & trailing energy sparks
    if (this.powerUpTimer > 0) {
      const prevTimer = this.powerUpTimer;
      this.powerUpTimer = Math.max(0, this.powerUpTimer - dt);
      this.powerAuraLight.position.set(this.px, this.py + 1.0, 1.3);
      this.powerAuraLight.intensity = 2.8 + Math.sin(this.elapsed * 10) * 0.75;
      this.powerUpTrailTimer += dt;
      if (this.powerUpTrailTimer >= 0.065) {
        this.powerUpTrailTimer = 0;
        this.spawnParticles(
          this.px + (Math.random() - 0.5) * 0.5,
          this.py + 0.4 + Math.random() * 0.9,
          Math.random() > 0.45 ? 'cyan' : 'blue',
          2,
          2.2
        );
      }
      if (prevTimer > 0 && this.powerUpTimer <= 0) {
        this.powerAuraLight.intensity = 0;
        audioManager.startMusic(this.currentLevel.musicStyle);
        this.emitHud(true);
      }
    } else {
      this.powerAuraLight.intensity = 0;
    }

    // 1. Update Moving, Rotating, Disappearing & Falling Platforms
    for (const p of world.platforms) {
      if (p.def.kind === 'moving') {
        const prevX = p.x;
        const prevY = p.y;
        const speed = p.def.speed ?? 1.5;
        const phase = p.def.phase ?? 0;
        const wave = Math.sin(this.elapsed * speed + phase);
        p.x = p.baseX + (p.def.moveX ?? 0) * wave;
        p.y = p.baseY + (p.def.moveY ?? 0) * wave;
        p.vx = (p.x - prevX) / Math.max(dt, 0.0001);
        p.vy = (p.y - prevY) / Math.max(dt, 0.0001);
        p.mesh.position.set(p.x, p.y, 0);
      } else if (p.def.kind === 'rotating') {
        const prevX = p.x;
        const prevY = p.y;
        const radius = p.def.orbitRadius ?? 2.6;
        const speed = p.def.orbitSpeed ?? 1.45;
        const theta = this.elapsed * speed + (p.def.phase ?? 0);
        p.x = p.baseX + Math.cos(theta) * radius;
        p.y = p.baseY + Math.sin(theta) * radius;
        p.vx = (p.x - prevX) / Math.max(dt, 0.0001);
        p.vy = (p.y - prevY) / Math.max(dt, 0.0001);
        p.mesh.position.set(p.x, p.y, 0);
      } else if (p.def.kind === 'disappearing') {
        const cycleDur = p.def.cycleDuration ?? 3.8;
        const activeDur = p.def.activeDuration ?? 2.4;
        const t = (this.elapsed + (p.def.phase ?? 0)) % cycleDur;
        if (t < activeDur) {
          p.fallingState = 'idle';
          p.mesh.visible = true;
          const timeLeft = activeDur - t;
          const isWarn = timeLeft < 0.85;
          if (isWarn && !p.phaseWarning && Math.abs(this.px - p.x) < 9) {
            audioManager.playPlatformWarning();
          }
          p.phaseWarning = isWarn;
          const pulse = isWarn ? 0.35 + Math.abs(Math.sin(this.elapsed * 22)) * 0.55 : 0.94;
          if (p.phaseMats) {
            for (const m of p.phaseMats) {
              m.opacity = pulse;
              m.emissive.setHex(isWarn ? 0xec4899 : 0x0ea5e9);
              m.emissiveIntensity = isWarn ? 0.7 : 0.32;
            }
          }
          p.mesh.position.set(p.x, p.y, 0);
        } else {
          p.fallingState = 'respawning';
          p.phaseWarning = false;
          // Show subtle faint ghost outline just before reappearing
          const timeUntilBack = cycleDur - t;
          if (timeUntilBack < 0.35 && p.phaseMats) {
            p.mesh.visible = true;
            for (const m of p.phaseMats) {
              m.opacity = 0.22;
            }
          } else {
            p.mesh.visible = false;
          }
        }
      } else if (p.def.kind === 'falling') {
        if (p.fallingState === 'shaking') {
          p.stateTimer += dt;
          p.mesh.position.x = p.x + Math.sin(this.elapsed * 55) * 0.08;
          if (p.stateTimer >= 0.52) {
            p.fallingState = 'falling';
            p.stateTimer = 0;
            p.vy = -2;
          }
        } else if (p.fallingState === 'falling') {
          p.stateTimer += dt;
          p.vy -= 26 * dt;
          p.y += p.vy * dt;
          p.mesh.position.set(p.x, p.y, 0);
          if (p.stateTimer >= 1.6) {
            p.fallingState = 'respawning';
            p.stateTimer = 0;
            p.mesh.visible = false;
          }
        } else if (p.fallingState === 'respawning') {
          p.stateTimer += dt;
          if (p.stateTimer >= 2.2) {
            p.fallingState = 'idle';
            p.x = p.baseX;
            p.y = p.baseY;
            p.vy = 0;
            p.mesh.position.set(p.x, p.y, 0);
            p.mesh.visible = true;
          }
        }
      }
    }

    // 2. Update Block bump, shake & glow animations + Power-Up Orbs + Shockwaves
    for (const b of world.blocks) {
      let posY = b.y;
      let posX = b.x;
      if (b.bumpOffset > 0) {
        b.bumpOffset = Math.max(0, b.bumpOffset - dt * 2.2);
        posY += Math.sin((b.bumpOffset / 0.25) * Math.PI) * 0.28;
      }
      if (b.shakeTimer > 0) {
        b.shakeTimer = Math.max(0, b.shakeTimer - dt);
        const decay = b.shakeTimer / 0.75;
        posX += Math.sin(this.elapsed * 78) * 0.085 * decay;
        posY += Math.cos(this.elapsed * 64) * 0.055 * decay;
        const pulseScale = 1 + Math.sin(decay * Math.PI * 5) * 0.09 * decay;
        b.mesh.scale.setScalar(pulseScale);
      } else {
        b.mesh.scale.setScalar(1);
      }
      if (b.glowTimer > 0) {
        b.glowTimer = Math.max(0, b.glowTimer - dt);
        if (b.faceMat) {
          const glowStrength = (b.glowTimer / 0.85) * 1.75;
          b.faceMat.emissive.setHex(0x22d3ee);
          b.faceMat.emissiveIntensity = glowStrength;
        }
        if (b.glowTimer <= 0 && b.used && b.faceMat) {
          b.faceMat.color.setHex(0x334155);
          b.faceMat.emissive.setHex(0x000000);
          b.faceMat.emissiveIntensity = 0;
        }
      }
      b.mesh.position.set(posX, posY, 0);
    }

    for (let i = this.powerOrbs.length - 1; i >= 0; i--) {
      const orb = this.powerOrbs[i];
      orb.age += dt;
      if (orb.age < orb.emergeDuration) {
        const t = orb.age / orb.emergeDuration;
        const ease = 1 - Math.pow(1 - t, 3);
        orb.x = orb.startX;
        orb.y = orb.startY + ease * 1.45;
        const popScale = t < 0.7 ? 0.25 + (t / 0.7) * 0.92 : 1.17 - ((t - 0.7) / 0.3) * 0.17;
        orb.mesh.scale.setScalar(popScale);
      } else {
        const targetX = this.px;
        const targetY = this.py + 0.85;
        const dx = targetX - orb.x;
        const dy = targetY - orb.y;
        const dist = Math.hypot(dx, dy);
        const speed = 9.0 + (orb.age - orb.emergeDuration) * 24.0;
        if (dist <= 0.72 || orb.age >= 1.25) {
          this.powerOrbs.splice(i, 1);
          this.collectPowerSymbol(orb);
          continue;
        }
        orb.x += (dx / dist) * speed * dt;
        orb.y += (dy / dist) * speed * dt;
        orb.mesh.scale.setScalar(1.0 + Math.sin(orb.age * 16) * 0.08);
      }
      // Keep official DlicomApp logo upright and front-facing while gently shimmering
      orb.mesh.position.set(orb.x, orb.y, 0.22);
      orb.mesh.rotation.set(0, Math.sin(orb.age * 5) * 0.22, Math.sin(orb.age * 10) * 0.08);
      orb.ringMesh.rotation.z += dt * 5.2;

      orb.trailTimer += dt;
      if (orb.trailTimer >= 0.045) {
        orb.trailTimer = 0;
        this.spawnParticles(orb.x, orb.y, Math.random() > 0.4 ? 'cyan' : 'blue', 2, 2.4);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.maxLife) {
        this.scene.remove(sw.mesh);
        sw.mat.dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = sw.age / sw.maxLife;
      const scale = 0.55 + t * 4.4;
      sw.mesh.position.set(this.px, this.py + 0.85, 0.25);
      sw.mesh.scale.setScalar(scale);
      sw.mat.opacity = (1 - t) * 0.85;
    }

    // 3. Player Horizontal Input (strictly stationary when no button is pressed; slippery glide only on ice)
    const moveDir = (this.inputRight || this.touchRight ? 1 : 0) - (this.inputLeft || this.touchLeft ? 1 : 0);
    if (moveDir !== 0) {
      this.facingRight = moveDir > 0;
      const reversing = this.vx !== 0 && Math.sign(this.vx) !== moveDir;
      const accel = this.grounded
        ? this.groundedOnIce
          ? reversing
            ? MOVE_ACCEL * 1.15
            : MOVE_ACCEL * 0.65
          : MOVE_ACCEL
        : AIR_ACCEL;
      this.vx += moveDir * accel * dt;
      this.vx = THREE.MathUtils.clamp(this.vx, -MAX_SPEED, MAX_SPEED);
    } else if (this.grounded && this.groundedOnIce && Math.abs(this.vx) > 0.08) {
      this.vx = THREE.MathUtils.damp(this.vx, 0, 5.2, dt);
    } else {
      this.vx = 0;
    }

    // 4. Jump / Coyote Time / Double Jump
    if (this.grounded) {
      this.coyoteTimer = 0.11;
      this.doubleJumpAvailable = true;
      this.justDoubleJumped = false;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      if (this.coyoteTimer > 0) {
        this.vy = JUMP_VEL;
        this.grounded = false;
        this.groundedOnIce = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        audioManager.playJump();
        this.spawnParticles(this.px, this.py + 0.05, 'white', 5, 2.5);
      } else if (this.doubleJumpAvailable) {
        this.vy = DOUBLE_JUMP_VEL;
        this.doubleJumpAvailable = false;
        this.justDoubleJumped = true;
        this.jumpBufferTimer = 0;
        audioManager.playDoubleJump();
        this.spawnParticles(this.px, this.py + 0.1, 'cyan', 6, 3.8);
        this.spawnParticles(this.px, this.py + 0.1, 'blue', 4, 3.2);
      }
    }

    // 5. Gravity & Collision Substeps
    this.vy = Math.max(-28, this.vy + GRAVITY * dt);

    const wasGrounded = this.grounded;
    this.grounded = false;
    this.groundedOnIce = false;

    // Horizontal move + resolve
    this.px += this.vx * dt;
    this.px = Math.max(-3, this.px);

    // Clamp player inside active boss arena
    const activeBoss = world.boss;
    if (activeBoss && activeBoss.active && !activeBoss.defeated) {
      this.px = THREE.MathUtils.clamp(
        this.px,
        activeBoss.def.arenaMinX + PLAYER_HALF_W,
        activeBoss.def.arenaMaxX - PLAYER_HALF_W
      );
    }

    for (const p of world.platforms) {
      if (p.fallingState === 'falling' || p.fallingState === 'respawning') continue;
      if (p.def.kind === 'bridge' || p.def.kind === 'cloud') continue;
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pBottom = p.y - p.h / 2;
      const pTop = p.y + p.h / 2;
      if (this.py + PLAYER_H - 0.1 > pBottom && this.py + 0.12 < pTop) {
        if (this.px + PLAYER_HALF_W > pLeft && this.px - PLAYER_HALF_W < pRight) {
          if (this.vx > 0 && this.px < p.x) {
            this.px = pLeft - PLAYER_HALF_W;
            this.vx = 0;
          } else if (this.vx < 0 && this.px > p.x) {
            this.px = pRight + PLAYER_HALF_W;
            this.vx = 0;
          }
        }
      }
    }

    for (const b of world.blocks) {
      if (b.broken) continue;
      const bLeft = b.x - b.w / 2;
      const bRight = b.x + b.w / 2;
      const bBottom = b.y - b.h / 2;
      const bTop = b.y + b.h / 2;
      if (this.py + PLAYER_H - 0.12 > bBottom && this.py + 0.12 < bTop) {
        if (this.px + PLAYER_HALF_W > bLeft && this.px - PLAYER_HALF_W < bRight) {
          if (this.vx > 0) this.px = bLeft - PLAYER_HALF_W;
          else if (this.vx < 0) this.px = bRight + PLAYER_HALF_W;
          this.vx = 0;
        }
      }
    }

    // Vertical move + resolve
    const prevPy = this.py;
    this.py += this.vy * dt;

    for (const p of world.platforms) {
      if (p.fallingState === 'falling' || p.fallingState === 'respawning') continue;
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pBottom = p.y - p.h / 2;
      const pTop = p.y + p.h / 2;

      if (this.px + PLAYER_HALF_W > pLeft + 0.04 && this.px - PLAYER_HALF_W < pRight - 0.04) {
        const upSnap = p.vy > 0 ? p.vy * dt + 0.1 : 0;
        if (this.vy <= Math.max(0, p.vy) + 0.15 && prevPy >= pTop - 0.45 && this.py <= pTop + upSnap) {
          this.py = pTop;
          if (p.def.kind === 'mushroomBounce') {
            this.vy = 19.6;
            this.grounded = false;
            this.doubleJumpAvailable = true;
            audioManager.playDoubleJump();
            this.spawnParticles(this.px, pTop, 'gold', 8, 4.5);
          } else {
            this.vy = 0;
            this.grounded = true;
            this.groundedOnIce = p.def.kind === 'ice' || Boolean(p.def.slippery);
            if (!wasGrounded) {
              this.landTimer = 0.14;
              this.spawnParticles(this.px, pTop, this.groundedOnIce ? 'cyan' : 'white', 4, 2.0);
            }
            if (p.def.kind === 'moving' || p.def.kind === 'rotating') {
              this.px += p.vx * dt;
              this.py += p.vy * dt;
            } else if (p.def.kind === 'falling' && p.fallingState === 'idle') {
              p.fallingState = 'shaking';
              p.stateTimer = 0;
            }
          }
        } else if (
          p.def.kind !== 'bridge' &&
          p.def.kind !== 'cloud' &&
          this.vy > 0 &&
          prevPy + PLAYER_H <= pBottom + 0.35 &&
          this.py + PLAYER_H >= pBottom
        ) {
          this.py = pBottom - PLAYER_H;
          this.vy = -1.5;
        }
      }
    }

    // Blocks vertical collision + head-bump rewards
    for (const b of world.blocks) {
      if (b.broken) continue;
      const bLeft = b.x - b.w / 2;
      const bRight = b.x + b.w / 2;
      const bBottom = b.y - b.h / 2;
      const bTop = b.y + b.h / 2;

      if (this.px + PLAYER_HALF_W > bLeft + 0.05 && this.px - PLAYER_HALF_W < bRight - 0.05) {
        if (this.vy <= 0 && prevPy >= bTop - 0.3 && this.py <= bTop) {
          this.py = bTop;
          this.vy = 0;
          this.grounded = true;
          if (!wasGrounded) {
            this.landTimer = 0.14;
            this.spawnParticles(this.px, bTop, 'white', 4, 2.0);
          }
        } else if (this.vy > 0 && prevPy + PLAYER_H <= bBottom + 0.35 && this.py + PLAYER_H >= bBottom) {
          this.py = bBottom - PLAYER_H;
          this.vy = -2.0;
          this.hitBlock(b);
        }
      }
    }

    // 6. Coins collection
    for (const c of world.coins) {
      if (c.collected) continue;
      const dx = this.px - c.x;
      const dy = this.py + PLAYER_H * 0.5 - c.y;
      const radius = c.def.bonus ? 1.15 : 0.92;
      if (dx * dx + dy * dy < radius * radius) {
        c.collected = true;
        c.collectAnim = 0.01;
        const coinValue = c.def.bonus ? 5 : 1;
        this.levelCoins += coinValue;
        this.score += c.def.bonus ? 500 : 100;
        audioManager.playCoin(Boolean(c.def.bonus));
        this.spawnParticles(c.x, c.y, c.def.bonus ? 'cyan' : 'gold', c.def.bonus ? 14 : 7, 5.2);
        this.spawnParticles(c.x, c.y, 'blue', c.def.bonus ? 8 : 3, 4.4);
      }
    }

    // 7. Enemies update (patrol, flyer, jumper, chaser, guard, shooter) & stomp/hurt detection
    for (const e of world.enemies) {
      if (!e.alive) {
        if (e.squishTimer > 0) {
          e.squishTimer -= dt;
          e.mesh.scale.y = Math.max(0.15, e.squishTimer * 2.5);
          if (e.squishTimer <= 0) e.mesh.visible = false;
        }
        continue;
      }

      const minX = e.def.minX ?? e.def.x - 3;
      const maxX = e.def.maxX ?? e.def.x + 3;
      const distXToPlayer = this.px - e.x;
      const absDistX = Math.abs(distXToPlayer);
      const distYToPlayer = Math.abs(this.py - e.y);

      if (e.def.kind === 'chaser') {
        const aggroRange = e.def.aggroRange ?? 8.5;
        const baseSpeed = Math.abs(e.def.speed ?? 2.6);
        if (absDistX < aggroRange && distYToPlayer < 2.8) {
          const dir = distXToPlayer >= 0 ? 1 : -1;
          e.vx = dir * baseSpeed * 1.85;
        } else if (Math.abs(e.vx) > baseSpeed) {
          e.vx = Math.sign(e.vx || 1) * baseSpeed;
        }
        e.x += e.vx * dt;
        if (e.x <= minX) {
          e.x = minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= maxX) {
          e.x = maxX;
          e.vx = -Math.abs(e.vx);
        }
        if (e.limbs.length >= 2) {
          const wCycle = Math.sin(this.elapsed * 16) * 0.28;
          e.limbs[0].position.z = wCycle;
          e.limbs[1].position.z = -wCycle;
        }
      } else if (e.def.kind === 'guard') {
        const baseSpeed = Math.abs(e.def.speed ?? 1.9);
        if (absDistX < 4.5 && distYToPlayer < 2.5) {
          const dir = distXToPlayer >= 0 ? 1 : -1;
          e.vx = dir * baseSpeed * 1.35;
        }
        e.x += e.vx * dt;
        if (e.x <= minX) {
          e.x = minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= maxX) {
          e.x = maxX;
          e.vx = -Math.abs(e.vx);
        }
        if (e.limbs.length >= 2) {
          const wCycle = Math.sin(this.elapsed * 9) * 0.22;
          e.limbs[0].position.z = wCycle;
          e.limbs[1].position.z = -wCycle;
        }
      } else if (e.def.kind === 'shooter') {
        // Hovering caster that aims toward player and shoots plasma bolts
        e.y = e.baseY + Math.sin(this.elapsed * 2.8 + e.def.x) * 0.25;
        if (e.limbs.length >= 1) {
          e.limbs[0].rotation.z += dt * 2.5;
        }
        if (absDistX < 14 && distYToPlayer < 6.5) {
          e.fireTimer -= dt;
          const interval = e.def.fireInterval ?? 2.6;
          if (e.fireTimer <= 0.35 && e.fireTimer > 0) {
            e.mesh.scale.setScalar(1.0 + Math.sin(this.elapsed * 26) * 0.08);
          } else {
            e.mesh.scale.setScalar(1);
          }
          if (e.fireTimer <= 0) {
            e.fireTimer = interval;
            const pSpeed = e.def.projectileSpeed ?? 7.2;
            const dx = this.px - e.x;
            const dy = this.py + 0.65 - (e.y + 0.55);
            const len = Math.max(0.1, Math.hypot(dx, dy));
            this.spawnProjectile(e.x + Math.sign(dx || 1) * 0.55, e.y + 0.55, (dx / len) * pSpeed, (dy / len) * pSpeed * 0.55, false);
            audioManager.playShoot();
          }
        }
        e.mesh.rotation.y = distXToPlayer >= 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
      } else {
        e.x += e.vx * dt;
        if (e.x <= minX) {
          e.x = minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x >= maxX) {
          e.x = maxX;
          e.vx = -Math.abs(e.vx);
        }

        if (e.def.kind === 'flyer') {
          const amp = e.def.amplitude ?? 0.9;
          e.y = e.baseY + Math.sin(this.elapsed * 3.0 + e.def.x) * amp;
          if (e.limbs.length >= 2) {
            const flap = Math.sin(this.elapsed * 16) * 0.55;
            e.limbs[0].rotation.z = flap;
            e.limbs[1].rotation.z = -flap;
          }
        } else if (e.def.kind === 'jumper') {
          e.jumpTimer += dt;
          if (e.y <= e.baseY + 0.01 && e.jumpTimer >= 1.3) {
            e.vy = 9.2;
            e.jumpTimer = 0;
          }
          e.vy += GRAVITY * 0.75 * dt;
          e.y += e.vy * dt;
          if (e.y < e.baseY) {
            e.y = e.baseY;
            e.vy = 0;
          }
        } else if (e.limbs.length >= 2) {
          const wCycle = Math.sin(this.elapsed * 11) * 0.25;
          e.limbs[0].position.z = wCycle;
          e.limbs[1].position.z = -wCycle;
        }
      }

      e.mesh.position.set(e.x, e.y, 0);
      if (e.def.kind !== 'shooter') {
        e.mesh.rotation.y = e.vx >= 0 ? Math.PI * 0.35 : -Math.PI * 0.35;
      }

      // Player vs Enemy AABB check
      const overlapX = Math.abs(this.px - e.x) < PLAYER_HALF_W + e.w * 0.45;
      const overlapY = this.py < e.y + e.h && this.py + PLAYER_H > e.y;
      if (overlapX && overlapY) {
        if (this.powerUpTimer > 0) {
          e.alive = false;
          e.squishTimer = 0.32;
          this.score += 250;
          audioManager.playStomp();
          this.spawnParticles(e.x, e.y + 0.5, 'cyan', 12, 6.5);
          this.spawnParticles(e.x, e.y + 0.5, 'blue', 8, 5.5);
        } else if (this.vy < -0.5 && this.py >= e.y + e.h * 0.38) {
          e.alive = false;
          e.squishTimer = 0.32;
          this.vy = 11.4;
          this.doubleJumpAvailable = true;
          this.score += 200;
          audioManager.playStomp();
          this.spawnParticles(e.x, e.y + 0.5, 'gold', 10, 5.5);
        } else {
          this.hurtPlayer(false);
        }
      }
    }

    // 7B. Projectiles Update & Player Collision
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.age += dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.mesh.position.set(pr.x, pr.y, 0);
      pr.mesh.rotation.z += dt * 8;

      if (pr.age >= pr.maxLife) {
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Hit solid walls/platforms (groundWaves stay along floor)
      if (!pr.groundWave) {
        let hitWall = false;
        for (const p of world.platforms) {
          if (p.fallingState === 'falling' || p.fallingState === 'respawning') continue;
          if (p.def.kind === 'bridge' || p.def.kind === 'cloud') continue;
          if (
            pr.x > p.x - p.w / 2 &&
            pr.x < p.x + p.w / 2 &&
            pr.y > p.y - p.h / 2 &&
            pr.y < p.y + p.h / 2
          ) {
            hitWall = true;
            break;
          }
        }
        if (hitWall) {
          this.spawnParticles(pr.x, pr.y, 'cyan', 5, 3.2);
          this.scene.remove(pr.mesh);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      const dx = this.px - pr.x;
      const dy = this.py + PLAYER_H * 0.45 - pr.y;
      if (dx * dx + dy * dy < Math.pow(PLAYER_HALF_W + pr.radius, 2)) {
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
        if (this.powerUpTimer > 0) {
          this.spawnParticles(pr.x, pr.y, 'cyan', 8, 4.5);
        } else {
          this.hurtPlayer(false);
        }
      }
    }

    // 7C. Boss Battle Update (Levels 5 & 10)
    if (world.boss && !world.boss.defeated) {
      this.updateBoss(world.boss, dt);
    }

    // 8. Hazards update & collision
    for (const h of world.hazards) {
      if (h.def.kind === 'spikes') {
        const halfW = (h.w ?? 2) * 0.45;
        if (
          Math.abs(this.px - h.x) < halfW + PLAYER_HALF_W * 0.7 &&
          this.py < h.y + h.h &&
          this.py + 0.4 > h.y
        ) {
          this.hurtPlayer(false);
        }
      } else if (h.def.kind === 'firebar') {
        const spd = h.def.speed ?? 2.0;
        h.angle += spd * dt;
        h.mesh.rotation.z = h.angle;
        const radius = h.def.radius ?? 2.2;
        const pCenterY = this.py + PLAYER_H * 0.45;
        for (let t = 0.3; t <= 1.0; t += 0.23) {
          const ox = h.x + Math.cos(h.angle) * radius * t;
          const oy = h.y + Math.sin(h.angle) * radius * t;
          const dx = this.px - ox;
          const dy = pCenterY - oy;
          if (dx * dx + dy * dy < 0.42) {
            this.hurtPlayer(false);
            break;
          }
        }
      } else if (h.def.kind === 'flamejet' && h.flameMesh) {
        const cycle = (this.elapsed * (h.def.speed ?? 1.2)) % 3.0;
        h.flameActive = cycle < 1.5;
        h.flameMesh.visible = h.flameActive;
        if (h.flameActive) {
          h.flameMesh.scale.y = 0.85 + Math.sin(this.elapsed * 22) * 0.15;
          if (
            Math.abs(this.px - h.x) < 0.55 &&
            this.py < h.y + 2.3 &&
            this.py + PLAYER_H > h.y + 0.2
          ) {
            this.hurtPlayer(false);
          }
        }
      }
    }

    // 9. Checkpoints
    for (const cp of world.checkpoints) {
      if (!cp.activated) {
        if (Math.abs(this.px - cp.def.x) < 1.3 && Math.abs(this.py - cp.def.y) < 2.5) {
          cp.activated = true;
          this.checkpointX = cp.def.x;
          this.checkpointY = cp.def.y;
          this.checkpointReached = true;
          this.score += 250;
          cp.beaconMat.color.setHex(0x00d8c4);
          cp.beaconMat.emissive.setHex(0x00d8c4);
          cp.beaconMat.emissiveIntensity = 0.9;
          audioManager.playCheckpoint();
          this.spawnParticles(cp.def.x, cp.def.y + 2.2, 'cyan', 14, 6.0);
        }
      } else if (cp.raiseProgress < 1) {
        cp.raiseProgress = Math.min(1, cp.raiseProgress + dt * 2.5);
        cp.flagMesh.position.y = 0.85 + cp.raiseProgress * 1.45;
      }
    }

    // 10. Pit & Lava Pool Contact Check
    if (this.currentLevel.waterZones) {
      for (const wz of this.currentLevel.waterZones) {
        if (wz.kind === 'lava') {
          if (
            this.px > wz.x - wz.w * 0.5 + 0.18 &&
            this.px < wz.x + wz.w * 0.5 - 0.18 &&
            this.py < wz.y + wz.h * 0.5 - 0.1
          ) {
            this.spawnParticles(this.px, wz.y + wz.h * 0.5, 'red', 14, 6.5);
            this.hurtPlayer(true);
            return;
          }
        }
      }
    }

    if (this.py < this.currentLevel.pitY) {
      this.hurtPlayer(true);
      return;
    }

    // 11. Finish Flag Check (locked until boss defeated if level has a boss)
    const bossCleared = !world.boss || world.boss.defeated;
    if (
      bossCleared &&
      Math.abs(this.px - this.currentLevel.finishX) < 1.35 &&
      this.py >= this.currentLevel.finishY - 1.0
    ) {
      this.celebrating = true;
      this.celebrateTimer = 0;
      this.vx = 0;
      this.vy = 0;
      this.clearInputs();
      if (this.py < this.currentLevel.finishY) {
        this.py = this.currentLevel.finishY;
      }
      this.mascot.root.position.set(this.px, this.py, 0);
      audioManager.stopMusic();
      audioManager.playLevelComplete();
      this.spawnParticles(this.currentLevel.finishX, this.currentLevel.finishY + 2.2, 'gold', 14, 6.0);
      this.spawnParticles(this.currentLevel.finishX, this.currentLevel.finishY + 2.2, 'cyan', 12, 5.5);
      this.emitHud(true);
      return;
    }

    // 12. Determine Mascot Animation State
    if (!this.grounded) {
      if (this.justDoubleJumped && this.vy > 0) this.animState = 'doubleJump';
      else if (this.vy > 0.5) this.animState = 'jump';
      else this.animState = 'fall';
    } else if (this.landTimer > 0) {
      this.animState = 'land';
    } else if (Math.abs(this.vx) > 0.45) {
      this.animState = 'run';
    } else {
      this.animState = 'idle';
    }

    // 13. Update Mascot & Contact Shadow & Lighting Target
    this.mascot.root.position.set(this.px, this.py, 0);
    this.mascot.updateAnimation(
      dt,
      this.elapsed,
      this.animState,
      Math.min(1, Math.abs(this.vx) / MAX_SPEED),
      this.facingRight,
      this.invulnTimer > 0,
      this.powerUpTimer
    );

    // Project contact shadow to highest surface directly underneath player
    let shadowY = -999;
    for (const p of world.platforms) {
      if (p.fallingState === 'falling' || p.fallingState === 'respawning') continue;
      const top = p.y + p.h / 2;
      if (top <= this.py + 0.08 && this.px >= p.x - p.w / 2 && this.px <= p.x + p.w / 2) {
        if (top > shadowY) shadowY = top;
      }
    }
    if (shadowY > -100) {
      const dist = Math.max(0, this.py - shadowY);
      const scale = Math.max(0.35, 1 - dist * 0.14);
      this.contactShadow.visible = dist < 5.5;
      this.contactShadow.position.set(this.px, shadowY + 0.025, 0);
      this.contactShadow.scale.setScalar(scale);
    } else {
      this.contactShadow.visible = false;
    }

    // Keep key directional light centered near player for crisp shadows
    this.keyLight.position.set(this.px + 12, this.py + 22, 14);
    this.keyLight.target.position.set(this.px, this.py, 0);

    // 14. Smooth Camera Follow (look-ahead in facing direction)
    const lookAhead = this.facingRight ? 2.4 : -1.4;
    const targetCamX = Math.max(2, this.px + lookAhead);
    const targetCamY = Math.max(this.currentLevel.pitY + 4.5, this.py + 2.3);
    this.camX = THREE.MathUtils.damp(this.camX, targetCamX, 6.2, dt);
    this.camY = THREE.MathUtils.damp(this.camY, targetCamY, 4.8, dt);

    // Adjust camera Z subtly on narrow portrait mobile screens so player sees plenty of ahead terrain
    const aspect = this.camera.aspect;
    const desiredZ = aspect < 1 ? 19.5 : 15.2;
    this.camera.position.set(this.camX, this.camY, THREE.MathUtils.damp(this.camera.position.z, desiredZ, 5, dt));
    _vec3.set(this.camX, this.camY - 0.65, 0);
    this.camera.lookAt(_vec3);

    this.emitHud();
  }

  private hitBlock(b: {
    def: { kind: string; reward?: string };
    mesh: THREE.Group;
    x: number;
    y: number;
    used: boolean;
    broken: boolean;
    bumpOffset: number;
    shakeTimer: number;
    glowTimer: number;
    powerTriggered: boolean;
    remainingCoins: number;
    faceMat?: THREE.MeshStandardMaterial;
  }): void {
    if (b.def.kind === 'breakable') {
      b.broken = true;
      b.mesh.visible = false;
      this.score += 50;
      audioManager.playBlockBreak();
      this.spawnParticles(b.x, b.y, 'brick', 12, 6.0);
      return;
    }

    if (b.used) {
      audioManager.playBlockBump();
      b.bumpOffset = 0.14;
      return;
    }

    b.bumpOffset = 0.25;
    b.shakeTimer = 0.75;
    b.glowTimer = 0.85;

    // Release rich blue & cyan energy particles from every hit question block
    this.spawnParticles(b.x, b.y + 0.55, 'cyan', 16, 6.2);
    this.spawnParticles(b.x, b.y + 0.55, 'blue', 12, 5.4);
    this.spawnParticles(b.x, b.y + 0.55, 'white', 8, 4.6);

    if (!b.powerTriggered) {
      b.powerTriggered = true;
      audioManager.playBlockPowerTrigger();
      this.spawnPowerSymbol(b.x, b.y + 0.55);
    }

    if (b.def.reward === 'life') {
      this.lives = Math.min(9, this.lives + 1);
      this.score += 300;
      b.used = true;
      audioManager.playCheckpoint();
    } else {
      b.remainingCoins -= 1;
      this.levelCoins += 1;
      this.score += 150;
      audioManager.playCoin(false);
      this.spawnParticles(b.x, b.y + 0.9, 'gold', 8, 4.8);
      if (b.remainingCoins <= 0) {
        b.used = true;
      }
    }

    this.emitHud(true);
  }

  private updateBoss(boss: LiveBoss, dt: number): void {
    const isOverlord = boss.def.kind === 'finalOverlord';
    if (!boss.active) {
      boss.crownMesh.rotation.y += dt * 2.2;
      if (boss.haloMesh) boss.haloMesh.rotation.z += dt * 1.4;
      if (this.px >= boss.def.arenaMinX + 1.5 && this.px <= boss.def.arenaMaxX) {
        boss.active = true;
        boss.aiState = 'patrol';
        boss.stateTimer = 1.6;
        boss.arenaBackGate.visible = true;
        this.emitHud(true);
      }
      return;
    }

    if (boss.hitTimer > 0) {
      boss.hitTimer = Math.max(0, boss.hitTimer - dt);
      const flash = Math.sin(this.elapsed * 45) > 0;
      boss.armorMat.emissive.setHex(flash ? 0x67e8f9 : 0x000000);
      boss.armorMat.emissiveIntensity = flash ? 0.65 : 0;
    } else {
      boss.armorMat.emissive.setHex(0x000000);
      boss.armorMat.emissiveIntensity = 0;
    }

    boss.crownMesh.rotation.y += dt * (boss.aiState === 'vulnerable' ? 6.5 : 2.5);
    if (boss.haloMesh) boss.haloMesh.rotation.z += dt * (isOverlord ? 2.4 : 1.5);

    const minB = boss.def.arenaMinX + 1.4;
    const maxB = boss.def.arenaMaxX - 1.4;
    boss.facingRight = this.px >= boss.x;

    boss.stateTimer -= dt;
    boss.shootCooldown -= dt;

    if (boss.aiState === 'patrol') {
      const targetX = THREE.MathUtils.clamp(this.px + (boss.x > this.px ? 5.5 : -5.5), minB, maxB);
      const dir = targetX - boss.x;
      boss.vx = Math.abs(dir) > 0.3 ? Math.sign(dir) * (isOverlord ? 4.8 : 3.6) : 0;
      boss.x = THREE.MathUtils.clamp(boss.x + boss.vx * dt, minB, maxB);
      boss.y = boss.baseY + Math.abs(Math.sin(this.elapsed * 2.6)) * 0.25;
      boss.leftArm.position.y = 1.25 + Math.sin(this.elapsed * 4) * 0.14;
      boss.rightArm.position.y = 1.25 - Math.sin(this.elapsed * 4) * 0.14;

      if (boss.shootCooldown <= 0) {
        boss.shootCooldown = isOverlord ? 1.25 : 1.65;
        const dx = this.px - boss.x;
        const dy = this.py + 0.7 - (boss.y + 1.4);
        const len = Math.max(0.1, Math.hypot(dx, dy));
        const spd = isOverlord ? 9.5 : 7.8;
        this.spawnProjectile(boss.x + Math.sign(dx || 1) * 1.1, boss.y + 1.4, (dx / len) * spd, (dy / len) * spd * 0.5, true);
        if (isOverlord) {
          this.spawnProjectile(boss.x + Math.sign(dx || 1) * 1.1, boss.y + 1.8, (dx / len) * (spd * 0.9), (dy / len) * spd * 0.5 + 2.2, true);
        }
        audioManager.playShoot();
      }

      if (boss.stateTimer <= 0) {
        if (Math.random() < 0.55) {
          boss.aiState = 'telegraphCharge';
          boss.stateTimer = 0.65;
        } else {
          boss.aiState = 'leapUp';
          boss.vy = isOverlord ? 15.8 : 14.0;
          boss.vx = Math.sign(this.px - boss.x || 1) * (isOverlord ? 5.2 : 4.0);
          boss.stateTimer = 2.0;
        }
      }
    } else if (boss.aiState === 'telegraphCharge') {
      boss.coreMat.emissive.setHex(0xf43f5e);
      boss.coreMat.emissiveIntensity = 1.3;
      boss.mesh.position.x = boss.x + Math.sin(this.elapsed * 55) * 0.12;
      boss.leftArm.rotation.x = -0.8;
      boss.rightArm.rotation.x = -0.8;
      if (boss.stateTimer <= 0) {
        boss.aiState = 'charge';
        boss.stateTimer = 0.92;
        const chargeSpeed = isOverlord ? 12.6 : 10.4;
        boss.vx = (this.px >= boss.x ? 1 : -1) * chargeSpeed;
      }
    } else if (boss.aiState === 'charge') {
      boss.x += boss.vx * dt;
      if (boss.x <= minB) {
        boss.x = minB;
        boss.vx = Math.abs(boss.vx) * 0.5;
      } else if (boss.x >= maxB) {
        boss.x = maxB;
        boss.vx = -Math.abs(boss.vx) * 0.5;
      }
      if (boss.stateTimer <= 0) {
        boss.aiState = 'vulnerable';
        boss.stateTimer = isOverlord ? 1.25 : 1.55;
        boss.vx = 0;
        boss.coreMat.emissive.setHex(0x22d3ee);
        boss.coreMat.emissiveIntensity = 1.05;
        boss.leftArm.rotation.x = 0;
        boss.rightArm.rotation.x = 0;
      }
    } else if (boss.aiState === 'leapUp') {
      boss.vy += GRAVITY * 0.92 * dt;
      boss.x = THREE.MathUtils.clamp(boss.x + boss.vx * dt, minB, maxB);
      boss.y += boss.vy * dt;
      if (boss.y <= boss.baseY) {
        boss.y = boss.baseY;
        boss.vy = 0;
        boss.vx = 0;
        boss.aiState = 'vulnerable';
        boss.stateTimer = isOverlord ? 1.3 : 1.55;
        audioManager.playBlockBump();
        this.spawnParticles(boss.x, boss.baseY + 0.3, 'cyan', 14, 6.5);
        // Dual low ground shockwaves racing left & right
        const waveSpd = isOverlord ? 9.4 : 7.6;
        this.spawnProjectile(boss.x - 0.9, boss.baseY + 0.36, -waveSpd, 0, true, true);
        this.spawnProjectile(boss.x + 0.9, boss.baseY + 0.36, waveSpd, 0, true, true);
      }
    } else if (boss.aiState === 'vulnerable') {
      boss.y = boss.baseY;
      boss.coreMat.emissive.setHex(0x22d3ee);
      boss.coreMat.emissiveIntensity = 0.8 + Math.sin(this.elapsed * 14) * 0.45;
      if (boss.stateTimer <= 0) {
        boss.coreMat.emissive.setHex(isOverlord ? 0xc026d3 : 0x06b6d4);
        boss.aiState = 'patrol';
        boss.stateTimer = isOverlord ? 1.7 : 2.1;
      }
    }

    if (boss.aiState !== 'telegraphCharge') {
      boss.mesh.position.set(boss.x, boss.y, 0);
    }
    boss.mesh.rotation.y = boss.facingRight ? Math.PI * 0.32 : -Math.PI * 0.32;

    // Player vs Boss collision & stomp / power-up damage
    const overlapX = Math.abs(this.px - boss.x) < PLAYER_HALF_W + boss.w * 0.44;
    const overlapY = this.py < boss.y + boss.h && this.py + PLAYER_H > boss.y;
    if (overlapX && overlapY) {
      const isStomp = this.vy < -0.1 && this.py >= boss.y + boss.h * 0.42;
      if ((isStomp || this.powerUpTimer > 0) && boss.hitTimer <= 0) {
        boss.hp -= 1;
        boss.hitTimer = 0.72;
        this.vy = 13.8;
        this.vx = this.px < boss.x ? -5.0 : 5.0;
        this.doubleJumpAvailable = true;
        this.invulnTimer = Math.max(this.invulnTimer, 0.42);
        this.score += 350;
        audioManager.playBossHit();
        this.spawnParticles(boss.x, boss.y + boss.h * 0.85, 'cyan', 16, 7.2);
        this.spawnParticles(boss.x, boss.y + boss.h * 0.85, 'gold', 12, 6.2);

        if (boss.hp <= 0) {
          boss.hp = 0;
          boss.defeated = true;
          boss.mesh.visible = false;
          boss.arenaBackGate.visible = false;
          boss.arenaExitGate.visible = false;
          this.score += isOverlord ? 5000 : 2500;
          audioManager.playBossDefeat();
          this.spawnParticles(boss.x, boss.y + 1.5, 'gold', 24, 9.0);
          this.spawnParticles(boss.x, boss.y + 1.5, 'cyan', 24, 8.5);
          this.spawnParticles(boss.x, boss.y + 1.5, 'blue', 16, 7.5);
          this.spawnShockwave(boss.x, boss.y + 1.5, 0x22d3ee);
          this.spawnShockwave(boss.x, boss.y + 1.5, 0xf5b82e);
        }
        this.emitHud(true);
      } else if (boss.hitTimer <= 0 && this.powerUpTimer <= 0) {
        this.hurtPlayer(false);
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    if (this.builtWorld) {
      this.builtWorld.dispose();
    }
    if (this.skyTex) this.skyTex.dispose();
    if (this.sharedLogoTex) this.sharedLogoTex.dispose();

    this.mascot.dispose();
    this.contactShadow.geometry.dispose();
    (this.contactShadow.material as THREE.Material).dispose();
    this.particleGeo.dispose();
    Object.values(this.particleMats).forEach((m) => m.dispose());
    this.projGeo.dispose();
    this.projMatEnemy.dispose();
    this.projMatBoss.dispose();
    this.ambientMoteGeo.dispose();
    this.ambientMoteMat.dispose();
    this.ambientMoteTex.dispose();
    this.powerLogoGeo.dispose();
    this.powerLogoMat.dispose();
    this.powerRingGeo.dispose();
    this.powerRingMat.dispose();
    this.powerHaloMat.dispose();
    this.shockwaveGeo.dispose();
    this.clearParticles();
    this.clearProjectiles();
    this.clearPowerEffects();

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
