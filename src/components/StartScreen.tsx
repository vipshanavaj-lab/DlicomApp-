import React, { useState } from 'react';
import { BookOpen, Grid, Play, Settings } from 'lucide-react';
import { DLICOM_LOGO_URL, DLICOM_MASCOT_URL } from '../game/WorldBuilder';
import { SaveData } from '../game/types';

interface StartScreenProps {
  saveData: SaveData;
  onPlay: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  saveData,
  onPlay,
  onOpenLevelSelect,
  onOpenSettings,
  onOpenHowToPlay,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [mascotError, setMascotError] = useState(false);

  const completedCount = Object.values(saveData.levels).filter((l) => l.completed).length;

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-8 pointer-events-none">
      {/* Top branding & score summary bar */}
      <div className="flex items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-center gap-3 bg-[#050e24]/92 border border-cyan-400/25 rounded-xl px-3.5 py-2 shadow-xl">
          {!logoError ? (
            <img
              src={DLICOM_LOGO_URL}
              alt="DlicomApp Logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="w-9 h-9 rounded-lg object-cover border border-cyan-300/35 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-[#0d2763] flex items-center justify-center font-display font-extrabold text-white text-sm">
              D
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-display font-bold tracking-wide text-white whitespace-nowrap">
              DlicomApp
            </div>
            <div className="text-xs text-cyan-300 whitespace-nowrap">Super Adventure</div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-white bg-[#050e24]/92 border border-cyan-400/25 rounded-xl px-4 py-2.5 font-mono-num shadow-xl">
          <span className="text-slate-300">
            Best <strong className="text-white">{saveData.highScore.toLocaleString()}</strong>
          </span>
          <span className="text-cyan-400/50" aria-hidden="true">·</span>
          <span className="text-slate-300">
            Worlds <strong className="text-cyan-300">{completedCount}/10</strong>
          </span>
          <span className="text-cyan-400/50" aria-hidden="true">·</span>
          <span className="text-slate-300">
            Coins <strong className="text-white">{saveData.totalCoinsCollected}</strong>
          </span>
        </div>
      </div>

      {/* Main start panel */}
      <div className="my-auto w-full max-w-xl bg-[#050e24]/92 border border-cyan-400/30 rounded-2xl p-6 sm:p-8 shadow-2xl pointer-events-auto">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative shrink-0">
            {!logoError ? (
              <img
                src={DLICOM_LOGO_URL}
                alt="DlicomApp Official Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-cyan-400/70 shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#0d2763] border-2 border-cyan-400/70 flex items-center justify-center font-display font-black text-3xl text-white">
                D
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-white leading-none">
              DLICOM WORLD
            </h1>
            <p className="font-display font-bold text-sm sm:text-lg tracking-[0.22em] text-cyan-300 mt-2">
              SUPER ADVENTURE
            </p>
            <div className="sm:hidden flex items-center gap-2 text-xs text-slate-200 mt-2 font-mono-num">
              <span>Best {saveData.highScore}</span>
              <span className="text-cyan-400/60" aria-hidden="true">·</span>
              <span>{completedCount}/10 Worlds</span>
            </div>
          </div>

          {!mascotError && (
            <img
              src={DLICOM_MASCOT_URL}
              alt="DlicomApp Mascot"
              referrerPolicy="no-referrer"
              onError={() => setMascotError(true)}
              className="hidden sm:block w-20 h-24 object-contain rounded-xl bg-[#0a1a3d] border border-cyan-400/20 p-1 shrink-0"
            />
          )}
        </div>

        {/* Action Buttons: Dark Navy, Cyan, White */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="sm:col-span-2 min-h-[54px] flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 active:scale-[0.98] text-[#041428] font-display font-extrabold text-lg tracking-wide transition-all cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-white"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>PLAY</span>
          </button>

          <button
            type="button"
            onClick={onOpenLevelSelect}
            className="min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0b1d45] hover:bg-[#122a61] active:scale-[0.98] text-white border border-cyan-400/25 hover:border-cyan-300/55 font-display font-bold text-sm tracking-wide transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <Grid className="w-4 h-4 text-cyan-300" />
            <span>LEVEL SELECT</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0b1d45] hover:bg-[#122a61] active:scale-[0.98] text-white border border-cyan-400/25 hover:border-cyan-300/55 font-display font-bold text-sm tracking-wide transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <Settings className="w-4 h-4 text-cyan-300" />
            <span>SETTINGS</span>
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="sm:col-span-2 min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071534] hover:bg-[#0e2352] active:scale-[0.98] text-white/90 border border-white/15 hover:border-cyan-400/40 font-display font-semibold text-sm tracking-wide transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <BookOpen className="w-4 h-4 text-cyan-300" />
            <span>HOW TO PLAY</span>
          </button>
        </div>
      </div>

      {/* Subtle bottom control hint */}
      <div className="flex items-center justify-between text-xs text-slate-200 pointer-events-none">
        <div className="bg-[#050e24]/88 border border-cyan-400/20 rounded-lg px-3.5 py-1.5">
          Move: Arrow Keys / A-D · Jump & Double Jump: Space / W · Pause: Esc
        </div>
      </div>
    </div>
  );
};
