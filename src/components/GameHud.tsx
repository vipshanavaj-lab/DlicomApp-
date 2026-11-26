import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Flag, Heart, Pause, Shield, Volume2, VolumeX, Zap } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { DLICOM_LOGO_URL } from '../game/WorldBuilder';

interface GameHudProps {
  hud: HudSnapshot;
  touchMode: 'auto' | 'always' | 'off';
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPause: () => void;
  onTouchDir: (dir: 'left' | 'right', pressed: boolean) => void;
  onTouchJumpDown: () => void;
  onTouchJumpUp: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  touchMode,
  soundEnabled,
  onToggleSound,
  onPause,
  onTouchDir,
  onTouchJumpDown,
  onTouchJumpUp,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [leftPressed, setLeftPressed] = useState(false);
  const [rightPressed, setRightPressed] = useState(false);
  const [jumpPressed, setJumpPressed] = useState(false);
  const [bannerTriggerId, setBannerTriggerId] = useState(0);
  const lastSeenTriggerRef = useRef(hud.powerUpTriggerId);

  useEffect(() => {
    if (hud.powerUpTriggerId > 0 && hud.powerUpTriggerId !== lastSeenTriggerRef.current) {
      lastSeenTriggerRef.current = hud.powerUpTriggerId;
      setBannerTriggerId(hud.powerUpTriggerId);
      const timer = window.setTimeout(() => {
        setBannerTriggerId((curr) => (curr === hud.powerUpTriggerId ? 0 : curr));
      }, 1800);
      return () => window.clearTimeout(timer);
    }
    if (hud.powerUpTriggerId === 0) {
      lastSeenTriggerRef.current = 0;
      setBannerTriggerId(0);
    }
  }, [hud.powerUpTriggerId]);

