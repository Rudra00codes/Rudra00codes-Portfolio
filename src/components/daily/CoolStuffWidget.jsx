import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Terminal } from 'lucide-react';
import Panel from '../layout/Panel.jsx';
import FaultyTerminal from '../ui/faultyTerminal';
import { useIsDark } from '../../hooks/useIsDark.js';

/**
 * Interactive bento card replacing the legacy NASA widget with a live
 * FaultyTerminal phosphor/ink canvas and playful "cooL stuFF!!" card face.
 */
const CoolStuffWidget = ({ onClick, isOverlay = false, isPaused = false }) => {
  const isDark = useIsDark();

  const handleKeyDown = (e) => {
    if (isOverlay || !onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <Panel
      as={motion.div}
      role={isOverlay ? undefined : 'button'}
      tabIndex={isOverlay ? undefined : 0}
      aria-label={isOverlay ? undefined : 'Enter Cool Stuff'}
      whileHover={isOverlay ? undefined : { scale: 1.02 }}
      whileTap={isOverlay ? undefined : { scale: 0.98 }}
      onClick={isOverlay ? undefined : onClick}
      onKeyDown={handleKeyDown}
      className="panel-double flex-1 min-h-[16rem] sm:min-h-0 relative overflow-hidden group !p-0 text-left cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/70 dark:focus-visible:ring-[#A7EF9E]/70"
    >
      {/* Solid adaptive CRT/paper backdrop underneath the transparent WebGL canvas */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#f6faf6] dark:bg-[#080a08] transition-colors duration-300"
      />

      {/* Live FaultyTerminal effect across the card face */}
      <div className="absolute inset-0" aria-hidden="true">
        <FaultyTerminal
          tint="#A7EF9E"
          glyphs="dots"
          scale={1.5}
          digitSize={1.2}
          timeScale={0.5}
          brightness={0.75}
          glow={0.5}
          persistence={0.5}
          mouseStrength={0.5}
          mouseGlow={0.6}
          curvature={0.1}
          vignette={0.25}
          clickEffect="glitch"
          lightMode={!isDark}
          pause={isOverlay || isPaused}
          pageLoadAnimation={!isOverlay}
          mouseReact={!isOverlay}
        />
      </div>

      {/* Subtle bottom scrim so foreground typography stays crisp over lit glyphs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/95 via-white/55 to-transparent dark:from-[#060806]/95 dark:via-[#060806]/50 dark:to-transparent transition-colors duration-300"
      />

      {/* Card face content */}
      <div className="relative z-10 h-full min-h-[16rem] sm:min-h-0 p-5 flex flex-col justify-between pointer-events-none">
        {/* Top-left frosted badge */}
        <div className="w-9 h-9 rounded-xl bg-black/[0.06] dark:bg-white/10 border border-black/10 dark:border-white/15 backdrop-blur-md flex items-center justify-center text-emerald-700 dark:text-[#A7EF9E] shadow-sm transition-transform duration-300 group-hover:scale-105">
          <Terminal size={17} strokeWidth={2.2} />
        </div>

        {/* Bottom playful title + quirky entry prompt */}
        <div>
          <h3 className="text-2xl sm:text-[1.75rem] font-black tracking-tight leading-[0.98] text-neutral-950 dark:text-white">
            cooL stuFF!!
          </h3>
          <p className="mt-2 text-xs sm:text-[13px] font-medium leading-snug text-neutral-600 dark:text-neutral-300/90 max-w-[24ch]">
            Side quests &amp; weird builds live inside.{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-[#A7EF9E]">
              Click to enter
              <ArrowRight
                size={13}
                className="inline transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </p>
        </div>
      </div>
    </Panel>
  );
};

export default CoolStuffWidget;
