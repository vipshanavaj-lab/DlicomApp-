import React from 'react';
import { Lock, Play, Star, X } from 'lucide-react';
import { LEVELS } from '../game/levels';
import { SaveData } from '../game/types';

interface LevelSelectModalProps {
  saveData: SaveData;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  saveData,
  onSelectLevel,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#020817]/80">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#06122b] border border-cyan-400/30 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-400/20">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              Level Select
            </h2>
            <p className="text-xs sm:text-sm text-cyan-200/80 mt-0.5">
              10 handcrafted worlds · Progress saved automatically
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level select"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#0c204a] hover:bg-[#132d63] border border-cyan-400/25 text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 text-cyan-300" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {LEVELS.map((lvl) => {
            const unlocked =
              saveData.settings.unlockAllLevels || lvl.id <= saveData.highestUnlockedLevel;
            const prog = saveData.levels[lvl.id];
            const stars = prog?.stars ?? 0;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 min-h-[88px] ${
                  unlocked
                    ? 'bg-[#0a1c40] hover:bg-[#112a5e] border-cyan-400/25 hover:border-cyan-300/65 cursor-pointer active:scale-[0.99]'
                    : 'bg-[#071129] border-white/10 opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono-num">
                    <span>Level {lvl.id}</span>
                    <span className="text-cyan-400/50" aria-hidden="true">·</span>
                    <span className="text-slate-300 truncate">{lvl.subtitle}</span>
                  </div>
                  <div className="font-display font-bold text-base sm:text-lg text-white mt-1 truncate">
                    {lvl.name}
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-200 font-mono-num">
                    <span className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= stars ? 'text-cyan-300 fill-cyan-300' : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </span>
                    {prog?.bestScore ? (
                      <>
                        <span className="text-cyan-400/50" aria-hidden="true">·</span>
                        <span>Best {prog.bestScore.toLocaleString()}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="shrink-0">
                  {unlocked ? (
                    <div className="w-10 h-10 rounded-xl bg-cyan-400 text-[#041428] flex items-center justify-center shadow">
                      <Play className="w-4 h-4 fill-current" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-[#0d1c3c] text-slate-400 flex items-center justify-center">
                      <Lock className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
