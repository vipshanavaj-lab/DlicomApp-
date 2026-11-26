import React from 'react';
import { BookOpen, Flag, Gamepad2, Keyboard, Sparkles, X } from 'lucide-react';
import { DLICOM_LOGO_URL } from '../game/WorldBuilder';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#020817]/80">
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col bg-[#06122b] border border-cyan-400/30 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-400/20">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-300" />
            <h2 className="font-display font-bold text-xl text-white">How To Play</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#0c204a] hover:bg-[#132d63] border border-cyan-400/25 text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 text-cyan-300" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-200 leading-relaxed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-[#0a1c40] border border-cyan-400/20">
              <div className="flex items-center gap-2 font-display font-bold text-white mb-2">
                <Keyboard className="w-4 h-4 text-cyan-300" />
                <span>Keyboard Controls</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li>Move Left / Right: Arrow Keys or A / D</li>
                <li>Jump & Double Jump: Spacebar, W, or Up Arrow</li>
                <li>Pause Game: Escape or P</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#0a1c40] border border-cyan-400/20">
              <div className="flex items-center gap-2 font-display font-bold text-white mb-2">
                <Gamepad2 className="w-4 h-4 text-cyan-300" />
                <span>Android & Touch</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li>Hold Left / Right pads on the bottom-left</li>
                <li>Tap Jump on the bottom-right (tap again mid-air to double jump)</li>
                <li>Multi-touch supported for running while jumping</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <img
                src={DLICOM_LOGO_URL}
                alt="DlicomApp Coin"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-cyan-400/35"
              />
              <div>
                <div className="font-semibold text-white">Collect DlicomApp Coins & Secret Medallions</div>
                <div className="text-xs text-slate-300">
                  Gather spinning golden DlicomApp logo coins and explore high clouds or hidden ledges for
                  cyan bonus medallions worth 5 coins and 500 points.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <div className="font-semibold text-white">Stomp Enemies, Bosses & Hit Reward Blocks</div>
                <div className="text-xs text-slate-300">
                  Leap onto walkers, flyers, chasers, guards, and boss weak spots to deal damage!
                  Bump blue & purple ? blocks from underneath for coins, extra lives, or the 8-second DlicomApp Power-Up!
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
                <Flag className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <div className="font-semibold text-white">Checkpoints & Finish Flag</div>
                <div className="text-xs text-slate-300">
                  Pass midway checkpoints to save your respawn spot, dodge spikes and arcane traps,
                  and reach the finish flag to unlock the next world.
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-[#041428] font-display font-bold text-sm cursor-pointer transition-all"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
