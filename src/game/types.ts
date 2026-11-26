export type GameScreen = 'menu' | 'playing' | 'paused' | 'levelComplete' | 'gameOver';

export type BiomeId =
  | 'grassland'
  | 'mushroom'
  | 'floating'
  | 'river'
  | 'cave'
  | 'moving'
  | 'mountain'
  | 'darkforest'
  | 'skykingdom'
  | 'castle'
  | 'bossarena'
  | 'volcano'
  | 'frozen'
  | 'darkcastle';

export type PlatformKind =
  | 'solid'
  | 'grass'
  | 'stone'
  | 'wood'
  | 'ice'
  | 'cloud'
  | 'castle'
  | 'moving'
  | 'falling'
  | 'disappearing'
  | 'rotating'
  | 'bridge'
  | 'mushroomBounce';

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  kind?: PlatformKind;
  // For moving platforms:
  moveX?: number;
  moveY?: number;
  speed?: number;
  phase?: number;
  // For disappearing platforms:
  cycleDuration?: number;
  activeDuration?: number;
  // For rotating (orbital) platforms:
  orbitRadius?: number;
  orbitSpeed?: number;
  // Surface modifier:
  slippery?: boolean;
  // Optional secret/hidden path flag
  secret?: boolean;
}

export type BlockKind = 'reward' | 'breakable';

export interface BlockDef {
  x: number;
  y: number;
  kind: BlockKind;
  reward?: 'coin' | 'multiCoin' | 'life' | 'bonus';
}

export type EnemyKind = 'walker' | 'flyer' | 'jumper' | 'chaser' | 'guard' | 'shooter';

export interface EnemyDef {
  x: number;
  y: number;
  kind: EnemyKind;
  minX?: number;
  maxX?: number;
  speed?: number;
  amplitude?: number;
  aggroRange?: number;
  fireInterval?: number;
  projectileSpeed?: number;
}

export type HazardKind = 'spikes' | 'firebar' | 'flamejet';

export interface HazardDef {
  x: number;
  y: number;
  kind: HazardKind;
  w?: number; // spike strip width
  radius?: number; // firebar arm length
  speed?: number; // rotation/cycle speed
}

export interface CoinDef {
  x: number;
  y: number;
  bonus?: boolean; // Big super DlicomApp medallion worth 5 coins / 500 pts
}

export interface CheckpointDef {
  x: number;
  y: number;
}

export interface DecorDef {
  x: number;
  y: number;
  z?: number;
  kind:
    | 'tree'
    | 'pine'
    | 'mushroom'
    | 'flower'
    | 'rock'
    | 'crystal'
    | 'torch'
    | 'pillar'
    | 'banner'
    | 'bush'
    | 'waterfall'
    | 'icepillar'
    | 'volcano'
    | 'arch';
  scale?: number;
  color?: string;
}

export interface WaterZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'water' | 'lava' | 'mist';
}

export interface BossDef {
  kind: 'arenaWarden' | 'finalOverlord';
  name: string;
  x: number;
  y: number;
  arenaMinX: number;
  arenaMaxX: number;
  maxHp: number;
  scale?: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  biome: BiomeId;
  skyTop: string;
  skyMid?: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  ambientSky: string;
  ambientGround: string;
  sunColor: string;
  pitY: number;
  spawn: { x: number; y: number };
  finishX: number;
  finishY: number;
  musicStyle: 'adventure' | 'cave' | 'sky' | 'castle';
  platforms: PlatformDef[];
  blocks: BlockDef[];
  coins: CoinDef[];
  enemies: EnemyDef[];
  hazards: HazardDef[];
  checkpoints: CheckpointDef[];
  decor: DecorDef[];
  waterZones?: WaterZoneDef[];
  boss?: BossDef;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  defeated: boolean;
}

export interface HudSnapshot {
  levelId: number;
  levelName: string;
  score: number;
  coins: number;
  totalLevelCoins: number;
  lives: number;
  checkpointReached: boolean;
  elapsedSeconds: number;
  powerUpTimeLeft: number;
  powerUpTriggerId: number;
  levelCompleted?: boolean;
  boss?: BossHudInfo | null;
}

export interface LevelCompleteStats {
  levelId: number;
  levelName: string;
  score: number;
  coinsCollected: number;
  totalCoins: number;
  stars: number;
  isNewBest: boolean;
  timeSeconds: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  touchControls: 'auto' | 'always' | 'off';
  graphicsQuality: 'high' | 'mobile';
  unlockAllLevels: boolean;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  bestCoins: number;
  stars: number;
}

export interface SaveData {
  highestUnlockedLevel: number;
  highScore: number;
  totalCoinsCollected: number;
  levels: Record<number, LevelProgress>;
  settings: GameSettings;
}
