import React, { useState } from 'react';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#020817]/80">
      <div className="w-full max-w-lg bg-[#06122b] border border-cyan-400/30 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-400/20">
          <div className="flex items-center gap-2.5">
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-cyan-300" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
            <h2 className="font-display font-bold text-xl text-white">Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#0c204a] hover:bg-[#132d63] border border-cyan-400/25 text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 text-cyan-300" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Master Sound ON / OFF */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0a1c40] border border-cyan-400/20">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-cyan-300" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
              <div>
                <div className="text-sm font-semibold text-white">Game Sound</div>
                <div className="text-xs text-slate-300">
                  {settings.soundEnabled ? 'Music, voice & sound effects ON' : 'All game audio muted'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Game Sound"
              aria-checked={settings.soundEnabled}
              onClick={() =>
                onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
              }
              className={`min-w-[68px] h-8 rounded-full transition-colors px-2 flex items-center justify-between text-[11px] font-bold cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-cyan-400 text-[#041428]'
                  : 'bg-[#172c59] text-slate-300'
              }`}
            >
              <span>{settings.soundEnabled ? 'ON' : 'OFF'}</span>
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.soundEnabled ? 'translate-x-0.5' : '-translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Music Volume */}
          <div className={settings.soundEnabled ? '' : 'opacity-50'}>
            <div className="flex items-center justify-between text-sm font-semibold text-white mb-2">
              <span>Adventure Music</span>
              <span className="font-mono-num text-cyan-300">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.musicVolume * 100)}
              onChange={(e) =>
                onUpdateSettings({ ...settings, musicVolume: Number(e.target.value) / 100 })
              }
              className="w-full accent-cyan-400 h-2 bg-[#0d1f47] rounded-lg cursor-pointer"
            />
          </div>

          {/* SFX Volume */}
          <div className={settings.soundEnabled ? '' : 'opacity-50'}>
            <div className="flex items-center justify-between text-sm font-semibold text-white mb-2">
              <span>Sound Effects &amp; Voice</span>
              <span className="font-mono-num text-cyan-300">
                {Math.round(settings.sfxVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(e) =>
                onUpdateSettings({ ...settings, sfxVolume: Number(e.target.value) / 100 })
              }
              className="w-full accent-cyan-400 h-2 bg-[#0d1f47] rounded-lg cursor-pointer"
            />
          </div>

          {/* Touch Controls Mode */}
          <div>
            <div className="text-sm font-semibold text-white mb-2">On-Screen Touch Controls</div>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#0a1c40] rounded-xl border border-cyan-400/20">
              {(['auto', 'always', 'off'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, touchControls: mode })}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    settings.touchControls === mode
                      ? 'bg-cyan-400 text-[#041428]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {mode === 'auto' ? 'Auto' : mode === 'always' ? 'Always On' : 'Off'}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality */}
          <div>
            <div className="text-sm font-semibold text-white mb-2">Graphics Quality</div>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#0a1c40] rounded-xl border border-cyan-400/20">
              {(['high', 'mobile'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, graphicsQuality: q })}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    settings.graphicsQuality === q
                      ? 'bg-cyan-400 text-[#041428]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {q === 'high' ? 'High (Shadows On)' : 'Mobile Performance'}
                </button>
              ))}
            </div>
          </div>

          {/* Unlock All Levels */}
          <div className="flex items-center justify-between pt-2 border-t border-cyan-400/20">
            <div>
              <div className="text-sm font-semibold text-white">Unlock All 10 Levels</div>
              <div className="text-xs text-slate-300">Jump straight to any world in Level Select</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.unlockAllLevels}
              onClick={() =>
                onUpdateSettings({ ...settings, unlockAllLevels: !settings.unlockAllLevels })
              }
              className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                settings.unlockAllLevels ? 'bg-cyan-400' : 'bg-[#172c59]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.unlockAllLevels ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Reset Save Data */}
          <div className="pt-2 border-t border-cyan-400/20">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0c204a] hover:bg-[#132d63] border border-cyan-400/25 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-cyan-300" />
                <span>Reset Saved Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-cyan-400 hover:bg-cyan-300 text-[#041428] text-sm font-bold cursor-pointer transition-colors"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#0c204a] hover:bg-[#132d63] text-white border border-white/15 text-sm font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
