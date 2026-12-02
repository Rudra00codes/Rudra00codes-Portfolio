import React, { useCallback, useEffect, useRef, useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import PixelTrail from '../ui/pixel-trail';
import { useIsDark } from '../../hooks/useIsDark.js';
import TurntableCard from './coolstuff/TurntableCard.jsx';
import HolopinCard from './coolstuff/HolopinCard.jsx';
import SocialAccountRow from './coolstuff/SocialAccountRow.jsx';
import MicroBuildsCard from './coolstuff/MicroBuildsCard.jsx';
import WeirdBuildCta from './coolstuff/WeirdBuildCta.jsx';
import RetroComputer from './coolstuff/RetroComputer.jsx';
import RetroAlertDialog from './coolstuff/RetroAlertDialog.jsx';

const DinoGameModal = lazy(() => import('./coolstuff/DinoGameModal.jsx'));

/**
 * Full-screen bento overlay modal opened from CoolStuffWidget.
 */
export const CoolStuffModal = ({ isOpen, onClose }) => {
  const isDark = useIsDark();
  // 'connected' | 'disconnecting' | 'alert' | 'playing' | 'reconnecting'
  const [eggPhase, setEggPhase] = useState('connected');
  const eggPhaseRef = useRef(eggPhase);
  eggPhaseRef.current = eggPhase;
  const timerRef = useRef(null);

  const clearEggTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const getDelay = useCallback((ms) => {
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    return reduced ? 40 : ms;
  }, []);

  const handleUnplugComputer = useCallback(() => {
    if (eggPhaseRef.current !== 'connected') return;
    clearEggTimer();
    setEggPhase('disconnecting');
    // Allow the 480ms cable-pull animation & offline screen reaction to play out before alerting
    timerRef.current = window.setTimeout(() => {
      setEggPhase('alert');
    }, getDelay(1200));
  }, [clearEggTimer, getDelay]);

  const handleReconnect = useCallback(() => {
    clearEggTimer();
    setEggPhase('reconnecting');
    timerRef.current = window.setTimeout(() => {
      setEggPhase('connected');
    }, getDelay(480));
  }, [clearEggTimer, getDelay]);

  const handleLaunchGame = useCallback(() => {
    clearEggTimer();
    setEggPhase('playing');
  }, [clearEggTimer]);

  useEffect(() => () => clearEggTimer(), [clearEggTimer]);

  useEffect(() => {
    if (!isOpen) {
      clearEggTimer();
      setEggPhase('connected');
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && eggPhaseRef.current === 'connected') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, clearEggTimer]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cool-stuff-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] bg-[#f4f5f0] dark:bg-[#0d0e0d] text-neutral-950 dark:text-white overflow-y-auto overflow-x-hidden"
        >
          {/* Background pixelated cursor trail (sits below all widgets so cards capture pointer events) */}
          <PixelTrail
            pixelSize={36}
            pixelColor={isDark ? 'rgba(238, 236, 184, 0.688)' : 'rgba(246, 178, 42, 0.768)'}
            fadeDuration={550}
            className="z-0"
            pixelClassName="rounded-[4px]"
          />

          <div className="relative z-10 pointer-events-none w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 min-h-screen flex flex-col justify-center">
            {/* Top Terminal Chrome Bar */}
            <header className="pointer-events-auto flex items-center justify-between gap-4 pb-3.5 mb-3.5 border-b border-black/10 dark:border-white/10">
              <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#A7EF9E] animate-pulse" />
                ~/RUDRA/COOL-STUFF
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Cool Stuff modal"
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                ESC TO EXIT
                <X size={15} />
              </button>
            </header>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              {/* Top 2-Column Bento Section */}
              <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr] items-stretch">
                {/* Left Hero Card */}
                <div className="pointer-events-auto relative rounded-2xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-white/[0.03] p-6 sm:p-7 flex flex-col justify-between min-h-[13.5rem] overflow-hidden shadow-sm">
                  {/* Lightweight CSS dot texture (zero WebGL overhead) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] dark:bg-[radial-gradient(#A7EF9E_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_left,black_10%,transparent_75%)]"
                  />

                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 h-full">
                    <div className="flex flex-col justify-between h-full">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                          Unlocked // Personal Cache
                        </span>

                        <h2
                          id="cool-stuff-modal-title"
                          className="mt-4 text-5xl sm:text-6xl font-black tracking-tighter leading-[0.9] text-neutral-950 dark:text-white"
                        >
                          c00L
                          <br />
                          stuFF!!
                        </h2>
                      </div>

                      <p className="mt-6 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 font-medium max-w-xs">
                        Signals from the bits of the internet that make the work mine.
                      </p>
                    </div>

                    <div className="shrink-0 self-end">
                      <RetroComputer
                        connectionState={eggPhase}
                        onTrigger={handleUnplugComputer}
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column Stack: Turntable + Holopin Badges */}
                <div className="flex flex-col gap-3 justify-between">
                  <div className="pointer-events-auto">
                    <TurntableCard />
                  </div>
                  <div className="pointer-events-auto">
                    <HolopinCard />
                  </div>
                </div>
              </div>

              {/* Single-Row Two-Column Social Accounts */}
              <div className="grid gap-3 md:grid-cols-2">
                <div className="pointer-events-auto">
                  <SocialAccountRow
                    sectionLabel="Art Acc"
                    handle="@passionate_pencil_00"
                    subtitle="sketches & colour"
                    href="https://www.instagram.com/passionate_pencil_00/"
                  />
                </div>

                <div className="pointer-events-auto">
                  <SocialAccountRow
                    sectionLabel="Photo Acc"
                    handle="@littlethingsarchive01"
                    subtitle="frames & streets"
                    href="https://www.instagram.com/littlethingsarchive01/"
                  />
                </div>
              </div>

              <div className="pointer-events-auto">
                <MicroBuildsCard />
              </div>

              <div className="pointer-events-auto">
                <WeirdBuildCta />
              </div>
            </motion.div>
          </div>

          <RetroAlertDialog
            isOpen={eggPhase === 'alert'}
            onConfirm={handleLaunchGame}
            onCancel={handleReconnect}
          />

          {eggPhase === 'playing' && (
            <Suspense fallback={null}>
              <DinoGameModal onClose={handleReconnect} />
            </Suspense>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CoolStuffModal;
