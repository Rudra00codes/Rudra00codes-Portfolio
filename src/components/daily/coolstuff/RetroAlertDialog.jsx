import React, { useEffect, useRef } from 'react';

/**
 * Accessible Windows 95/98-inspired system alert shown after the cable disconnects.
 */
const RetroAlertDialog = ({ isOpen, onConfirm, onCancel }) => {
  const okButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    // Focus OK button on open for instant keyboard confirmation
    const raf = requestAnimationFrame(() => {
      okButtonRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="retro-alert-title"
        aria-describedby="retro-alert-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] bg-[#c0c0c0] text-black select-none shadow-[4px_4px_0_rgba(0,0,0,0.45)] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] p-[3px] font-mono"
      >
        {/* Classic Navy Title Bar */}
        <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between gap-2">
          <span id="retro-alert-title" className="text-xs font-bold tracking-tight">
            System message
          </span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close system message"
            className="w-5 h-5 bg-[#c0c0c0] text-black text-xs font-black leading-none flex items-center justify-center border border-t-white border-l-white border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Dialog Body */}
        <div className="px-4 py-5 flex items-start gap-3.5">
          {/* Retro Warning / Disconnected Pixel Icon */}
          <div
            aria-hidden="true"
            className="shrink-0 w-9 h-9 flex items-center justify-center"
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8" shapeRendering="crispEdges">
              <polygon points="12,2 23,21 1,21" fill="#facc15" stroke="#000000" strokeWidth="1.5" />
              <rect x="11" y="8" width="2" height="7" fill="#000000" />
              <rect x="11" y="17" width="2" height="2" fill="#000000" />
            </svg>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold tracking-wider text-black">
              DISCONNECTED
            </p>
            <p id="retro-alert-desc" className="mt-1 text-xs leading-relaxed text-[#222222]">
              Network cable unplugged. Launch offline runner?
            </p>
          </div>
        </div>

        {/* Win95 Raised Beveled Action Buttons */}
        <div className="px-4 pb-4 flex items-center justify-center gap-3">
          <button
            ref={okButtonRef}
            type="button"
            onClick={onConfirm}
            className="min-w-[84px] px-4 py-1.5 bg-[#c0c0c0] text-black text-xs font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white focus:outline-dotted focus:outline-1 focus:outline-black focus:-outline-offset-4 cursor-pointer"
          >
            OK
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="min-w-[84px] px-4 py-1.5 bg-[#c0c0c0] text-black text-xs font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white focus:outline-dotted focus:outline-1 focus:outline-black focus:-outline-offset-4 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RetroAlertDialog;
