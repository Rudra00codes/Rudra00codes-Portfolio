import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { createDinoEngine } from './dinoEngine.js';
import { useIsDark } from '../../../hooks/useIsDark.js';

/**
 * Lazy-loaded Chrome Dino runner modal.
 * React manages only modal lifecycle, high-level phase ('ready' | 'running' | 'gameover'),
 * and high-score display; the 60fps loop runs inside dinoEngine.js.
 */
const DinoGameModal = ({ onClose }) => {
  const isDark = useIsDark();
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const dialogRef = useRef(null);

  const [gamePhase, setGamePhase] = useState('ready');
  const [hiScore, setHiScore] = useState(0);

  // Initialize Canvas engine strictly on modal mount; clean up on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const engine = createDinoEngine(canvas, {
      isDark,
      onPhaseChange: setGamePhase,
      onScoreMeta: ({ hiScore: best }) => {
        if (typeof best === 'number') setHiScore(best);
      },
    });
    engineRef.current = engine;

    const raf = requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      engine.destroy();
      engineRef.current = null;
    };
  }, []); // mount-only; theme updates synced separately below

  // Keep canvas palette synced if theme changes while open
  useEffect(() => {
    engineRef.current?.setDark(isDark);
  }, [isDark]);

  // Keyboard controls & Escape dismissal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        e.stopPropagation();
        engineRef.current?.jump();
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        e.stopPropagation();
        engineRef.current?.setDuck(true);
      }
    };

    const onKeyUp = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        engineRef.current?.setDuck(false);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [onClose]);

  const handleCanvasPointerDown = (e) => {
    e.preventDefault();
    engineRef.current?.jump();
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dino-modal-title"
        tabIndex={-1}
        data-dino-phase={gamePhase}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-black/15 dark:border-white/15 bg-[#f7f7f7] dark:bg-[#141514] text-neutral-900 dark:text-neutral-100 shadow-2xl overflow-hidden outline-none"
      >
        {/* Top Retro Chrome Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <h3
              id="dino-modal-title"
              className="text-xs font-mono uppercase tracking-widest text-neutral-700 dark:text-neutral-300 truncate"
            >
              NO INTERNET // CHROME://DINO
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {gamePhase === 'gameover' && (
              <button
                type="button"
                onClick={() => engineRef.current?.restart()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-neutral-900 text-white dark:bg-[#A7EF9E] dark:text-neutral-950 font-bold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw size={12} />
                Retry
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Reconnect cable and close game"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Plug In
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Canvas Viewport */}
        <div className="p-3 sm:p-5">
          <div className="relative rounded-xl border border-black/10 dark:border-white/10 overflow-hidden bg-[#f7f7f7] dark:bg-[#141514]">
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              aria-label="Dino runner game canvas. Press Space or Up Arrow to jump, Down Arrow to duck."
              className="block w-full aspect-[720/220] touch-none cursor-pointer select-none"
            />
          </div>

          {/* Controls Hint + Mobile Touch Buttons */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
              <span>[SPACE / ↑] jump</span>
              <span className="mx-2 opacity-40">·</span>
              <span>[↓] duck</span>
              <span className="mx-2 opacity-40">·</span>
              <span>[ESC] reconnect</span>
              {hiScore > 0 && (
                <>
                  <span className="mx-2 opacity-40">·</span>
                  <span className="text-neutral-700 dark:text-[#A7EF9E]">
                    HI {String(hiScore).padStart(5, '0')}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  engineRef.current?.setDuck(true);
                }}
                onPointerUp={() => engineRef.current?.setDuck(false)}
                onPointerCancel={() => engineRef.current?.setDuck(false)}
                onPointerLeave={() => engineRef.current?.setDuck(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 active:scale-95"
              >
                DUCK
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  engineRef.current?.jump();
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-neutral-900 text-white dark:bg-[#A7EF9E] dark:text-neutral-950 active:scale-95"
              >
                JUMP
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DinoGameModal;
