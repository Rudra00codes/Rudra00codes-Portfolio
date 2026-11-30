import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import RotatingSocial from '../../ui/RotatingSocial';

/**
 * Full-width social account card row with interactive RotatingSocial icon.
 */
const SocialAccountRow = ({ sectionLabel, handle, subtitle, href }) => {
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-white/[0.03] p-3.5 sm:p-4 shadow-sm">
      <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-2">
        {sectionLabel}
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="social-row-link group/social flex items-center justify-between gap-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.06] px-3.5 py-2.5 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <RotatingSocial size={54} />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold tracking-tight text-neutral-950 dark:text-white truncate">
              {handle}
            </div>
            <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 truncate">
              {subtitle}
            </div>
          </div>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-mono text-neutral-500 dark:text-neutral-400 group-hover/social:text-neutral-950 dark:group-hover/social:text-white transition-colors">
          <span className="hidden lg:inline">Instagram</span>
          <ArrowUpRight
            size={16}
            className="transition-transform duration-200 group-hover/social:translate-x-0.5 group-hover/social:-translate-y-0.5"
          />
        </span>
      </a>
    </div>
  );
};

export default SocialAccountRow;
