import React from 'react';
import { ArrowRight, Grid, Home, Play, RotateCcw, Settings, Star, Trophy } from 'lucide-react';
import { GameScreen, LevelCompleteStats } from '../game/types';
import { DLICOM_LOGO_URL } from '../game/WorldBuilder';

interface GameOverlaysProps {
  screen: GameScreen;
  currentLevelId: number;
  levelCompleteStats: LevelCompleteStats | null;
  gameOverStats: { score: number; coins: number } | null;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export const GameOverlays: React.FC<GameOverlaysProps> = ({
  screen,
  currentLevelId,
  levelCompleteStats,
  gameOverStats,
  onResume,
  onRestart,
  onNextLevel,
  onOpenLevelSelect,
  onOpenSettings,
  onMainMenu,
}) => {
  if (screen === 'paused') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#020817]/78">
        <div className="w-full max-w-sm bg-[#06122b] border border-cyan-400/30 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="text-center">
            <div className="text-xs font-mono-num text-cyan-300">Level {currentLevelId}</div>
            <h2 className="font-display font-extrabold text-2xl text-white mt-1">Game Paused</h2>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onResume}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-[#041428] font-display font-extrabold text-base cursor-pointer transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#0c204a] hover:bg-[#132d63] text-white border border-cyan-400/25 font-display font-bold text-sm cursor-pointer transition-all"
            >
              <RotateCcw className="w-4 h-4 text-cyan-300" />
              <span>Restart Level</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#0c204a] hover:bg-[#132d63] text-white border border-cyan-400/25 font-display font-bold text-sm cursor-pointer transition-all"
            >
              <Settings className="w-4 h-4 text-cyan-300" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={onMainMenu}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#081736] hover:bg-[#0e2350] text-slate-200 border border-white/15 font-display font-semibold text-sm cursor-pointer transition-all"
            >
              <Home className="w-4 h-4 text-cyan-300" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'levelComplete' && levelCompleteStats) {
    const isFinalLevel = levelCompleteStats.levelId >= 10;

    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#020817]/78">
        <div className="w-full max-w-md bg-[#06122b] border border-cyan-400/40 rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5 text-center">
          <div className="flex justify-center">
            <img
              src={DLICOM_LOGO_URL}
              alt="DlicomApp Trophy"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-300 shadow-lg"
            />
          </div>

          <div>
            <div className="text-xs font-mono-num text-cyan-300">
              Level {levelCompleteStats.levelId} · {levelCompleteStats.levelName}
            </div>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-white mt-1">
              {isFinalLevel ? 'Victory! All Worlds Cleared' : 'Level Complete!'}
            </h2>
            {levelCompleteStats.isNewBest && (
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 mt-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>New High Score</span>
              </div>
            )}
          </div>

          {/* Stars */}
          <div className="flex items-center justify-center gap-2.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-9 h-9 ${
                  s <= levelCompleteStats.stars
                    ? 'text-cyan-300 fill-cyan-300'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 bg-[#0a1c40] border border-cyan-400/20 rounded-xl p-3.5 font-mono-num">
            <div>
              <div className="text-[10px] text-cyan-300/80 font-semibold">SCORE</div>
              <div className="text-base font-bold text-white mt-0.5">
                {levelCompleteStats.score.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-cyan-300/80 font-semibold">COINS</div>
              <div className="text-base font-bold text-white mt-0.5">
                {levelCompleteStats.coinsCollected}/{levelCompleteStats.totalCoins}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-cyan-300/80 font-semibold">TIME</div>
              <div className="text-base font-bold text-cyan-300 mt-0.5">
                {levelCompleteStats.timeSeconds}s
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {!isFinalLevel ? (
              <button
                type="button"
                onClick={onNextLevel}
                className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-[#041428] font-display font-extrabold text-base cursor-pointer transition-all"
              >
                <span>Next Level</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLevelSelect}
                className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-cyan-50 text-[#041428] font-display font-extrabold text-base cursor-pointer transition-all"
              >
                <Grid className="w-4 h-4" />
                <span>Explore All 10 Worlds</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#0c204a] hover:bg-[#132d63] text-white border border-cyan-400/25 font-display font-bold text-sm cursor-pointer transition-all"
              >
                <RotateCcw className="w-4 h-4 text-cyan-300" />
                <span>Replay</span>
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#081736] hover:bg-[#0e2350] text-slate-200 border border-white/15 font-display font-semibold text-sm cursor-pointer transition-all"
              >
                <Home className="w-4 h-4 text-cyan-300" />
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'gameOver') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#020817]/82">
        <div className="w-full max-w-sm bg-[#06122b] border border-cyan-400/35 rounded-2xl p-6 shadow-2xl space-y-5 text-center">
          <div>
            <div className="text-xs font-mono-num text-cyan-300">Out of Lives</div>
            <h2 className="font-display font-black text-3xl text-white mt-1">Game Over</h2>
          </div>

          {gameOverStats && (
            <div className="grid grid-cols-2 gap-2 bg-[#0a1c40] border border-cyan-400/20 rounded-xl p-3 font-mono-num">
              <div>
                <div className="text-[10px] text-cyan-300/80 font-semibold">SCORE</div>
                <div className="text-base font-bold text-white">
                  {gameOverStats.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-cyan-300/80 font-semibold">COINS</div>
                <div className="text-base font-bold text-cyan-300">{gameOverStats.coins}</div>
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-[#041428] font-display font-extrabold text-base cursor-pointer transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              onClick={onOpenLevelSelect}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#0c204a] hover:bg-[#132d63] text-white border border-cyan-400/25 font-display font-bold text-sm cursor-pointer transition-all"
            >
              <Grid className="w-4 h-4 text-cyan-300" />
              <span>Level Select</span>
            </button>

            <button
              type="button"
              onClick={onMainMenu}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#081736] hover:bg-[#0e2350] text-slate-200 border border-white/15 font-display font-semibold text-sm cursor-pointer transition-all"
            >
              <Home className="w-4 h-4 text-cyan-300" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
