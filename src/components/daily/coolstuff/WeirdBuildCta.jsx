import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Copy, Mail, X } from 'lucide-react';

const RECIPIENT_EMAIL = 'rudra17122005@gmail.com';

/**
 * Full-width green CTA banner with an expandable inline weird build composer.
 */
const WeirdBuildCta = () => {
  const [expanded, setExpanded] = useState(false);
  const [sender, setSender] = useState('');
  const [idea, setIdea] = useState('');
  const [copied, setCopied] = useState(false);

  const trimmedIdea = idea.trim();

  const buildMailtoHref = () => {
    const subject = encodeURIComponent('Weird Build Request — cooL stuFF!!');
    const bodyLines = [
      trimmedIdea || '(Write your weird build pitch here!)',
      '',
      sender.trim() ? `From: ${sender.trim()}` : 'Sent from Rudra00codes Portfolio',
    ];
    return `mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
  };

  const handleCopy = async () => {
    if (!trimmedIdea) return;
    const text = sender.trim()
      ? `Weird build request from ${sender.trim()}:\n${trimmedIdea}`
      : `Weird build request:\n${trimmedIdea}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="rounded-2xl bg-[#9FE870] dark:bg-[#99E86D] text-neutral-950 shadow-sm overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-black/[0.04] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black/50"
      >
        <div>
          <div className="text-base sm:text-lg font-extrabold tracking-tight leading-snug">
            send a weird build request
          </div>
          <div className="text-xs sm:text-sm font-medium text-neutral-800/90">
            the stranger, the better →
          </div>
        </div>

        <span className="shrink-0 w-9 h-9 rounded-full bg-black/10 flex items-center justify-center transition-transform duration-200">
          {expanded ? <X size={16} /> : <ArrowRight size={16} />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-2 border-t border-black/10 space-y-3">
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Your name or @handle (optional)"
                aria-label="Your name or handle"
                className="w-full rounded-xl bg-white/80 placeholder:text-neutral-500 text-neutral-950 px-3.5 py-2.5 text-sm font-medium border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/30"
              />

              <textarea
                rows={3}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Pitch a weird UI toy, WebGL shader, CLI oddity, or micro-build you want to see..."
                aria-label="Weird build idea"
                className="w-full rounded-xl bg-white/80 placeholder:text-neutral-500 text-neutral-950 px-3.5 py-2.5 text-sm font-medium border border-black/10 resize-none focus:outline-none focus:ring-2 focus:ring-black/30"
              />

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <span className="text-[11px] font-mono text-neutral-800/80">
                  Routes to {RECIPIENT_EMAIL}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!trimmedIdea}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-black/10 hover:bg-black/15 disabled:opacity-45 disabled:pointer-events-none transition-colors"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy Pitch'}
                  </button>

                  <a
                    href={buildMailtoHref()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                  >
                    <Mail size={14} />
                    Send via Email
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WeirdBuildCta;
