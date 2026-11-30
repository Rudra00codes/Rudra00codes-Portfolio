import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import TurntableCard from './coolstuff/TurntableCard.jsx';
import HolopinCard from './coolstuff/HolopinCard.jsx';
import SocialAccountRow from './coolstuff/SocialAccountRow.jsx';
import MicroBuildsCard from './coolstuff/MicroBuildsCard.jsx';
import WeirdBuildCta from './coolstuff/WeirdBuildCta.jsx';
import { useEffect } from 'react';

/**
 * Full-screen bento overlay modal opened from CoolStuffWidget.
 */
export const CoolStuffModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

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
          <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 min-h-screen flex flex-col justify-center">
            {/* Top Terminal Chrome Bar */}
            <header className="flex items-center justify-between gap-4 pb-3.5 mb-3.5 border-b border-black/10 dark:border-white/10">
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
                <div className="relative rounded-2xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-white/[0.03] p-6 sm:p-7 flex flex-col justify-between min-h-[13.5rem] overflow-hidden shadow-sm">
                  {/* Lightweight CSS dot texture (zero WebGL overhead) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] dark:bg-[radial-gradient(#A7EF9E_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_left,black_10%,transparent_75%)]"
                  />

                  <div className="relative z-10">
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

                  <p className="relative z-10 mt-6 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 font-medium max-w-md">
                    Signals from the bits of the internet that make the work mine.
                  </p>
                </div>

                {/* Right Column Stack: Turntable + Holopin Badges */}
                <div className="flex flex-col gap-3 justify-between">
                  <TurntableCard />
                  <HolopinCard />
                </div>
              </div>

              {/* Single-Row Two-Column Social Accounts */}
              <div className="grid gap-3 md:grid-cols-2">
                <SocialAccountRow
                  sectionLabel="Art Acc"
                  handle="@passionate_pencil_00"
                  subtitle="sketches & colour"
                  href="https://www.instagram.com/passionate_pencil_00/"
                />

                <SocialAccountRow
                  sectionLabel="Photo Acc"
                  handle="@littlethingsarchive01"
                  subtitle="frames & streets"
                  href="https://www.instagram.com/littlethingsarchive01/"
                />
              </div>

              <MicroBuildsCard />

              <WeirdBuildCta />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CoolStuffModal;