  const onTouchDirRef = useRef(onTouchDir);
  const onTouchJumpUpRef = useRef(onTouchJumpUp);
  onTouchDirRef.current = onTouchDir;
  onTouchJumpUpRef.current = onTouchJumpUp;

  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const small = window.innerWidth < 960;
      setIsTouchDevice(coarse || navigator.maxTouchPoints > 0 || small);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    return () => {
      onTouchDirRef.current('left', false);
      onTouchDirRef.current('right', false);
      onTouchJumpUpRef.current();
    };
  }, []);

  const showTouchControls =
    touchMode === 'always' || (touchMode === 'auto' && isTouchDevice);

  const releaseLeft = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setLeftPressed(false);
    onTouchDir('left', false);
  };

  const releaseRight = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setRightPressed(false);
    onTouchDir('right', false);
  };

  const releaseJump = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setJumpPressed(false);
    onTouchJumpUp();
  };

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Top HUD & Upper-Centered Compact Notifications (never covers player or obstacles) */}
      <div className="flex flex-col gap-2 pointer-events-none">
        {/* Top HUD Bar: Dark Navy, Cyan, White */}
        <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Left: Level & Lives Panel */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 bg-[#050e24]/92 border border-cyan-400/25 rounded-xl px-3.5 sm:px-4 py-2 shadow-xl pointer-events-auto">
          <div className="min-w-0">
            <div className="text-[11px] font-mono-num text-cyan-300 leading-tight">
              Level {hud.levelId}/10
              {hud.checkpointReached && (
                <span className="ml-2 inline-flex items-center gap-1 text-white">
                  <Flag className="w-3 h-3 text-cyan-300" />
                  <span>Checkpoint</span>
                </span>
              )}
            </div>
            <div className="font-display font-bold text-xs sm:text-sm text-white truncate max-w-[140px] sm:max-w-[230px]">
              {hud.levelName}
            </div>
          </div>

          <div className="h-6 w-px bg-cyan-400/25 hidden sm:block" />

          {/* Lives */}
          <div className="flex items-center gap-1.5" aria-label={`Lives: ${hud.lives}`}>
            <Heart className="w-4 h-4 text-cyan-300 fill-cyan-300" />
            <span className="font-mono-num font-bold text-sm text-white">
              {hud.lives}
            </span>
          </div>
        </div>

        {/* Right: Coins, Score & Pause */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
          <div className="flex items-center gap-3 sm:gap-4 bg-[#050e24]/92 border border-cyan-400/25 rounded-xl px-3.5 sm:px-4 py-2 shadow-xl">
            {/* Official DlicomApp Logo Coin Counter */}
            <div className="flex items-center gap-1.5">
              {!logoError ? (
                <img
                  src={DLICOM_LOGO_URL}
                  alt="Coins"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-5 h-5 rounded-full object-cover border border-cyan-300"
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-cyan-400 inline-block" />
              )}
              <span className="font-mono-num font-bold text-sm text-white">
                {hud.coins}
                <span className="text-cyan-300/80 text-xs font-normal">/{hud.totalLevelCoins}</span>
              </span>
            </div>

            <div className="h-5 w-px bg-cyan-400/25" />

            {/* Score */}
            <div className="text-right">
              <div className="text-[10px] text-cyan-300 leading-none font-semibold">Score</div>
              <div className="font-mono-num font-bold text-sm sm:text-base text-white leading-tight">
                {hud.score.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSound();
            }}
            aria-label={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
            title={soundEnabled ? 'Sound ON' : 'Sound OFF'}
            className={`min-w-[50px] min-h-[50px] sm:min-w-[52px] sm:min-h-[52px] flex items-center justify-center rounded-2xl border-2 shadow-[0_0_16px_rgba(34,211,238,0.18)] cursor-pointer active:scale-92 transition-all duration-100 focus-visible:outline-2 focus-visible:outline-cyan-300 ${
              soundEnabled
                ? 'bg-gradient-to-b from-[#0b1f4d]/95 to-[#040d24]/95 hover:from-[#122d6e] hover:to-[#07163b] border-cyan-400/50 hover:border-cyan-300/80 text-cyan-300'
                : 'bg-[#050e24]/92 hover:bg-[#0d2250] border-white/25 text-slate-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" /> : <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause Game"
            className="min-w-[50px] min-h-[50px] sm:min-w-[52px] sm:min-h-[52px] flex items-center justify-center rounded-2xl bg-gradient-to-b from-[#0b1f4d]/95 to-[#040d24]/95 hover:from-[#122d6e] hover:to-[#07163b] border-2 border-cyan-400/50 hover:border-cyan-300/80 text-white shadow-[0_0_16px_rgba(34,211,238,0.18)] cursor-pointer active:scale-92 transition-all duration-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <Pause className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-300" />
          </button>
        </div>
        </div>

        {/* Upper-Centered Notification Stack (Boss HP, 8s Power Countdown, Compact POWER ACTIVATED, LEVEL COMPLETED) */}
        <div className="flex flex-col items-center justify-start pointer-events-none gap-2">
          {hud.boss && !hud.boss.defeated && (
            <div className="w-60 sm:w-80 bg-[#050e24]/92 border border-cyan-400/45 rounded-xl px-4 py-2 shadow-xl">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-display font-extrabold tracking-wider text-white uppercase">
                  {hud.boss.name}
                </span>
                <span className="font-mono-num font-bold text-cyan-300">
                  {hud.boss.hp}/{hud.boss.maxHp}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#0d1f47] overflow-hidden border border-cyan-400/20">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-cyan-400 to-white transition-all duration-150"
                  style={{ width: `${Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100))}%` }}
                />
              </div>
            </div>
          )}

          {hud.powerUpTimeLeft > 0 && (
            <div className="bg-[#050e24]/92 border border-cyan-300/50 rounded-xl px-3.5 py-1.5 shadow-lg flex items-center gap-2.5">
              {!logoError ? (
                <img
                  src={DLICOM_LOGO_URL}
                  alt="DlicomApp Power"
                  onError={() => setLogoError(true)}
                  className="w-5 h-5 rounded-md object-cover border border-cyan-300/80 shrink-0"
                />
              ) : (
                <Shield className="w-4 h-4 text-cyan-300 fill-cyan-300/30 shrink-0" />
              )}
              <span className="font-display font-bold text-[11px] sm:text-xs tracking-wider text-white uppercase">
                Invincible
              </span>
              <div className="w-20 sm:w-28 h-2 rounded-full bg-[#0d1f47] overflow-hidden border border-purple-400/25">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-300 transition-all duration-75"
                  style={{ width: `${Math.min(100, (hud.powerUpTimeLeft / 8.0) * 100)}%` }}
                />
              </div>
              <span className="font-mono-num font-bold text-xs sm:text-sm text-cyan-300 w-9 text-right">
                {hud.powerUpTimeLeft.toFixed(1)}s
              </span>
            </div>
          )}

          <AnimatePresence>
            {bannerTriggerId > 0 && (
              <motion.div
                key={`power-${bannerTriggerId}`}
                initial={{ opacity: 0, y: -10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.94 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#061535]/95 via-[#0b1f4d]/95 to-[#1a1046]/95 border border-cyan-300/65 shadow-[0_6px_22px_rgba(34,211,238,0.28)] select-none"
              >
                {!logoError ? (
                  <img
                    src={DLICOM_LOGO_URL}
                    alt="DlicomApp"
                    onError={() => setLogoError(true)}
                    className="w-7 h-7 rounded-lg object-cover border border-cyan-300/80 shadow shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 via-cyan-400 to-purple-500 flex items-center justify-center border border-white/60 shrink-0">
                    <Zap className="w-4 h-4 text-white fill-white" />
                  </div>
                )}
                <div className="text-left leading-tight">
                  <div className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-white">
                    POWER ACTIVATED
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-cyan-300">
                    8s Invincibility
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {hud.levelCompleted && (
              <motion.div
                key={`level-complete-${hud.levelId}`}
                initial={{ opacity: 0, y: -10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#061535]/95 via-[#0b1f4d]/95 to-[#1a1046]/95 border border-cyan-300/70 shadow-[0_6px_24px_rgba(34,211,238,0.3)] select-none"
              >
                <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />
                <div className="text-left leading-tight">
                  <div className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-white">
                    LEVEL COMPLETED
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-cyan-300">
                    Level {hud.levelId} Cleared
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Mobile Touch Controls — Ergonomic Thumb-Sized Gaming Pads */}
      {showTouchControls && (
        <div className="flex items-end justify-between gap-3 px-0.5 sm:px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
          {/* Left / Right D-Pad (80–90px responsive, generous spacing) */}
          <div className="flex items-center gap-4 sm:gap-5 pointer-events-auto">
            <button
              type="button"
              aria-label="Move Left"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                setLeftPressed(true);
                onTouchDir('left', true);
              }}
              onPointerUp={releaseLeft}
              onPointerCancel={releaseLeft}
              onLostPointerCapture={() => {
                setLeftPressed(false);
                onTouchDir('left', false);
              }}
              className={`touch-control-btn w-[clamp(78px,21.5vw,90px)] h-[clamp(78px,21.5vw,90px)] rounded-[22px] border-2 flex items-center justify-center transition-all duration-100 ease-out cursor-pointer ${
                leftPressed
                  ? 'bg-gradient-to-b from-cyan-300 to-sky-400 text-[#031226] border-white scale-92 translate-y-0.5 shadow-[0_0_28px_rgba(34,211,238,0.72)]'
                  : 'bg-gradient-to-b from-[#0b2050]/92 to-[#040d24]/95 text-white border-cyan-400/55 shadow-[0_8px_22px_rgba(2,8,23,0.75),0_0_18px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.18)]'
              }`}
            >
              <ArrowLeft className="w-10 h-10 sm:w-11 sm:h-11 stroke-[2.9]" />
            </button>

            <button
              type="button"
              aria-label="Move Right"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                setRightPressed(true);
                onTouchDir('right', true);
              }}
              onPointerUp={releaseRight}
              onPointerCancel={releaseRight}
              onLostPointerCapture={() => {
                setRightPressed(false);
                onTouchDir('right', false);
              }}
              className={`touch-control-btn w-[clamp(78px,21.5vw,90px)] h-[clamp(78px,21.5vw,90px)] rounded-[22px] border-2 flex items-center justify-center transition-all duration-100 ease-out cursor-pointer ${
                rightPressed
                  ? 'bg-gradient-to-b from-cyan-300 to-sky-400 text-[#031226] border-white scale-92 translate-y-0.5 shadow-[0_0_28px_rgba(34,211,238,0.72)]'
                  : 'bg-gradient-to-b from-[#0b2050]/92 to-[#040d24]/95 text-white border-cyan-400/55 shadow-[0_8px_22px_rgba(2,8,23,0.75),0_0_18px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.18)]'
              }`}
            >
              <ArrowRight className="w-10 h-10 sm:w-11 sm:h-11 stroke-[2.9]" />
            </button>
          </div>

          {/* Jump / Double Jump Button (95–110px responsive, high-visibility gaming pad) */}
          <div className="pointer-events-auto">
            <button
              type="button"
              aria-label="Jump"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                setJumpPressed(true);
                onTouchJumpDown();
              }}
              onPointerUp={releaseJump}
              onPointerCancel={releaseJump}
              onLostPointerCapture={() => {
                setJumpPressed(false);
                onTouchJumpUp();
              }}
              className={`touch-control-btn w-[clamp(95px,25.5vw,110px)] h-[clamp(95px,25.5vw,110px)] rounded-[28px] border-2 flex flex-col items-center justify-center gap-0.5 transition-all duration-100 ease-out cursor-pointer ${
                jumpPressed
                  ? 'bg-gradient-to-b from-white to-cyan-200 text-[#031226] border-cyan-100 scale-92 translate-y-0.5 shadow-[0_0_36px_rgba(255,255,255,0.85)]'
                  : 'bg-gradient-to-b from-cyan-300 via-cyan-400 to-sky-500 text-[#031226] border-white/85 shadow-[0_10px_26px_rgba(2,8,23,0.75),0_0_26px_rgba(34,211,238,0.48),inset_0_2px_0_rgba(255,255,255,0.65)]'
              }`}
            >
              <ArrowUp className="w-10 h-10 sm:w-11 sm:h-11 stroke-[3.1]" />
              <span className="font-display font-black text-xs sm:text-sm tracking-wider leading-none">
                JUMP
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
