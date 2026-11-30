import React from 'react';
import { GitBranch } from 'lucide-react';

const PROTOTYPE_SLOTS = [
  {
    name: 'weekend-thing.exe',
    tagline: 'tiny experiments escaping local branches',
    status: 'Queued',
  },
];

/**
 * Full-width Micro Builds card matching the wireframe's accent-bordered row.
 */
const MicroBuildsCard = () => {
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
          Micro Builds
        </span>
        <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
          weekend prototypes
        </span>
      </div>

      <div className="space-y-2.5">
        {PROTOTYPE_SLOTS.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] border-l-[3px] border-l-emerald-500 dark:border-l-[#A7EF9E] px-4 py-3.5"
          >
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-mono font-bold tracking-tight text-neutral-950 dark:text-white truncate">
                {item.name}
              </div>
              <div className="mt-0.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                {item.tagline}
              </div>
            </div>

            <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-black/[0.05] dark:bg-white/[0.07] text-neutral-600 dark:text-neutral-300 border border-black/10 dark:border-white/10">
              <GitBranch size={12} className="text-emerald-600 dark:text-[#A7EF9E]" />
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MicroBuildsCard;
