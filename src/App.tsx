import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameOverlays } from './components/GameOverlays';
import { HowToPlayModal } from './components/HowToPlayModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { SettingsModal } from './components/SettingsModal';
import { StartScreen } from './components/StartScreen';
import { audioManager } from './game/AudioManager';
import { GameEngine } from './game/GameEngine';
import {
  loadSaveData,
  persistSaveData,
  recordLevelCompletion,
  resetSaveData,
} from './game/storage';
import {
  GameScreen,
  GameSettings,
  HudSnapshot,
  LevelCompleteStats,
  SaveData,
} from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<GameScreen>('menu');
  const screenRef = useRef<GameScreen>('menu');

  const [activeModal, setActiveModal] = useState<'none' | 'levels' | 'settings' | 'howto'>('none');
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [levelCompleteStats, setLevelCompleteStats] = useState<LevelCompleteStats | null>(null);
  const [gameOverStats, setGameOverStats] = useState<{ score: number; coins: number } | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    levelId: 1,
    levelName: 'Turquoise Breeze Valley',
    score: 0,
    coins: 0,
    totalLevelCoins: 10,
    lives: 5,
    checkpointReached: false,
    elapsedSeconds: 0,
    powerUpTimeLeft: 0,
    powerUpTriggerId: 0,
    levelCompleted: false,
    boss: null,
  });

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  // Preload natural Gemini TTS "DlicomApp!" power-up announcement
  useEffect(() => {
    void audioManager.preloadPowerUpVoice();
  }, []);

  // Sync audio volumes and sound ON/OFF state on initial load and setting changes
  useEffect(() => {
    audioManager.setSoundEnabled(saveData.settings.soundEnabled);
    audioManager.setVolumes(saveData.settings.musicVolume, saveData.settings.sfxVolume);
    engineRef.current?.setQuality(saveData.settings.graphicsQuality);
  }, [saveData.settings]);

  // Initialize Three.js WebGL Engine once in isolated mount container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new GameEngine(
        container,
        {
          onHudUpdate: (snapshot) => setHud(snapshot),
          onLevelComplete: (stats) => {
            setSaveData((prev) => {
              const { next, isNewBest } = recordLevelCompletion(
                prev,
                stats.levelId,
                stats.score,
                stats.coinsCollected,
                stats.stars
              );
              setLevelCompleteStats({ ...stats, isNewBest });
              return next;
            });
            setScreen('levelComplete');
          },
          onGameOver: (score, coins) => {
            setGameOverStats({ score, coins });
            setScreen('gameOver');
          },
        },
        saveData.settings.graphicsQuality
      );
      engineRef.current = engine;

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.'
      );
    }
  }, []);

  // Keyboard Controls: Arrow keys / A-D, Space / Up / W, Escape / P
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const canPlayInput = screenRef.current === 'playing' && activeModal === 'none';
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (canPlayInput) {
          e.preventDefault();
          engineRef.current?.setKeyboardInput('left', true);
        }
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (canPlayInput) {
          e.preventDefault();
          engineRef.current?.setKeyboardInput('right', true);
        }
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (canPlayInput) {
          e.preventDefault();
          if (!e.repeat) {
            audioManager.unlock();
            engineRef.current?.triggerJumpPress();
          }
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (activeModal !== 'none') {
          setActiveModal('none');
          return;
        }
        if (screenRef.current === 'playing') {
          engineRef.current?.clearInputs();
          setScreen('paused');
          engineRef.current?.setScreenMode('paused');
        } else if (screenRef.current === 'paused') {
          setScreen('playing');
          engineRef.current?.setScreenMode('playing');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engineRef.current?.setKeyboardInput('left', false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engineRef.current?.setKeyboardInput('right', false);
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engineRef.current?.triggerJumpRelease();
      }
    };

    const handleBlur = () => {
      engineRef.current?.clearInputs();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        engineRef.current?.clearInputs();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeModal]);

  const startLevelById = useCallback((levelId: number) => {
    audioManager.unlock();
    audioManager.playClick();
    setActiveModal('none');
    setLevelCompleteStats(null);
    setGameOverStats(null);
    setCurrentLevelId(levelId);
    setScreen('playing');
    engineRef.current?.startLevel(levelId, true);
  }, []);

  const handlePlay = useCallback(() => {
    startLevelById(saveData.highestUnlockedLevel);
  }, [saveData.highestUnlockedLevel, startLevelById]);

  const handlePause = useCallback(() => {
    audioManager.playClick();
    setScreen('paused');
    engineRef.current?.setScreenMode('paused');
  }, []);

  const handleResume = useCallback(() => {
    audioManager.playClick();
    setScreen('playing');
    engineRef.current?.setScreenMode('playing');
  }, []);

  const handleRestart = useCallback(() => {
    startLevelById(currentLevelId);
  }, [currentLevelId, startLevelById]);

  const handleNextLevel = useCallback(() => {
    const nextId = Math.min(10, currentLevelId + 1);
    startLevelById(nextId);
  }, [currentLevelId, startLevelById]);

  const handleMainMenu = useCallback(() => {
    audioManager.playClick();
    setActiveModal('none');
    setScreen('menu');
    engineRef.current?.setScreenMode('menu');
  }, []);

  const handleUpdateSettings = useCallback((nextSettings: GameSettings) => {
    setSaveData((prev) => {
      const next = { ...prev, settings: nextSettings };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    audioManager.unlock();
    setSaveData((prev) => {
      const nextEnabled = !prev.settings.soundEnabled;
      const next = {
        ...prev,
        settings: { ...prev.settings, soundEnabled: nextEnabled },
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    audioManager.playClick();
    const fresh = resetSaveData();
    setSaveData(fresh);
  }, []);

  const handleTouchDir = useCallback((dir: 'left' | 'right', pressed: boolean) => {
    audioManager.unlock();
    engineRef.current?.setTouchInput(dir, pressed);
  }, []);

  const handleTouchJumpDown = useCallback(() => {
    audioManager.unlock();
    engineRef.current?.triggerJumpPress();
  }, []);

  const handleTouchJumpUp = useCallback(() => {
    engineRef.current?.triggerJumpRelease();
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#071124]">
      {/* Isolated WebGL Viewport Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-[#071124]">
          <div className="max-w-md bg-[#0f1f40] border border-white/15 rounded-2xl p-6 text-center space-y-3">
            <h2 className="font-display font-bold text-xl text-white">3D Viewport Unavailable</h2>
            <p className="text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}

      {/* Main Start Screen */}
      {screen === 'menu' && (
        <StartScreen
          saveData={saveData}
          onPlay={handlePlay}
          onOpenLevelSelect={() => {
            audioManager.unlock();
            audioManager.playClick();
            setActiveModal('levels');
          }}
          onOpenSettings={() => {
            audioManager.unlock();
            audioManager.playClick();
            setActiveModal('settings');
          }}
          onOpenHowToPlay={() => {
            audioManager.unlock();
            audioManager.playClick();
            setActiveModal('howto');
          }}
        />
      )}

      {/* Gameplay HUD + Mobile Touch Controls */}
      {(screen === 'playing' || screen === 'paused') && (
        <GameHud
          hud={hud}
          touchMode={saveData.settings.touchControls}
          soundEnabled={saveData.settings.soundEnabled}
          onToggleSound={handleToggleSound}
          onPause={handlePause}
          onTouchDir={handleTouchDir}
          onTouchJumpDown={handleTouchJumpDown}
          onTouchJumpUp={handleTouchJumpUp}
        />
      )}

      {/* Pause / Level Complete / Game Over Overlays */}
      <GameOverlays
        screen={screen}
        currentLevelId={currentLevelId}
        levelCompleteStats={levelCompleteStats}
        gameOverStats={gameOverStats}
        onResume={handleResume}
        onRestart={handleRestart}
        onNextLevel={handleNextLevel}
        onOpenLevelSelect={() => {
          audioManager.playClick();
          setActiveModal('levels');
        }}
        onOpenSettings={() => {
          audioManager.playClick();
          setActiveModal('settings');
        }}
        onMainMenu={handleMainMenu}
      />

      {/* Modals */}
      {activeModal === 'levels' && (
        <LevelSelectModal
          saveData={saveData}
          onSelectLevel={startLevelById}
          onClose={() => {
            audioManager.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={saveData.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => {
            audioManager.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'howto' && (
        <HowToPlayModal
          onClose={() => {
            audioManager.playClick();
            setActiveModal('none');
          }}
        />
      )}
    </div>
  );
}
