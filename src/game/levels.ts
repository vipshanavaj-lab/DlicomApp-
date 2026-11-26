import { LevelDef } from './types';

function coinArc(startX: number, baseY: number, count: number, stepX: number, arcHeight = 1.4) {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return {
      x: Number((startX + i * stepX).toFixed(2)),
      y: Number((baseY + Math.sin(t * Math.PI) * arcHeight).toFixed(2)),
    };
  });
}

function coinRow(startX: number, y: number, count: number, stepX = 1.4) {
  return Array.from({ length: count }, (_, i) => ({
    x: Number((startX + i * stepX).toFixed(2)),
    y,
  }));
}

export const LEVELS: LevelDef[] = [
  // =========================================================
  // LEVEL 1: Easy tutorial with basic jumps and small obstacles (Fantasy Grassland)
  // =========================================================
  {
    id: 1,
    name: 'Turquoise Breeze Valley',
    subtitle: 'Colorful Fantasy Meadow · Basic Jumps',
    biome: 'grassland',
    skyTop: '#021b54',
    skyMid: '#0284c7',
    skyBottom: '#bae6fd',
    fogColor: '#bae6fd',
    fogDensity: 0.0085,
    ambientSky: '#e0f2fe',
    ambientGround: '#0d9488',
    sunColor: '#ffffff',
    pitY: -7.0,
    spawn: { x: 0.5, y: 0.2 },
    finishX: 90,
    finishY: 0,
    musicStyle: 'adventure',
    platforms: [
      { x: 5.5, y: -1.5, w: 15, h: 3.0, kind: 'grass' },
      // Small stepping obstacle & gentle gap
      { x: 16.5, y: -1.0, w: 4.5, h: 3.0, kind: 'grass' },
      { x: 24.5, y: -0.4, w: 6.0, h: 3.2, kind: 'grass' },
      // Elevated secret cloud bonus ledge above main trail
      { x: 25.5, y: 3.4, w: 4.4, h: 0.8, kind: 'cloud', secret: true },
      // Main terrace with ? block and first walker
      { x: 35.5, y: -1.5, w: 11.5, h: 3.0, kind: 'grass' },
      // Small creek bridge
      { x: 45.8, y: 0.1, w: 5.2, h: 0.5, kind: 'bridge' },
      // Mid-level meadow + checkpoint
      { x: 55.5, y: -1.2, w: 10.5, h: 3.0, kind: 'grass' },
      // Tiered small floating stones
      { x: 64.5, y: 0.9, w: 3.2, h: 0.85, kind: 'stone' },
      { x: 70.5, y: 2.2, w: 3.4, h: 0.85, kind: 'stone' },
      { x: 77.2, y: 1.0, w: 4.5, h: 1.2, kind: 'grass' },
      // Finish Terrace
      { x: 88.0, y: -1.5, w: 13.0, h: 3.0, kind: 'grass' },
    ],
    blocks: [
      { x: 8.5, y: 3.1, kind: 'reward', reward: 'coin' },
      { x: 34.0, y: 3.1, kind: 'reward', reward: 'multiCoin' },
      { x: 35.4, y: 3.1, kind: 'breakable' },
      { x: 58.0, y: 3.3, kind: 'reward', reward: 'life' },
      { x: 77.2, y: 4.5, kind: 'reward', reward: 'coin' },
    ],
    coins: [
      ...coinRow(3.5, 1.0, 3, 1.5),
      ...coinArc(14.0, 1.2, 3, 1.4, 1.3),
      { x: 25.5, y: 4.7, bonus: true },
      ...coinRow(43.8, 1.1, 3, 1.6),
      ...coinRow(63.4, 2.1, 2, 1.8),
      ...coinRow(69.5, 3.4, 2, 1.8),
      ...coinRow(83.5, 1.0, 3, 1.4),
    ],
    enemies: [
      { x: 37.0, y: 0.0, kind: 'walker', minX: 31.5, maxX: 40.2, speed: 1.8 },
      { x: 56.5, y: 0.3, kind: 'walker', minX: 52.0, maxX: 59.8, speed: 2.0 },
    ],
    hazards: [
      { x: 25.2, y: 1.2, kind: 'spikes', w: 1.6 },
    ],
    checkpoints: [{ x: 52.0, y: 0.3 }],
    decor: [
      { x: -1.0, y: 0, kind: 'tree', scale: 1.1 },
      { x: 6.5, y: 0, kind: 'bush' },
      { x: 11.5, y: 0, kind: 'flower', color: '#38bdf8' },
      { x: 22.5, y: 1.2, kind: 'tree', scale: 1.0 },
      { x: 32.0, y: 0, kind: 'crystal' },
      { x: 45.8, y: -3.2, z: -3.5, kind: 'waterfall', scale: 1.1 },
      { x: 54.0, y: 0.3, kind: 'tree', scale: 1.15 },
      { x: 86.0, y: 0, kind: 'banner' },
      { x: 93.0, y: 0, kind: 'tree', scale: 1.1 },
    ],
    waterZones: [
      { x: 46.0, y: -4.4, w: 14, h: 3.2, kind: 'water' },
    ],
  },

  // =========================================================
  // LEVEL 2: Introduce moving platforms and small gaps (Fantasy Mushroom Valley)
  // =========================================================
  {
    id: 2,
    name: 'Emerald Canopy Lifts',
    subtitle: 'Fantasy Grove · Moving Lifts & River Gaps',
    biome: 'mushroom',
    skyTop: '#061a52',
    skyMid: '#0369a1',
    skyBottom: '#99f6e4',
    fogColor: '#a5f3fc',
    fogDensity: 0.009,
    ambientSky: '#ccfbf1',
    ambientGround: '#312e81',
    sunColor: '#f8fafc',
    pitY: -7.5,
    spawn: { x: 0.5, y: 0.2 },
    finishX: 102,
    finishY: 1.2,
    musicStyle: 'adventure',
    platforms: [
      { x: 4.5, y: -1.5, w: 12, h: 3.0, kind: 'grass' },
      // First horizontal moving platform over turquoise creek
      { x: 15.2, y: 0.2, w: 3.6, h: 0.75, kind: 'moving', moveX: 2.4, speed: 1.35 },
      { x: 24.0, y: -1.0, w: 8.0, h: 3.0, kind: 'grass' },
      // Mushroom bounce pad to upper canopy
      { x: 27.2, y: 0.9, w: 2.2, h: 0.8, kind: 'mushroomBounce' },
      { x: 32.5, y: 3.4, w: 6.2, h: 0.85, kind: 'cloud' },
      // Lower optional stone trail with secret ledge
      { x: 34.0, y: -0.6, w: 5.5, h: 1.1, kind: 'stone' },
      { x: 34.0, y: -3.2, w: 3.8, h: 0.7, kind: 'stone', secret: true },
      // Vertical moving lift
      { x: 42.5, y: 1.4, w: 3.4, h: 0.75, kind: 'moving', moveY: 1.8, speed: 1.5 },
      // Mid checkpoint island
      { x: 51.0, y: 0.2, w: 9.5, h: 2.6, kind: 'grass' },
      // Double moving platform river crossing
      { x: 61.0, y: 1.6, w: 3.0, h: 0.75, kind: 'moving', moveX: 2.2, speed: 1.6, phase: 0 },
      { x: 69.2, y: 2.2, w: 3.0, h: 0.75, kind: 'moving', moveY: 1.5, speed: 1.6, phase: 1.4 },
      // Forest stone bridge + enemy patrol
      { x: 78.0, y: 1.0, w: 9.0, h: 2.2, kind: 'stone' },
      { x: 87.2, y: 2.2, w: 4.2, h: 0.6, kind: 'bridge' },
      // Finish island
      { x: 98.0, y: -0.3, w: 14.0, h: 3.0, kind: 'grass' },
    ],
    blocks: [
      { x: 7.5, y: 3.1, kind: 'reward', reward: 'coin' },
      { x: 24.0, y: 3.5, kind: 'reward', reward: 'multiCoin' },
      { x: 52.8, y: 4.5, kind: 'reward', reward: 'life' },
      { x: 78.0, y: 5.0, kind: 'reward', reward: 'coin' },
      { x: 79.2, y: 5.0, kind: 'breakable' },
    ],
    coins: [
      ...coinRow(3.0, 1.0, 3, 1.4),
      ...coinArc(13.2, 1.5, 3, 1.9, 1.2),
      ...coinRow(30.5, 4.7, 4, 1.3),
      { x: 34.0, y: -1.9, bonus: true },
      ...coinArc(40.5, 2.6, 3, 1.8, 1.1),
      ...coinRow(60.0, 2.7, 2, 2.0),
      ...coinRow(85.8, 3.3, 3, 1.4),
    ],
    enemies: [
      { x: 23.2, y: 0.5, kind: 'walker', minX: 20.6, maxX: 25.5, speed: 2.1 },
      { x: 52.0, y: 1.5, kind: 'jumper', minX: 48.0, maxX: 54.8, speed: 1.8 },
      { x: 78.5, y: 2.1, kind: 'walker', minX: 74.2, maxX: 81.8, speed: 2.4 },
    ],
    hazards: [
      { x: 34.2, y: -0.05, kind: 'spikes', w: 1.6 },
      { x: 76.0, y: 2.1, kind: 'spikes', w: 1.5 },
    ],
    checkpoints: [{ x: 47.6, y: 1.5 }],
    decor: [
      { x: 1.0, y: 0, kind: 'mushroom', scale: 1.25 },
      { x: 8.5, y: 0, kind: 'tree', scale: 1.1 },
      { x: 22.0, y: 0.5, kind: 'mushroom', scale: 1.4 },
      { x: 36.0, y: -3.0, z: -4.2, kind: 'waterfall', scale: 1.1 },
      { x: 50.0, y: 1.5, kind: 'tree', scale: 1.15 },
      { x: 64.5, y: -3.2, z: -4.2, kind: 'waterfall', scale: 1.15 },
      { x: 96.0, y: 1.2, kind: 'banner' },
      { x: 105.0, y: 1.2, kind: 'mushroom', scale: 1.3 },
    ],
    waterZones: [
      { x: 16.0, y: -4.5, w: 11, h: 3.2, kind: 'water' },
      { x: 65.5, y: -4.5, w: 16, h: 3.2, kind: 'water' },
    ],
  },

  // =========================================================
  // LEVEL 3: Floating islands & disappearing platforms + flyers (Skybridge Archipelago)
  // =========================================================
  {
    id: 3,
    name: 'Skybridge Archipelago',
    subtitle: 'Floating Islands · Phase Platforms & Flyers',
    biome: 'floating',
    skyTop: '#0c1e66',
    skyMid: '#0284c7',
    skyBottom: '#e0f2fe',
    fogColor: '#dbeafe',
    fogDensity: 0.007,
    ambientSky: '#e0f2fe',
    ambientGround: '#312e81',
    sunColor: '#ffffff',
    pitY: -7.5,
    spawn: { x: 0.5, y: 0.8 },
    finishX: 112,
    finishY: 2.5,
    musicStyle: 'sky',
    platforms: [
      { x: 4.0, y: -0.5, w: 10.5, h: 2.2, kind: 'grass' },
      // Small floating stepping stones
      { x: 12.2, y: 1.1, w: 2.3, h: 0.75, kind: 'stone' },
      { x: 17.5, y: 2.2, w: 2.4, h: 0.75, kind: 'stone' },
      // First Disappearing Platform pair
      { x: 23.0, y: 2.4, w: 3.0, h: 0.75, kind: 'disappearing', cycleDuration: 4.2, activeDuration: 2.8, phase: 0 },
      { x: 28.6, y: 2.8, w: 3.0, h: 0.75, kind: 'disappearing', cycleDuration: 4.2, activeDuration: 2.8, phase: 1.1 },
      // Mid-Sky Island + Secret Cloud Peak
      { x: 36.2, y: 1.4, w: 8.5, h: 2.2, kind: 'grass' },
      { x: 36.5, y: 5.5, w: 3.6, h: 0.8, kind: 'cloud', secret: true },
      // Sky Bridge + Flyer Trap
      { x: 45.2, y: 2.3, w: 5.6, h: 0.5, kind: 'bridge' },
      { x: 54.0, y: 1.6, w: 8.5, h: 2.2, kind: 'stone' }, // Checkpoint at 51.5
      // Triple staggered disappearing steps + moving rescue lift
      { x: 61.5, y: 2.8, w: 2.5, h: 0.7, kind: 'disappearing', cycleDuration: 3.8, activeDuration: 2.4, phase: 0.2 },
      { x: 66.8, y: 3.5, w: 2.5, h: 0.7, kind: 'disappearing', cycleDuration: 3.8, activeDuration: 2.4, phase: 1.6 },
      { x: 72.5, y: 3.0, w: 3.2, h: 0.75, kind: 'moving', moveX: 1.8, speed: 1.7 },
      // Upper island with jumper + reward block
      { x: 81.5, y: 2.2, w: 8.0, h: 2.0, kind: 'grass' },
      // Narrow cloud hop to finish
      { x: 89.2, y: 3.4, w: 2.4, h: 0.85, kind: 'cloud' },
      { x: 94.6, y: 4.0, w: 2.4, h: 0.85, kind: 'disappearing', cycleDuration: 3.6, activeDuration: 2.3, phase: 0.7 },
      { x: 100.2, y: 3.2, w: 3.2, h: 0.75, kind: 'stone' },
      { x: 110.0, y: 1.2, w: 13.0, h: 2.6, kind: 'grass' },
    ],
    blocks: [
      { x: 6.5, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 35.5, y: 5.5, kind: 'breakable' },
      { x: 38.5, y: 5.5, kind: 'reward', reward: 'multiCoin' },
      { x: 55.2, y: 5.7, kind: 'reward', reward: 'life' },
      { x: 82.0, y: 6.1, kind: 'reward', reward: 'coin' },
    ],
    coins: [
      ...coinArc(10.0, 2.0, 3, 1.5, 1.1),
      ...coinRow(22.2, 3.6, 2, 1.6),
      ...coinRow(27.8, 4.0, 2, 1.6),
      { x: 36.5, y: 6.9, bonus: true },
      ...coinRow(43.4, 3.3, 4, 1.3),
      ...coinArc(63.2, 4.3, 3, 1.8, 1.2),
      ...coinRow(88.5, 4.6, 2, 1.4),
      ...coinRow(105.0, 3.5, 3, 1.4),
    ],
    enemies: [
      { x: 15.2, y: 3.2, kind: 'flyer', minX: 12.0, maxX: 19.0, speed: 2.1, amplitude: 0.8 },
      { x: 36.5, y: 2.5, kind: 'walker', minX: 32.8, maxX: 39.8, speed: 2.4 },
      { x: 45.2, y: 3.8, kind: 'flyer', minX: 42.5, maxX: 48.0, speed: 2.5, amplitude: 0.7 },
      { x: 55.5, y: 2.7, kind: 'jumper', minX: 52.5, maxX: 57.6, speed: 2.0 },
      { x: 81.8, y: 3.2, kind: 'walker', minX: 78.2, maxX: 84.8, speed: 2.6 },
    ],
    hazards: [
      { x: 53.6, y: 2.7, kind: 'spikes', w: 1.5 },
      { x: 79.4, y: 3.2, kind: 'spikes', w: 1.5 },
    ],
    checkpoints: [{ x: 51.0, y: 2.7 }],
    decor: [
      { x: 1.5, y: 0.6, kind: 'tree', scale: 1.05 },
      { x: 34.0, y: 2.5, kind: 'crystal' },
      { x: 39.0, y: 2.5, kind: 'tree', scale: 1.1 },
      { x: 54.0, y: 2.7, kind: 'pillar' },
      { x: 83.5, y: 3.2, kind: 'tree', scale: 1.1 },
      { x: 107.0, y: 2.5, kind: 'banner' },
      { x: 115.0, y: 2.5, kind: 'crystal' },
    ],
    waterZones: [
      { x: 55, y: -6.2, w: 130, h: 2.2, kind: 'mist' },
    ],
  },

  // =========================================================
  // LEVEL 4: Rotating platforms, fire traps, and narrow sky bridges
  // =========================================================
  {
    id: 4,
    name: 'Sapphire Rapids & Fire Bridges',
    subtitle: 'Sky Bridges · Orbital Platforms & Fire Traps',
    biome: 'river',
    skyTop: '#09194f',
    skyMid: '#0369a1',
    skyBottom: '#7dd3fc',
    fogColor: '#bae6fd',
    fogDensity: 0.0085,
    ambientSky: '#cffafe',
    ambientGround: '#1e3a8a',
    sunColor: '#f8fafc',
    pitY: -7.5,
    spawn: { x: 0.5, y: 0.8 },
    finishX: 120,
    finishY: 1.5,
    musicStyle: 'sky',
    platforms: [
      { x: 4.5, y: -0.5, w: 11, h: 2.6, kind: 'grass' },
      // Narrow bridge with flamejet trap
      { x: 14.5, y: 1.1, w: 6.2, h: 0.5, kind: 'bridge' },
      // First Rotating Orbital Platform!
      { x: 23.8, y: 2.2, w: 2.8, h: 0.75, kind: 'rotating', orbitRadius: 2.4, orbitSpeed: 1.35, phase: 0 },
      // Guarded stone pier
      { x: 32.5, y: 0.5, w: 8.0, h: 2.6, kind: 'stone' },
      // Secret high arch stone route above pier
      { x: 32.5, y: 4.6, w: 3.8, h: 0.7, kind: 'cloud', secret: true },
      // Firebar bridge crossing
      { x: 41.8, y: 1.9, w: 6.8, h: 0.5, kind: 'bridge' },
      // Checkpoint 1 Island
      { x: 51.0, y: 0.3, w: 8.5, h: 2.6, kind: 'grass' },
      // Dual Rotating Orbital Carousel
      { x: 60.8, y: 2.6, w: 2.6, h: 0.72, kind: 'rotating', orbitRadius: 2.3, orbitSpeed: 1.45, phase: 0 },
      { x: 69.2, y: 2.6, w: 2.6, h: 0.72, kind: 'rotating', orbitRadius: 2.3, orbitSpeed: -1.45, phase: 1.5 },
      // Waterfall Sanctuary (Checkpoint 2)
      { x: 78.5, y: 0.6, w: 9.0, h: 2.6, kind: 'stone' },
      // Narrow floating stones + flamejets
      { x: 87.0, y: 2.4, w: 2.2, h: 0.75, kind: 'stone' },
      { x: 92.2, y: 3.0, w: 3.8, h: 0.55, kind: 'bridge' },
      { x: 99.0, y: 2.4, w: 2.2, h: 0.75, kind: 'stone' },
      { x: 105.0, y: 2.2, w: 3.4, h: 0.75, kind: 'moving', moveX: 1.8, speed: 1.8 },
      // Finish Terrace
      { x: 117.5, y: 0.0, w: 14.0, h: 3.0, kind: 'grass' },
    ],
    blocks: [
      { x: 6.5, y: 3.8, kind: 'reward', reward: 'coin' },
      { x: 31.2, y: 4.6, kind: 'breakable' },
      { x: 52.8, y: 4.7, kind: 'reward', reward: 'multiCoin' },
      { x: 79.5, y: 4.9, kind: 'reward', reward: 'life' },
      { x: 92.2, y: 6.0, kind: 'reward', reward: 'coin' },
    ],
    coins: [
      ...coinRow(12.2, 2.2, 4, 1.5),
      ...coinArc(21.4, 4.0, 3, 2.2, 1.1),
      { x: 32.5, y: 6.0, bonus: true },
      ...coinRow(39.4, 3.1, 4, 1.5),
      ...coinArc(63.2, 4.4, 3, 1.9, 1.2),
      ...coinRow(86.4, 3.5, 2, 1.2),
      ...coinRow(112.0, 2.5, 3, 1.4),
    ],
    enemies: [
      { x: 33.2, y: 1.8, kind: 'guard', minX: 29.2, maxX: 36.0, speed: 1.7 },
      { x: 42.0, y: 3.6, kind: 'flyer', minX: 38.8, maxX: 45.2, speed: 2.4, amplitude: 0.8 },
      { x: 52.5, y: 1.6, kind: 'walker', minX: 48.0, maxX: 54.6, speed: 2.5 },
      { x: 80.0, y: 1.9, kind: 'guard', minX: 76.2, maxX: 82.4, speed: 1.9 },
      { x: 92.4, y: 4.2, kind: 'flyer', minX: 89.5, maxX: 96.5, speed: 2.6, amplitude: 0.85 },
    ],
    hazards: [
      { x: 14.5, y: 1.35, kind: 'flamejet', speed: 1.1 },
      { x: 41.8, y: 2.2, kind: 'firebar', radius: 2.3, speed: 2.0 },
      { x: 92.2, y: 3.28, kind: 'flamejet', speed: 1.35 },
      { x: 105.0, y: 2.6, kind: 'firebar', radius: 1.9, speed: -2.2 },
    ],
    checkpoints: [
      { x: 48.2, y: 1.6 },
      { x: 75.5, y: 1.9 },
    ],
    decor: [
      { x: 1.5, y: 0.8, kind: 'tree', scale: 1.05 },
      { x: 19.5, y: -3.2, z: -4.2, kind: 'waterfall', scale: 1.2 },
      { x: 30.0, y: 1.8, kind: 'pillar' },
      { x: 64.5, y: -3.2, z: -4.2, kind: 'waterfall', scale: 1.25 },
      { x: 77.0, y: 1.9, kind: 'crystal' },
      { x: 115.0, y: 1.5, kind: 'banner' },
    ],
    waterZones: [
      { x: 24, y: -4.5, w: 18, h: 3.2, kind: 'water' },
      { x: 65, y: -4.5, w: 20, h: 3.2, kind: 'water' },
      { x: 96, y: -4.5, w: 22, h: 3.2, kind: 'water' },
    ],
  },

  // =========================================================
  // LEVEL 5: First Boss Fight (Dark Boss Arena)
  // =========================================================
  {
    id: 5,
    name: 'Obsidian Shadow Arena',
    subtitle: 'Boss Sanctuary · Warden of the Void',
    biome: 'bossarena',
    skyTop: '#05081e',
    skyMid: '#1e1b4b',
    skyBottom: '#4c1d95',
    fogColor: '#1e1b4b',
    fogDensity: 0.012,
    ambientSky: '#93c5fd',
    ambientGround: '#3b0764',
    sunColor: '#e0f2fe',
    pitY: -8.0,
    spawn: { x: 0.5, y: 0.5 },
    finishX: 90,
    finishY: 0.5,
    musicStyle: 'castle',
    platforms: [
      // Temple entrance
      { x: 4.5, y: -1.0, w: 11, h: 3.0, kind: 'castle' },
      // Gauntlet leading up to Boss Arena
      { x: 13.5, y: 1.2, w: 2.8, h: 0.75, kind: 'disappearing', cycleDuration: 3.8, activeDuration: 2.5, phase: 0 },
      { x: 19.0, y: 1.8, w: 2.8, h: 0.75, kind: 'disappearing', cycleDuration: 3.8, activeDuration: 2.5, phase: 1.1 },
      { x: 26.5, y: 0.2, w: 8.5, h: 2.6, kind: 'castle' },
      // Rotating lift + secret upper platform
      { x: 35.0, y: 2.2, w: 2.8, h: 0.75, kind: 'rotating', orbitRadius: 2.2, orbitSpeed: 1.4, phase: 0 },
      { x: 35.0, y: 5.5, w: 3.6, h: 0.7, kind: 'stone', secret: true },
      { x: 43.2, y: 0.8, w: 7.5, h: 2.4, kind: 'castle' },
      // Pre-Boss Checkpoint & Power-Up Altar
      { x: 51.8, y: -0.5, w: 6.8, h: 2.4, kind: 'stone' },
      // GRAND BOSS ARENA FLOOR (x: 56 .. 82, top y = 0.5)
      { x: 69.0, y: -1.0, w: 26.5, h: 3.0, kind: 'castle' },
      // Elevated arena side ledges to help dodge boss charges & leap higher!
      { x: 61.5, y: 3.4, w: 3.6, h: 0.6, kind: 'bridge' },
      { x: 76.5, y: 3.4, w: 3.6, h: 0.6, kind: 'bridge' },
      // Post-Boss Victory Bridge & Finish Sanctuary
      { x: 89.5, y: -1.0, w: 13.5, h: 3.0, kind: 'castle' },
    ],
    blocks: [
      { x: 6.5, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 27.0, y: 4.5, kind: 'reward', reward: 'multiCoin' },
      { x: 52.0, y: 3.8, kind: 'reward', reward: 'life' },
      { x: 69.0, y: 4.6, kind: 'reward', reward: 'coin' }, // Power-Up block right in center of Boss Arena!
    ],
    coins: [
      ...coinRow(3.0, 1.3, 3, 1.5),
      { x: 35.0, y: 6.9, bonus: true },
      ...coinRow(41.2, 2.8, 3, 1.6),
      ...coinRow(60.3, 4.4, 3, 1.2),
      ...coinRow(75.3, 4.4, 3, 1.2),
      ...coinRow(85.0, 1.4, 3, 1.4),
    ],
    enemies: [
      { x: 26.8, y: 1.5, kind: 'chaser', minX: 23.0, maxX: 30.2, speed: 2.3, aggroRange: 7.5 },
      { x: 44.5, y: 2.0, kind: 'shooter', fireInterval: 2.6, projectileSpeed: 6.8 },
    ],
    hazards: [
      { x: 24.5, y: 1.5, kind: 'spikes', w: 1.6 },
      { x: 41.2, y: 2.0, kind: 'spikes', w: 1.5 },
    ],
    checkpoints: [
      { x: 50.5, y: 0.7 },
    ],
    decor: [
      { x: 1.5, y: 0.5, kind: 'torch' },
      { x: 9.0, y: 0.5, kind: 'arch' },
      { x: 25.0, y: 1.5, kind: 'crystal' },
      { x: 49.0, y: 0.7, kind: 'torch' },
      { x: 58.0, y: 0.5, kind: 'pillar' },
      { x: 69.0, y: 0.5, kind: 'arch', scale: 1.35 },
      { x: 80.0, y: 0.5, kind: 'pillar' },
      { x: 87.0, y: 0.5, kind: 'banner' },
    ],
    waterZones: [
      { x: 17, y: -5.6, w: 14, h: 2.8, kind: 'mist' },
      { x: 36, y: -5.6, w: 14, h: 2.8, kind: 'mist' },
    ],
    boss: {
      kind: 'arenaWarden',
      name: 'Obsidian Warden',
      x: 74.0,
      y: 0.5,
      arenaMinX: 56.2,
      arenaMaxX: 81.8,
      maxHp: 5,
      scale: 1.15,
    },
  },

  // =========================================================
  // LEVEL 6: Lava caves & volcanic mountains (Falling platforms & chasers)
  // =========================================================
  {
    id: 6,
    name: 'Volcanic Cavern Descent',
    subtitle: 'Lava Caves · Collapsing Slabs & Chasers',
    biome: 'volcano',
    skyTop: '#16062c',
    skyMid: '#4a044e',
    skyBottom: '#7e22ce',
    fogColor: '#3b0764',
    fogDensity: 0.011,
    ambientSky: '#c084fc',
    ambientGround: '#4a044e',
    sunColor: '#f5d0fe',
    pitY: -8.0,
    spawn: { x: 0.5, y: 0.5 },
    finishX: 122,
    finishY: 1.0,
    musicStyle: 'cave',
    platforms: [
      { x: 4.5, y: -1.0, w: 11, h: 3.0, kind: 'castle' },
      // Falling slabs over glowing lava pool!
      { x: 13.0, y: 0.6, w: 2.8, h: 0.75, kind: 'falling' },
      { x: 18.2, y: 1.2, w: 2.8, h: 0.75, kind: 'falling' },
      { x: 24.5, y: 0.0, w: 8.5, h: 2.6, kind: 'stone' },
      // Chaser ledge + secret high crystal cavern
      { x: 34.0, y: 1.8, w: 6.5, h: 1.4, kind: 'castle' },
      { x: 34.0, y: 5.5, w: 4.2, h: 0.75, kind: 'stone', secret: true },
      // Moving lava ferry
      { x: 43.2, y: 1.4, w: 3.6, h: 0.75, kind: 'moving', moveX: 2.8, speed: 1.65 },
      // Checkpoint 1 island
      { x: 52.5, y: -0.2, w: 8.5, h: 2.6, kind: 'stone' },
      // Triple collapsing bridge + moving step
      { x: 59.5, y: 1.2, w: 2.4, h: 0.7, kind: 'falling' },
      { x: 64.5, y: 1.8, w: 2.4, h: 0.7, kind: 'falling' },
      { x: 69.5, y: 2.2, w: 2.4, h: 0.7, kind: 'falling' },
      { x: 76.8, y: 0.5, w: 9.0, h: 2.6, kind: 'castle' }, // Checkpoint 2 at 74.5
      // Guarded narrow stones + moving lift
      { x: 85.2, y: 2.2, w: 3.4, h: 0.75, kind: 'moving', moveY: 1.9, speed: 1.7 },
      { x: 92.8, y: 2.6, w: 7.5, h: 1.6, kind: 'stone' },
      { x: 101.2, y: 2.0, w: 2.6, h: 0.75, kind: 'falling' },
      { x: 106.5, y: 1.4, w: 3.2, h: 0.75, kind: 'stone' },
      // Finish Terrace
      { x: 118.5, y: -0.5, w: 14.0, h: 3.0, kind: 'castle' },
    ],
    blocks: [
      { x: 7.0, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 24.5, y: 4.3, kind: 'reward', reward: 'multiCoin' },
      { x: 35.5, y: 8.2, kind: 'reward', reward: 'life' },
      { x: 77.2, y: 4.8, kind: 'reward', reward: 'coin' },
      { x: 93.0, y: 6.4, kind: 'breakable' },
    ],
    coins: [
      ...coinRow(12.2, 1.8, 2, 1.6),
      ...coinRow(17.4, 2.4, 2, 1.6),
      { x: 34.0, y: 6.9, bonus: true },
      ...coinArc(41.5, 2.8, 3, 1.8, 1.1),
      ...coinRow(59.0, 2.5, 3, 4.8),
      ...coinRow(91.0, 4.2, 4, 1.3),
      ...coinRow(114.0, 2.0, 3, 1.4),
    ],
    enemies: [
      { x: 25.0, y: 1.3, kind: 'chaser', minX: 21.0, maxX: 28.0, speed: 2.5, aggroRange: 8.5 },
      { x: 34.2, y: 2.5, kind: 'guard', minX: 31.2, maxX: 36.8, speed: 1.9 },
      { x: 53.5, y: 1.1, kind: 'jumper', minX: 49.5, maxX: 56.0, speed: 2.1 },
      { x: 77.5, y: 1.8, kind: 'chaser', minX: 73.5, maxX: 80.5, speed: 2.6, aggroRange: 8.5 },
      { x: 93.0, y: 3.4, kind: 'guard', minX: 89.6, maxX: 95.8, speed: 2.0 },
    ],
    hazards: [
      { x: 22.8, y: 1.3, kind: 'spikes', w: 1.5 },
      { x: 51.0, y: 1.1, kind: 'flamejet', speed: 1.25 },
      { x: 79.5, y: 1.8, kind: 'spikes', w: 1.6 },
    ],
    checkpoints: [
      { x: 49.5, y: 1.1 },
      { x: 73.8, y: 1.8 },
    ],
    decor: [
      { x: 2.0, y: 0.5, kind: 'torch' },
      { x: 16.0, y: -4.0, z: -12, kind: 'volcano', scale: 1.4 },
      { x: 32.0, y: 2.5, kind: 'crystal' },
      { x: 64.0, y: -4.0, z: -14, kind: 'volcano', scale: 1.6 },
      { x: 75.5, y: 1.8, kind: 'torch' },
      { x: 102.0, y: -4.0, z: -13, kind: 'volcano', scale: 1.5 },
      { x: 116.0, y: 1.0, kind: 'banner' },
    ],
    waterZones: [
      { x: 15.5, y: -4.8, w: 12.0, h: 2.6, kind: 'lava' },
      { x: 43.0, y: -4.8, w: 14.0, h: 2.6, kind: 'lava' },
      { x: 64.5, y: -4.8, w: 17.0, h: 2.6, kind: 'lava' },
      { x: 103.0, y: -4.8, w: 16.0, h: 2.6, kind: 'lava' },
    ],
  },

  // =========================================================
  // LEVEL 7: Lava zones, spike traps, rotating + shooter combos
  // =========================================================
  {
    id: 7,
    name: 'Magma Spire Gauntlet',
    subtitle: 'Volcanic Peaks · Lava Traps & Arcane Shooters',
    biome: 'volcano',
    skyTop: '#140526',
    skyMid: '#581c87',
    skyBottom: '#9333ea',
    fogColor: '#4c1d95',
    fogDensity: 0.011,
    ambientSky: '#d8b4fe',
    ambientGround: '#3b0764',
    sunColor: '#fae8ff',
    pitY: -8.0,
    spawn: { x: 0.5, y: 0.5 },
    finishX: 130,
    finishY: 1.5,
    musicStyle: 'cave',
    platforms: [
      { x: 4.5, y: -1.0, w: 10.5, h: 3.0, kind: 'castle' },
      // Rotating platform over lava + spike island
      { x: 13.8, y: 1.8, w: 2.5, h: 0.72, kind: 'rotating', orbitRadius: 2.2, orbitSpeed: 1.55, phase: 0 },
      { x: 22.0, y: -0.2, w: 8.5, h: 2.6, kind: 'castle' },
      // Shooter sniper perch + falling path
      { x: 30.8, y: 1.6, w: 3.4, h: 0.75, kind: 'falling' },
      { x: 37.2, y: 2.4, w: 4.5, h: 1.2, kind: 'stone' },
      { x: 44.8, y: 1.8, w: 3.4, h: 0.75, kind: 'moving', moveX: 2.2, speed: 1.85 },
      // Checkpoint 1 Sanctuary
      { x: 53.5, y: 0.2, w: 8.5, h: 2.6, kind: 'castle' },
      // Secret sky bridge above checkpoint 1
      { x: 53.5, y: 4.8, w: 4.0, h: 0.65, kind: 'bridge', secret: true },
      // Lava spike & disappearing gauntlet
      { x: 61.5, y: 1.5, w: 2.4, h: 0.7, kind: 'disappearing', cycleDuration: 3.6, activeDuration: 2.2, phase: 0 },
      { x: 66.8, y: 2.1, w: 2.4, h: 0.7, kind: 'falling' },
      { x: 72.2, y: 2.5, w: 2.4, h: 0.7, kind: 'disappearing', cycleDuration: 3.6, activeDuration: 2.2, phase: 1.4 },
      // Checkpoint 2 Fortress + Firebar
      { x: 80.5, y: 0.5, w: 9.5, h: 2.6, kind: 'castle' },
      // High-intensity closing bridge over magma sea
      { x: 89.2, y: 2.2, w: 2.6, h: 0.75, kind: 'rotating', orbitRadius: 2.1, orbitSpeed: -1.65, phase: 0 },
      { x: 96.5, y: 2.4, w: 6.5, h: 1.4, kind: 'stone' },
      { x: 105.0, y: 2.2, w: 3.2, h: 0.75, kind: 'moving', moveX: 2.4, speed: 2.0 },
      { x: 112.5, y: 1.8, w: 2.6, h: 0.75, kind: 'falling' },
      // Finish Terrace
      { x: 126.0, y: 0.0, w: 15.0, h: 3.0, kind: 'castle' },
    ],
    blocks: [
      { x: 6.8, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 22.5, y: 4.3, kind: 'reward', reward: 'multiCoin' },
      { x: 55.2, y: 8.2, kind: 'reward', reward: 'life' },
      { x: 81.2, y: 4.8, kind: 'reward', reward: 'coin' },
      { x: 96.5, y: 6.0, kind: 'breakable' },
    ],
    coins: [
      ...coinArc(11.8, 3.3, 3, 1.9, 1.0),
      { x: 53.5, y: 6.2, bonus: true },
      ...coinRow(61.0, 2.9, 3, 5.4),
      ...coinArc(87.2, 3.8, 3, 1.9, 1.1),
      ...coinRow(103.5, 3.4, 3, 1.5),
      ...coinRow(121.0, 2.4, 3, 1.4),
    ],
    enemies: [
      { x: 22.8, y: 1.1, kind: 'chaser', minX: 18.4, maxX: 25.5, speed: 2.7, aggroRange: 9.0 },
      { x: 37.5, y: 3.0, kind: 'shooter', fireInterval: 2.3, projectileSpeed: 7.4 },
      { x: 54.5, y: 1.5, kind: 'guard', minX: 50.8, maxX: 57.0, speed: 2.1 },
      { x: 81.5, y: 1.8, kind: 'chaser', minX: 77.2, maxX: 84.5, speed: 2.8, aggroRange: 9.0 },
      { x: 97.0, y: 3.1, kind: 'shooter', fireInterval: 2.2, projectileSpeed: 7.8 },
    ],
    hazards: [
      { x: 20.4, y: 1.1, kind: 'spikes', w: 1.6 },
      { x: 37.0, y: 3.0, kind: 'spikes', w: 1.4 },
      { x: 80.5, y: 2.0, kind: 'firebar', radius: 2.4, speed: 2.15 },
      { x: 95.0, y: 3.1, kind: 'flamejet', speed: 1.4 },
      { x: 121.5, y: 1.5, kind: 'spikes', w: 1.5 },
    ],
    checkpoints: [
      { x: 50.2, y: 1.5 },
      { x: 77.0, y: 1.8 },
    ],
    decor: [
      { x: 1.5, y: 0.5, kind: 'torch' },
      { x: 14.0, y: -4.0, z: -13, kind: 'volcano', scale: 1.5 },
      { x: 52.0, y: 1.5, kind: 'crystal' },
      { x: 67.0, y: -4.0, z: -15, kind: 'volcano', scale: 1.7 },
      { x: 79.0, y: 1.8, kind: 'arch' },
      { x: 108.0, y: -4.0, z: -14, kind: 'volcano', scale: 1.55 },
      { x: 124.0, y: 1.5, kind: 'banner' },
    ],
    waterZones: [
      { x: 14.0, y: -4.8, w: 12.0, h: 2.6, kind: 'lava' },
      { x: 43.0, y: -4.8, w: 16.0, h: 2.6, kind: 'lava' },
      { x: 66.5, y: -4.8, w: 19.0, h: 2.6, kind: 'lava' },
      { x: 105.0, y: -4.8, w: 28.0, h: 2.6, kind: 'lava' },
    ],
  },

  // =========================================================
  // LEVEL 8: Frozen world with slippery ice, fast-moving platforms & hidden routes
  // =========================================================
  {
    id: 8,
    name: 'Glacial Frost Peaks',
    subtitle: 'Frozen World · Slippery Ice & Secret Glaciers',
    biome: 'frozen',
    skyTop: '#081b56',
    skyMid: '#0ea5e9',
    skyBottom: '#f0f9ff',
    fogColor: '#e0f2fe',
    fogDensity: 0.0075,
    ambientSky: '#ffffff',
    ambientGround: '#1e3a8a',
    sunColor: '#ffffff',
    pitY: -8.0,
    spawn: { x: 0.5, y: 0.8 },
    finishX: 134,
    finishY: 2.2,
    musicStyle: 'sky',
    platforms: [
      { x: 4.5, y: -0.5, w: 11, h: 2.6, kind: 'ice' },
      // Slippery ice stepping ledges
      { x: 13.5, y: 1.2, w: 3.6, h: 0.85, kind: 'ice' },
      { x: 20.5, y: 2.2, w: 3.6, h: 0.85, kind: 'ice' },
      // Fast-moving glacial platform
      { x: 28.8, y: 2.2, w: 3.0, h: 0.75, kind: 'moving', moveX: 3.2, speed: 2.25, slippery: true },
      // Ice Cavern Split: Main Upper Ice Terrace vs Hidden Lower Frost Shelf
      { x: 38.5, y: 2.4, w: 8.5, h: 1.6, kind: 'ice' },
      { x: 38.5, y: -1.5, w: 5.5, h: 0.9, kind: 'ice', secret: true },
      // Disappearing frost crystals
      { x: 46.5, y: 3.2, w: 2.4, h: 0.72, kind: 'disappearing', cycleDuration: 3.4, activeDuration: 2.1, phase: 0 },
      { x: 52.0, y: 3.4, w: 2.4, h: 0.72, kind: 'disappearing', cycleDuration: 3.4, activeDuration: 2.1, phase: 1.0 },
      // Checkpoint 1 Glacier
      { x: 60.5, y: 1.2, w: 9.0, h: 2.6, kind: 'ice' },
      // Fast vertical & horizontal moving lifts + rotating frost wheel
      { x: 69.2, y: 3.0, w: 2.8, h: 0.72, kind: 'moving', moveY: 2.3, speed: 2.2 },
      { x: 76.5, y: 3.5, w: 2.5, h: 0.72, kind: 'rotating', orbitRadius: 2.4, orbitSpeed: 1.75, phase: 0 },
      // Checkpoint 2 Glacier + Hidden Cloud Peak
      { x: 85.8, y: 1.6, w: 9.0, h: 2.4, kind: 'ice' },
      { x: 86.0, y: 6.2, w: 3.8, h: 0.75, kind: 'cloud', secret: true },
      // Final fast icy dash
      { x: 94.5, y: 3.0, w: 3.2, h: 0.75, kind: 'ice' },
      { x: 101.2, y: 3.2, w: 2.8, h: 0.72, kind: 'moving', moveX: 2.8, speed: 2.45 },
      { x: 109.2, y: 3.0, w: 2.4, h: 0.72, kind: 'disappearing', cycleDuration: 3.4, activeDuration: 2.0, phase: 0.5 },
      { x: 115.5, y: 2.6, w: 4.5, h: 1.0, kind: 'ice' },
      // Finish Terrace
      { x: 130.0, y: 0.8, w: 15.0, h: 2.8, kind: 'ice' },
    ],
    blocks: [
      { x: 6.5, y: 3.8, kind: 'reward', reward: 'coin' },
      { x: 38.5, y: 6.1, kind: 'reward', reward: 'multiCoin' },
      { x: 61.5, y: 5.5, kind: 'reward', reward: 'life' },
      { x: 86.0, y: 9.2, kind: 'reward', reward: 'coin' },
      { x: 115.5, y: 6.2, kind: 'breakable' },
    ],
    coins: [
      ...coinRow(12.3, 2.4, 2, 2.2),
      ...coinArc(26.5, 3.6, 3, 2.1, 1.2),
      { x: 38.5, y: -0.2, bonus: true },
      ...coinRow(45.8, 4.3, 2, 1.4),
      ...coinRow(51.3, 4.5, 2, 1.4),
      { x: 86.0, y: 7.6, bonus: true },
      ...coinRow(113.8, 4.0, 3, 1.5),
      ...coinRow(125.0, 3.2, 3, 1.4),
    ],
    enemies: [
      { x: 39.0, y: 3.2, kind: 'chaser', minX: 35.0, maxX: 42.0, speed: 2.7, aggroRange: 9.0 },
      { x: 49.0, y: 4.8, kind: 'flyer', minX: 45.0, maxX: 54.0, speed: 2.7, amplitude: 0.85 },
      { x: 61.5, y: 2.5, kind: 'guard', minX: 57.0, maxX: 64.2, speed: 2.2 },
      { x: 86.5, y: 2.8, kind: 'shooter', fireInterval: 2.1, projectileSpeed: 8.0 },
      { x: 115.5, y: 3.1, kind: 'chaser', minX: 113.6, maxX: 117.4, speed: 2.5, aggroRange: 7.5 },
    ],
    hazards: [
      { x: 36.2, y: 3.2, kind: 'spikes', w: 1.5 },
      { x: 63.0, y: 2.5, kind: 'spikes', w: 1.6 },
      { x: 83.4, y: 2.8, kind: 'firebar', radius: 2.2, speed: 2.2 },
      { x: 124.0, y: 2.2, kind: 'spikes', w: 1.5 },
    ],
    checkpoints: [
      { x: 57.5, y: 2.5 },
      { x: 82.8, y: 2.8 },
    ],
    decor: [
      { x: 2.0, y: 0.8, kind: 'icepillar', scale: 1.1 },
      { x: 16.0, y: -3.2, z: -4.2, kind: 'waterfall', scale: 1.2 },
      { x: 36.0, y: 3.2, kind: 'pine', scale: 1.15 },
      { x: 59.0, y: 2.5, kind: 'icepillar', scale: 1.3 },
      { x: 85.0, y: 2.8, kind: 'crystal' },
      { x: 127.0, y: 2.2, kind: 'banner' },
    ],
    waterZones: [
      { x: 26, y: -4.6, w: 22, h: 3.0, kind: 'water' },
      { x: 74, y: -4.6, w: 20, h: 3.0, kind: 'water' },
      { x: 105, y: -4.6, w: 24, h: 3.0, kind: 'water' },
    ],
  },

  // =========================================================
  // LEVEL 9: Dark mysterious castle (Multiple enemy types & dangerous traps)
  // =========================================================
  {
    id: 9,
    name: 'Midnight Phantom Citadel',
    subtitle: 'Dark Castle · Multi-Trap Fortress',
    biome: 'darkcastle',
    skyTop: '#040617',
    skyMid: '#1e1b4b',
    skyBottom: '#4c1d95',
    fogColor: '#17153b',
    fogDensity: 0.0115,
    ambientSky: '#93c5fd',
    ambientGround: '#2e1065',
    sunColor: '#e0f2fe',
    pitY: -8.5,
    spawn: { x: 0.5, y: 0.5 },
    finishX: 140,
    finishY: 1.5,
    musicStyle: 'castle',
    platforms: [
      { x: 4.5, y: -1.0, w: 10.5, h: 3.0, kind: 'castle' },
      // Castle drawbridge with firebar + shooter
      { x: 14.0, y: 1.4, w: 6.2, h: 0.55, kind: 'bridge' },
      { x: 22.8, y: 0.8, w: 7.5, h: 2.2, kind: 'castle' },
      // Falling + disappearing combo over dark chasm
      { x: 30.2, y: 2.0, w: 2.5, h: 0.72, kind: 'falling' },
      { x: 35.6, y: 2.6, w: 2.5, h: 0.72, kind: 'disappearing', cycleDuration: 3.4, activeDuration: 2.0, phase: 0 },
      { x: 41.2, y: 3.0, w: 2.5, h: 0.72, kind: 'falling' },
      // Secret Spire Balcony above chasm
      { x: 35.6, y: 6.2, w: 3.6, h: 0.7, kind: 'stone', secret: true },
      // Checkpoint 1 Keep
      { x: 49.5, y: 0.5, w: 9.0, h: 2.6, kind: 'castle' },
      // Guarded narrow battlements + rotating lifts
      { x: 58.2, y: 2.4, w: 2.4, h: 0.72, kind: 'rotating', orbitRadius: 2.3, orbitSpeed: 1.65, phase: 0 },
      { x: 66.2, y: 1.8, w: 7.5, h: 1.8, kind: 'castle' },
      { x: 74.8, y: 2.8, w: 3.0, h: 0.72, kind: 'moving', moveX: 2.6, speed: 2.25 },
      // Checkpoint 2 Inner Courtyard
      { x: 83.8, y: 0.6, w: 9.0, h: 2.6, kind: 'castle' },
      // Multi-trap corridor (flamejets, chasers, disappearing, rotating)
      { x: 92.2, y: 2.4, w: 2.4, h: 0.7, kind: 'disappearing', cycleDuration: 3.2, activeDuration: 1.9, phase: 0.6 },
      { x: 98.8, y: 1.8, w: 7.5, h: 1.8, kind: 'castle' },
      { x: 107.2, y: 2.8, w: 2.5, h: 0.72, kind: 'rotating', orbitRadius: 2.4, orbitSpeed: -1.75, phase: 1.2 },
      { x: 115.5, y: 2.2, w: 7.5, h: 1.8, kind: 'stone' },
      { x: 124.2, y: 2.4, w: 2.8, h: 0.72, kind: 'moving', moveY: 1.8, speed: 2.1 },
      // Finish Terrace
      { x: 136.5, y: 0.0, w: 15.0, h: 3.0, kind: 'castle' },
    ],
    blocks: [
      { x: 6.5, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 23.2, y: 4.9, kind: 'reward', reward: 'multiCoin' },
      { x: 50.5, y: 4.8, kind: 'reward', reward: 'life' },
      { x: 84.5, y: 4.9, kind: 'reward', reward: 'coin' },
      { x: 115.5, y: 6.2, kind: 'reward', reward: 'multiCoin' },
    ],
    coins: [
      ...coinRow(12.2, 2.5, 4, 1.3),
      { x: 35.6, y: 7.6, bonus: true },
      ...coinArc(56.0, 4.1, 3, 2.0, 1.1),
      ...coinRow(73.2, 4.1, 3, 1.5),
      ...coinRow(97.2, 3.6, 3, 1.5),
      ...coinRow(131.0, 2.4, 3, 1.4),
    ],
    enemies: [
      { x: 23.0, y: 1.9, kind: 'shooter', fireInterval: 2.2, projectileSpeed: 7.8 },
      { x: 50.2, y: 1.8, kind: 'chaser', minX: 46.2, maxX: 53.2, speed: 2.7, aggroRange: 9.0 },
      { x: 66.5, y: 2.7, kind: 'guard', minX: 63.0, maxX: 69.5, speed: 2.2 },
      { x: 84.8, y: 1.9, kind: 'jumper', minX: 81.2, maxX: 87.6, speed: 2.3 },
      { x: 99.0, y: 2.7, kind: 'chaser', minX: 95.6, maxX: 102.0, speed: 2.9, aggroRange: 9.5 },
      { x: 116.0, y: 3.1, kind: 'shooter', fireInterval: 2.0, projectileSpeed: 8.2 },
    ],
    hazards: [
      { x: 14.0, y: 1.7, kind: 'firebar', radius: 2.2, speed: 2.2 },
      { x: 47.6, y: 1.8, kind: 'spikes', w: 1.6 },
      { x: 64.2, y: 2.7, kind: 'flamejet', speed: 1.45 },
      { x: 96.6, y: 2.7, kind: 'spikes', w: 1.5 },
      { x: 114.0, y: 3.1, kind: 'firebar', radius: 2.2, speed: -2.4 },
    ],
    checkpoints: [
      { x: 46.5, y: 1.8 },
      { x: 80.5, y: 1.9 },
    ],
    decor: [
      { x: 1.5, y: 0.5, kind: 'torch' },
      { x: 21.0, y: 1.9, kind: 'arch' },
      { x: 48.0, y: 1.8, kind: 'pillar' },
      { x: 66.0, y: 2.7, kind: 'crystal' },
      { x: 82.0, y: 1.9, kind: 'arch' },
      { x: 115.0, y: 3.1, kind: 'torch' },
      { x: 134.0, y: 1.5, kind: 'banner' },
    ],
    waterZones: [
      { x: 35, y: -5.4, w: 18, h: 2.6, kind: 'lava' },
      { x: 75, y: -5.4, w: 14, h: 2.6, kind: 'mist' },
      { x: 108, y: -5.4, w: 18, h: 2.6, kind: 'lava' },
    ],
  },

  // =========================================================
  // LEVEL 10: Epic Final Boss Castle + Challenging Stage + Final Boss Battle
  // =========================================================
  {
    id: 10,
    name: 'Dlicom Overlord Castle',
    subtitle: 'Final Stage · Throne of the Overlord',
    biome: 'darkcastle',
    skyTop: '#030514',
    skyMid: '#1e1b4b',
    skyBottom: '#581c87',
    fogColor: '#1e1b4b',
    fogDensity: 0.011,
    ambientSky: '#bae6fd',
    ambientGround: '#3b0764',
    sunColor: '#ffffff',
    pitY: -8.5,
    spawn: { x: 0.5, y: 0.5 },
    finishX: 135,
    finishY: 0.8,
    musicStyle: 'castle',
    platforms: [
      // Stage 1: Royal Gatehouse
      { x: 4.5, y: -1.0, w: 10.5, h: 3.0, kind: 'castle' },
      { x: 13.0, y: 1.3, w: 2.8, h: 0.72, kind: 'moving', moveX: 2.2, speed: 2.1 },
      { x: 20.5, y: 1.8, w: 2.5, h: 0.72, kind: 'disappearing', cycleDuration: 3.3, activeDuration: 2.0, phase: 0 },
      { x: 28.0, y: 0.5, w: 8.5, h: 2.6, kind: 'castle' },
      // Lava Moat Crossing: Falling + Rotating combo
      { x: 35.8, y: 2.2, w: 2.4, h: 0.7, kind: 'falling' },
      { x: 42.2, y: 2.4, w: 2.6, h: 0.72, kind: 'rotating', orbitRadius: 2.3, orbitSpeed: 1.7, phase: 0 },
      // Checkpoint 1 Courtyard + Secret Crown Balcony
      { x: 51.0, y: 0.6, w: 9.0, h: 2.6, kind: 'castle' },
      { x: 51.0, y: 5.2, w: 3.8, h: 0.7, kind: 'cloud', secret: true },
      // Stage 2: High Castle Rampart Gauntlet
      { x: 59.8, y: 2.2, w: 5.5, h: 0.55, kind: 'bridge' },
      { x: 68.5, y: 1.8, w: 7.5, h: 1.8, kind: 'castle' },
      { x: 76.5, y: 2.8, w: 2.4, h: 0.7, kind: 'disappearing', cycleDuration: 3.2, activeDuration: 1.9, phase: 0.8 },
      { x: 82.0, y: 3.0, w: 2.8, h: 0.72, kind: 'moving', moveX: 2.4, speed: 2.25 },
      // Checkpoint 2 Throne Antechamber (right before Final Boss!)
      { x: 90.8, y: 0.3, w: 7.5, h: 2.4, kind: 'stone' },
      // EPIC FINAL BOSS THRONE ARENA (x: 96 .. 126, top y = 0.8)
      { x: 111.0, y: -0.7, w: 30.5, h: 3.0, kind: 'castle' },
      // Dual elevated throne ledges for dodging Overlord shockwaves & lining up stomps
      { x: 102.0, y: 3.8, w: 3.8, h: 0.6, kind: 'bridge' },
      { x: 120.0, y: 3.8, w: 3.8, h: 0.6, kind: 'bridge' },
      // Grand Victory Dais & Finish Flag
      { x: 134.0, y: -0.7, w: 14.0, h: 3.0, kind: 'castle' },
    ],
    blocks: [
      { x: 6.5, y: 3.6, kind: 'reward', reward: 'coin' },
      { x: 28.5, y: 4.8, kind: 'reward', reward: 'multiCoin' },
      { x: 52.0, y: 8.6, kind: 'reward', reward: 'life' },
      { x: 89.8, y: 4.5, kind: 'reward', reward: 'life' },
      { x: 111.0, y: 5.0, kind: 'reward', reward: 'coin' }, // Power-Up block in center of Throne Room!
    ],
    coins: [
      ...coinArc(11.0, 2.8, 3, 1.8, 1.1),
      { x: 51.0, y: 6.6, bonus: true },
      ...coinRow(58.0, 3.3, 3, 1.6),
      ...coinRow(80.8, 4.3, 3, 1.3),
      ...coinRow(100.8, 4.9, 3, 1.2),
      ...coinRow(118.8, 4.9, 3, 1.2),
      ...coinRow(130.0, 1.8, 3, 1.4),
    ],
    enemies: [
      { x: 28.2, y: 1.8, kind: 'chaser', minX: 24.4, maxX: 31.6, speed: 2.8, aggroRange: 9.0 },
      { x: 52.0, y: 1.9, kind: 'guard', minX: 47.4, maxX: 54.8, speed: 2.2 },
      { x: 69.0, y: 2.7, kind: 'shooter', fireInterval: 2.0, projectileSpeed: 8.4 },
      { x: 67.5, y: 2.7, kind: 'chaser', minX: 65.2, maxX: 71.5, speed: 2.8, aggroRange: 8.5 },
    ],
    hazards: [
      { x: 26.0, y: 1.8, kind: 'spikes', w: 1.5 },
      { x: 59.8, y: 2.5, kind: 'firebar', radius: 2.3, speed: 2.35 },
      { x: 66.2, y: 2.7, kind: 'flamejet', speed: 1.5 },
    ],
    checkpoints: [
      { x: 47.6, y: 1.9 },
      { x: 89.2, y: 1.5 },
    ],
    decor: [
      { x: 1.5, y: 0.5, kind: 'torch' },
      { x: 8.5, y: 0.5, kind: 'arch' },
      { x: 38.0, y: -4.0, z: -14, kind: 'volcano', scale: 1.6 },
      { x: 49.0, y: 1.9, kind: 'pillar' },
      { x: 68.5, y: 2.7, kind: 'crystal' },
      { x: 87.5, y: 1.5, kind: 'torch' },
      { x: 98.5, y: 0.8, kind: 'pillar' },
      { x: 111.0, y: 0.8, kind: 'arch', scale: 1.5 },
      { x: 123.5, y: 0.8, kind: 'pillar' },
      { x: 132.5, y: 0.8, kind: 'banner' },
    ],
    waterZones: [
      { x: 17.0, y: -5.4, w: 14.0, h: 2.6, kind: 'lava' },
      { x: 39.0, y: -5.4, w: 14.0, h: 2.6, kind: 'lava' },
      { x: 79.0, y: -5.4, w: 16.0, h: 2.6, kind: 'lava' },
    ],
    boss: {
      kind: 'finalOverlord',
      name: 'Dlicom Overlord',
      x: 117.0,
      y: 0.8,
      arenaMinX: 96.2,
      arenaMaxX: 125.8,
      maxHp: 8,
      scale: 1.32,
    },
  },
];

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
