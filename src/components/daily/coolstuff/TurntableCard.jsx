import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Disc3 } from 'lucide-react';
import { createTurntableAudio } from './turntableAudio.js';

const RPM_33 = 100 / 3; // 33⅓ RPM on a real deck
const RPM_45 = 45;
const PITCH_MIN = -8;
const PITCH_MAX = 8;
const PITCH_TICKS = 33;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const getPointerAngleDeg = (el, clientX, clientY) => {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
};

/**
 * Interactive vinyl turntable with drop-in tonearm, inertia spin-up/coast-down,
 * pointer grab-to-scratch, keyboard controls, 33⅓/45 RPM switch, pitch fader,
 * and live speed readout.
 */
const TurntableCard = () => {
  const [armDropped, setArmDropped] = useState(false);
  const [baseMode, setBaseMode] = useState(33);
  const [pitch, setPitch] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const [statusLabel, setStatusLabel] = useState('Idle');

  const discRef = useRef(null);
  const rpmTextRef = useRef(null);
  const audioRef = useRef(null);

  // Mutable physics state inside rAF so spinning at 60fps triggers zero React re-renders
  const physicsRef = useRef({
    angle: 0,
    rpm: 0,
    armDropped: false,
    baseMode: 33,
    pitch: 0,
    scratching: false,
    lastPointerAngle: 0,
    scratchRpm: 0,
    lastMoveTime: 0,
    rafId: 0,
    lastFrameTime: 0,
    lastStatus: 'Idle',
  });

  const wakeLoop = useCallback(() => {
    const p = physicsRef.current;
    if (p.rafId) return;
    p.lastFrameTime = 0;

    const step = (now) => {
      p.rafId = 0;
      const dt = p.lastFrameTime ? clamp((now - p.lastFrameTime) / 1000, 0.001, 0.05) : 1 / 60;
      p.lastFrameTime = now;

      const nominal = p.baseMode === 33 ? RPM_33 : RPM_45;
      const targetRpm = p.armDropped ? nominal * (1 + p.pitch / 100) : 0;

      if (p.scratching) {
        // Decay scratch velocity toward 0 if pointer stops moving while holding the disc
        const idleMs = now - p.lastMoveTime;
        if (idleMs > 40) {
          p.scratchRpm *= Math.exp(-dt / 0.06);
        }
        p.rpm += (p.scratchRpm - p.rpm) * (1 - Math.exp(-dt / 0.035));
      } else {
        // Spin up over ~1s (tau=0.22s -> ~99% at 1s), coast down smoothly on lift (tau=0.45s)
        const tau = p.armDropped ? 0.22 : 0.45;
        p.rpm += (targetRpm - p.rpm) * (1 - Math.exp(-dt / tau));
        if (!p.armDropped && Math.abs(p.rpm) < 0.04) {
          p.rpm = 0;
        }
        p.angle = (p.angle + (p.rpm / 60) * 360 * dt) % 360;
      }

      if (discRef.current) {
        discRef.current.style.transform = `rotate3d(0, 0, 1, ${p.angle.toFixed(2)}deg)`;
      }
      if (rpmTextRef.current) {
        const displayRpm = Math.abs(p.rpm) < 0.05 ? 0 : p.rpm;
        rpmTextRef.current.textContent = displayRpm.toFixed(1);
      }

      audioRef.current?.update(p.rpm, p.armDropped || p.scratching);

      const nextStatus = p.scratching
        ? 'Scratching'
        : p.armDropped
          ? 'Playing'
          : Math.abs(p.rpm) >= 0.1
            ? 'Coasting'
            : 'Idle';
      if (nextStatus !== p.lastStatus) {
        p.lastStatus = nextStatus;
        setStatusLabel(nextStatus);
      }

      const keepRunning = p.armDropped || p.scratching || Math.abs(p.rpm) >= 0.04;
      if (keepRunning) {
        p.rafId = requestAnimationFrame(step);
      }
    };

    p.rafId = requestAnimationFrame(step);
  }, []);

  // Sync React controls to physics ref and wake loop
  useEffect(() => {
    const p = physicsRef.current;
    p.armDropped = armDropped;
    p.baseMode = baseMode;
    p.pitch = pitch;
    wakeLoop();
  }, [armDropped, baseMode, pitch, wakeLoop]);

  // Create/clean up audio & rAF on mount/unmount
  useEffect(() => {
    audioRef.current = createTurntableAudio();
    return () => {
      if (physicsRef.current.rafId) {
        cancelAnimationFrame(physicsRef.current.rafId);
      }
      audioRef.current?.destroy();
    };
  }, []);

  const toggleArm = useCallback(() => {
    setArmDropped((prev) => !prev);
  }, []);

  const handleDiscPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const el = e.currentTarget;
    el.focus();
    el.setPointerCapture(e.pointerId);

    const p = physicsRef.current;
    p.scratching = true;
    p.scratchRpm = 0;
    p.lastPointerAngle = getPointerAngleDeg(el, e.clientX, e.clientY);
    p.lastMoveTime = performance.now();
    setIsScratching(true);
    wakeLoop();
  };

  const handleDiscPointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.scratching) return;

    const now = performance.now();
    const nextAngle = getPointerAngleDeg(e.currentTarget, e.clientX, e.clientY);
    const deltaDeg = ((nextAngle - p.lastPointerAngle + 540) % 360) - 180;
    p.lastPointerAngle = nextAngle;

    p.angle = (p.angle + deltaDeg) % 360;
    const dtSec = Math.max((now - p.lastMoveTime) / 1000, 0.004);
    p.lastMoveTime = now;

    const instantRpm = clamp((deltaDeg / 360) / (dtSec / 60), -150, 150);
    p.scratchRpm = p.scratchRpm * 0.45 + instantRpm * 0.55;

    if (discRef.current) {
      discRef.current.style.transform = `rotate3d(0, 0, 1, ${p.angle.toFixed(2)}deg)`;
    }
  };

  const endScratch = (e) => {
    const p = physicsRef.current;
    if (!p.scratching) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    p.scratching = false;
    p.scratchRpm = 0;
    setIsScratching(false);
    wakeLoop();
  };

  const handleDiscKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleArm();
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
      const p = physicsRef.current;
      p.angle = (p.angle + dir * 20) % 360;
      p.rpm = clamp(p.rpm + dir * 28, -120, 120);
      if (discRef.current) {
        discRef.current.style.transform = `rotate3d(0, 0, 1, ${p.angle.toFixed(2)}deg)`;
      }
      wakeLoop();
    }
  };

  const pitchPercent = ((pitch - PITCH_MIN) / (PITCH_MAX - PITCH_MIN)) * 100;
  const formattedPitch = `${pitch > 0 ? '+' : ''}${pitch.toFixed(1)}%`;

  return (
    <div
      className="relative rounded-2xl border border-black/15 dark:border-white/[0.08] bg-[#141312] text-white p-4 sm:p-5 shadow-lg overflow-hidden select-none"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 90% 45% at 50% 108%, rgba(232, 83, 37, 0.16), transparent 70%)',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#e85325] text-[#141312] flex items-center justify-center">
            <Disc3 size={12} strokeWidth={2.5} />
          </span>
          <span className="text-sm font-semibold tracking-tight text-neutral-100">
            Turntable
          </span>
        </div>

        <button
          type="button"
          onClick={toggleArm}
          aria-pressed={armDropped}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
            armDropped
              ? 'bg-[#e85325]/15 border-[#e85325]/45 text-[#f47449]'
              : 'bg-white/[0.05] border-white/10 text-neutral-400 hover:text-neutral-200'
          }`}
        >
          {statusLabel}
        </button>
      </div>

      {/* Platter Bay */}
      <div className="relative rounded-xl bg-[#222222] border border-white/[0.06] py-3.5 px-4 flex items-center justify-center overflow-hidden">
        {/* Centered Platter + Tonearm Stage so arm alignment stays exact at all widths */}
        <div className="relative w-[216px] h-[164px] flex items-center">
          {/* Focusable Vinyl Disc */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Vinyl record. Drag to scratch, arrow keys to nudge, Space or Enter to toggle tonearm"
            aria-valuetext={`${statusLabel} at ${baseMode === 33 ? '33.3' : '45.0'} RPM mode`}
            onPointerDown={handleDiscPointerDown}
            onPointerMove={handleDiscPointerMove}
            onPointerUp={endScratch}
            onPointerCancel={endScratch}
            onKeyDown={handleDiscKeyDown}
            className={`relative w-40 h-40 rounded-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#e85325] ${
              isScratching ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Rotating Vinyl + Label */}
            <div
              ref={discRef}
              className="w-full h-full rounded-full shadow-[0_12px_28px_rgba(0,0,0,0.75)] flex items-center justify-center will-change-transform"
              style={{
                background:
                  'repeating-radial-gradient(circle at center, #0c0c0c 0px, #0c0c0c 2px, #161616 3px, #0b0b0b 4px)',
              }}
            >
              {/* Outer groove ring */}
              <span className="pointer-events-none absolute inset-1.5 rounded-full border border-white/[0.06]" />

              {/* Burnt-Orange Center Label */}
              <div className="w-[36%] h-[36%] rounded-full bg-[#e85325] shadow-inner relative flex items-center justify-center">
                <span className="absolute top-1.5 text-[7px] font-black tracking-widest text-white/95 uppercase">
                  SIDE A
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#0d0d0d] ring-1 ring-black/40" />
                <span className="absolute bottom-1.5 text-[6px] font-mono font-bold tracking-wider text-white/85">
                  {baseMode} RPM
                </span>
              </div>
            </div>

            {/* Stationary Specular Vinyl Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full opacity-25"
              style={{
                background:
                  'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,0.45) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.3) 210deg, transparent 245deg)',
              }}
            />
          </div>

          {/* Drop-in Tonearm */}
          <button
            type="button"
            onClick={toggleArm}
            aria-label={armDropped ? 'Lift tonearm' : 'Drop tonearm onto record'}
            className="absolute top-1 right-0 w-24 h-36 cursor-pointer focus:outline-none group/arm"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <svg
              viewBox="0 0 100 140"
              className="w-full h-full overflow-visible"
              aria-hidden="true"
            >
              {/* Rotating Tonearm Assembly around pivot (76, 18) */}
              <g
                style={{
                  transformOrigin: '76px 18px',
                  transform: armDropped ? 'rotate(0deg)' : 'rotate(-26deg)',
                  transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Arm Tube */}
                <path
                  d="M76 18 L50 86 L24 100"
                  fill="none"
                  stroke="#d6d4ce"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Headshell / Cartridge */}
                <rect
                  x="13"
                  y="94"
                  width="14"
                  height="18"
                  rx="3.5"
                  transform="rotate(34 20 103)"
                  fill="#eae8e3"
                  className="transition-colors group-hover/arm:fill-white"
                />
              </g>

              {/* Pivot Base */}
              <circle
                cx="76"
                cy="18"
                r="11"
                fill="#2a2c30"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1.2"
              />
              <circle cx="76" cy="18" r="4.2" fill="#e85325" />
            </svg>
          </button>
        </div>
      </div>

      {/* Live Speed Readout + 33/45 Toggle */}
      <div className="mt-3.5 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span
            ref={rpmTextRef}
            className="text-3xl sm:text-[2rem] font-bold tracking-tight tabular-nums leading-none text-white"
          >
            0.0
          </span>
          <span className="text-xs font-medium text-neutral-400">rpm</span>
        </div>

        <div
          role="group"
          aria-label="Platter speed selector"
          className="inline-flex items-center rounded-full bg-white/[0.04] border border-white/[0.08] p-0.5"
        >
          {[33, 45].map((speed) => (
            <button
              key={speed}
              type="button"
              onClick={() => setBaseMode(speed)}
              aria-pressed={baseMode === speed}
              className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                baseMode === speed
                  ? 'bg-white/[0.14] text-white shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {speed}
            </button>
          ))}
        </div>
      </div>

      {/* Pitch Fader */}
      <div className="mt-3 pt-2.5 border-t border-white/[0.06]">
        <div className="flex items-center justify-between text-[11px] mb-2">
          <span className="font-mono uppercase tracking-widest text-neutral-400">
            Pitch
          </span>
          <span className="font-semibold tabular-nums text-neutral-200">
            {formattedPitch}
          </span>
        </div>

        <div
          onDoubleClick={() => setPitch(0)}
          title="Double-click to reset pitch to 0.0%"
          className="relative h-7 flex items-center cursor-ew-resize"
        >
          {/* Tick Marks Ruler */}
          <div
            aria-hidden="true"
            className="w-full flex items-center justify-between px-2 pointer-events-none"
          >
            {Array.from({ length: PITCH_TICKS }).map((_, idx) => {
              const isCenter = idx === Math.floor(PITCH_TICKS / 2);
              return (
                <span
                  key={idx}
                  className={
                    isCenter
                      ? 'w-[1.5px] h-3.5 bg-white/40 rounded-full'
                      : 'w-px h-2 bg-white/20 rounded-full'
                  }
                />
              );
            })}
          </div>

          {/* Fader Thumb */}
          <div
            aria-hidden="true"
            style={{ left: `calc(${pitchPercent}% - 10px)` }}
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-6 rounded-md bg-[#eae8e3] shadow-[0_2px_8px_rgba(0,0,0,0.65)] flex items-center justify-center"
          >
            <span className="w-[1.5px] h-3 bg-neutral-700 rounded-full" />
          </div>

          {/* Native Range Input for drag, click-to-seek, and keyboard */}
          <input
            type="range"
            min={PITCH_MIN}
            max={PITCH_MAX}
            step={0.1}
            value={pitch}
            onChange={(e) => setPitch(parseFloat(e.target.value))}
            aria-label="Pitch fader (double-click to reset)"
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>
      </div>
    </div>
  );
};

export default TurntableCard;
