import { GameSettings, SaveData } from './types';

const STORAGE_KEY = 'dlicom_world_super_adventure_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicVolume: 0.55,
  sfxVolume: 0.75,
  touchControls: 'auto',
  graphicsQuality: 'high',
  unlockAllLevels: false,
};

export const DEFAULT_SAVE_DATA: SaveData = {
  highestUnlockedLevel: 1,
  highScore: 0,
  totalCoinsCollected: 0,
  levels: {},
  settings: { ...DEFAULT_SETTINGS },
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE_DATA);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      highestUnlockedLevel: Math.max(1, Math.min(10, parsed.highestUnlockedLevel ?? 1)),
      highScore: Math.max(0, parsed.highScore ?? 0),
      totalCoinsCollected: Math.max(0, parsed.totalCoinsCollected ?? 0),
      levels: parsed.levels ?? {},
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE_DATA);
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function recordLevelCompletion(
  current: SaveData,
  levelId: number,
  score: number,
  coinsCollected: number,
  stars: number
): { next: SaveData; isNewBest: boolean } {
  const prevLevel = current.levels[levelId];
  const isNewBest = !prevLevel || score > prevLevel.bestScore;
  const nextLevels = {
    ...current.levels,
    [levelId]: {
      completed: true,
      bestScore: Math.max(prevLevel?.bestScore ?? 0, score),
      bestCoins: Math.max(prevLevel?.bestCoins ?? 0, coinsCollected),
      stars: Math.max(prevLevel?.stars ?? 0, stars),
    },
  };

  const nextUnlocked = Math.min(10, Math.max(current.highestUnlockedLevel, levelId + 1));
  const nextHighScore = Math.max(current.highScore, score);
  const next: SaveData = {
    ...current,
    highestUnlockedLevel: nextUnlocked,
    highScore: nextHighScore,
    totalCoinsCollected: current.totalCoinsCollected + coinsCollected,
    levels: nextLevels,
  };

  persistSaveData(next);
  return { next, isNewBest };
}

export function resetSaveData(): SaveData {
  const fresh = structuredClone(DEFAULT_SAVE_DATA);
  persistSaveData(fresh);
  return fresh;
}
