import React from 'react';

/**
 * Pixel-art retro desktop computer with an animated plug/network cable.
 * Supports connected, disconnecting, disconnected, and reconnecting states
 * via lightweight CSS transitions.
 */
const RetroComputer = ({ connectionState = 'connected', onTrigger }) => {
  const isDisconnected =
    connectionState === 'disconnecting' ||
    connectionState === 'disconnected' ||
    connectionState === 'alert' ||
    connectionState === 'playing';
  const isOnline = connectionState === 'connected';

  return (
    <button
      type="button"
      onClick={onTrigger}
      disabled={!isOnline}
      aria-label={
        isOnline
          ? 'Retro desktop computer — click to unplug network cable'
          : 'Retro desktop computer currently disconnected'
      }
      className={`group/pc relative inline-flex items-center justify-center bg-transparent border-0 p-1 rounded-xl transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:focus-visible:ring-[#A7EF9E] ${
        isOnline
          ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
          : 'cursor-default'
      }`}
    >
      {/* Hover-only tooltip */}
      {isOnline && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 scale-95 opacity-0 group-hover/pc:scale-100 group-hover/pc:opacity-100 group-focus-visible/pc:scale-100 group-focus-visible/pc:opacity-100 transition-all duration-200 ease-out whitespace-nowrap px-2.5 py-1 text-[10px] font-mono tracking-wide text-neutral-800 dark:text-[#A7EF9E] bg-white/90 dark:bg-black/75 border border-black/10 dark:border-white/15 backdrop-blur-md rounded-md shadow-lg"
        >
          unplug?
        </span>
      )}

      {/* Crisp pixel-art SVG computer + wall socket + animated cable */}
      <svg
        viewBox="0 0 180 124"
        className="w-40 sm:w-44 h-auto overflow-visible select-none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Wall / Network Socket Port on right */}
        <g transform="translate(148, 66)">
          <rect x="0" y="0" width="22" height="26" fill="#d4d0c4" stroke="#18181b" strokeWidth="2" />
          <rect x="3" y="3" width="16" height="20" fill="#e8e4d8" />
          <rect x="6" y="8" width="10" height="9" fill="#1f2937" />
          {/* Tiny link LED on socket */}
          <rect
            x="8"
            y="19"
            width="6"
            height="2"
            fill={isOnline ? '#22c55e' : '#ef4444'}
          />
        </g>

        {/* Animated Network Cable + Plug */}
        <g
          className="motion-reduce:transition-none"
          style={{
            transform: isDisconnected ? 'translate(-14px, 14px) rotate(12deg)' : 'translate(0px, 0px) rotate(0deg)',
            transformOrigin: '118px 82px',
            transition: 'transform 480ms cubic-bezier(0.34, 1.4, 0.64, 1)',
          }}
        >
          {/* Cable path from tower right side to plug */}
          <path
            d="M 114 78 H 124 V 82 H 134 V 78 H 144"
            fill="none"
            stroke="#18181b"
            strokeWidth="5"
          />
          <path
            d="M 114 78 H 124 V 82 H 134 V 78 H 144"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="2"
          />
          {/* Plug connector */}
          <rect x="142" y="73" width="10" height="10" fill="#52525b" stroke="#18181b" strokeWidth="1.5" />
          <rect x="151" y="76" width="4" height="4" fill="#fbbf24" />
        </g>

        {/* Small spark / disconnect pop */}
        {connectionState === 'disconnecting' && (
          <g className="animate-ping" style={{ transformOrigin: '148px 78px' }}>
            <rect x="144" y="68" width="3" height="3" fill="#fbbf24" />
            <rect x="152" y="84" width="3" height="3" fill="#f97316" />
          </g>
        )}

        {/* Retro Desktop Tower Base */}
        <g transform="translate(28, 66)">
          <rect x="0" y="0" width="88" height="26" fill="#c9c3b4" stroke="#18181b" strokeWidth="2.5" />
          <rect x="2" y="2" width="84" height="5" fill="#e6e1d3" />
          {/* Right shadow side */}
          <rect x="74" y="2" width="12" height="22" fill="#a8a190" />
          {/* Floppy slot & vents */}
          <rect x="10" y="10" width="28" height="4" fill="#3f3f46" />
          <rect x="14" y="17" width="4" height="4" fill="#71717a" />
          <rect x="21" y="17" width="4" height="4" fill="#71717a" />
          <rect x="28" y="17" width="4" height="4" fill="#71717a" />
          {/* Power LED */}
          <rect
            x="60"
            y="12"
            width="5"
            height="4"
            fill={isOnline ? '#4ade80' : '#f59e0b'}
          />
        </g>

        {/* Retro CRT Monitor */}
        <g transform="translate(36, 12)">
          {/* Monitor stand */}
          <rect x="22" y="50" width="28" height="6" fill="#9ca3af" stroke="#18181b" strokeWidth="2" />
          {/* Outer beige CRT shell */}
          <rect x="0" y="0" width="72" height="50" fill="#dcd7c9" stroke="#18181b" strokeWidth="2.5" />
          {/* Top highlight & right bevel */}
          <rect x="2" y="2" width="68" height="4" fill="#f3efe4" />
          <rect x="60" y="2" width="10" height="46" fill="#b4ad9c" />

          {/* CRT Screen Glass */}
          <rect x="8" y="8" width="46" height="34" fill="#181c19" stroke="#18181b" strokeWidth="2" />

          {isOnline ? (
            <>
              {/* Subtle phosphor screen scanlines + happy prompt */}
              <rect x="10" y="11" width="42" height="2" fill="#233025" />
              <rect x="10" y="17" width="42" height="2" fill="#233025" />
              <rect x="10" y="23" width="42" height="2" fill="#233025" />
              <rect x="10" y="29" width="42" height="2" fill="#233025" />
              {/* C:\> prompt */}
              <rect x="13" y="14" width="6" height="3" fill="#A7EF9E" />
              <rect x="21" y="14" width="12" height="3" fill="#A7EF9E" opacity="0.7" />
              <rect
                x="13"
                y="21"
                width="5"
                height="7"
                fill="#A7EF9E"
                className="group-hover/pc:animate-pulse"
              />
              {/* Glare stripe */}
              <rect x="44" y="10" width="6" height="6" fill="#ffffff" opacity="0.12" />
            </>
          ) : (
            <>
              {/* Disconnected X_X face */}
              <rect x="15" y="16" width="3" height="3" fill="#f59e0b" />
              <rect x="21" y="16" width="3" height="3" fill="#f59e0b" />
              <rect x="18" y="19" width="3" height="3" fill="#f59e0b" />
              <rect x="15" y="22" width="3" height="3" fill="#f59e0b" />
              <rect x="21" y="22" width="3" height="3" fill="#f59e0b" />

              <rect x="35" y="16" width="3" height="3" fill="#f59e0b" />
              <rect x="41" y="16" width="3" height="3" fill="#f59e0b" />
              <rect x="38" y="19" width="3" height="3" fill="#f59e0b" />
              <rect x="35" y="22" width="3" height="3" fill="#f59e0b" />
              <rect x="41" y="22" width="3" height="3" fill="#f59e0b" />

              <rect x="23" y="30" width="14" height="3" fill="#ef4444" />
            </>
          )}
        </g>

        {/* Pixel Keyboard */}
        <g transform="translate(12, 98)">
          <path d="M 8 0 H 80 L 72 16 H 0 Z" fill="#dcd7c9" stroke="#18181b" strokeWidth="2.2" />
          <rect x="10" y="4" width="54" height="3" fill="#9e9788" />
          <rect x="8" y="9" width="46" height="3" fill="#9e9788" />
        </g>

        {/* Pixel Mouse + cord */}
        <path d="M 114 86 H 120 V 108 H 108" fill="none" stroke="#18181b" strokeWidth="2" />
        <rect x="96" y="102" width="14" height="10" rx="1" fill="#e6e1d3" stroke="#18181b" strokeWidth="2" />
        <rect x="102" y="103" width="2" height="4" fill="#71717a" />
      </svg>
    </button>
  );
};

export default RetroComputer;
