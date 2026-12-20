import React, { useState } from 'react';
import { Award, ExternalLink } from 'lucide-react';

const HOLOPIN_IMAGE_URL = 'https://holopin.me/rudra00codes';
const HOLOPIN_PROFILE_URL = 'https://holopin.io/@rudra00codes';

/**
 * GitHub Holopin badges showcase card ("COLLECTED XP") linking to @rudra00codes.
 */
const HolopinCard = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <a
      href={HOLOPIN_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="View @rudra00codes Holopin badges profile"
      className="group/holo block rounded-2xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-5 shadow-sm transition-all duration-200 hover:border-black/20 dark:hover:border-white/25 hover:bg-white dark:hover:bg-white/[0.05]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
          Collected XP
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 group-hover/holo:text-neutral-900 dark:group-hover/holo:text-white transition-colors">
          Holopin
          <ExternalLink size={11} />
        </span>
      </div>

      {!imgFailed ? (
        <div className="min-h-[4.25rem] flex items-center justify-center overflow-hidden rounded-xl border border-black/5 dark:border-white/10 bg-neutral-100 dark:bg-black/40">
          <img
            src={HOLOPIN_IMAGE_URL}
            alt="An image of @rudra00codes's Holopin badges"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-auto max-h-28 object-contain transition-transform duration-300 group-hover/holo:scale-[1.02]"
          />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#A7EF9E]/25 border border-emerald-600/20 dark:border-[#A7EF9E]/30 flex items-center justify-center text-emerald-700 dark:text-[#A7EF9E]">
              <Award size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">
                @rudra00codes
              </p>
              <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                View open-source Holopin badges
              </p>
            </div>
          </div>
          <ExternalLink size={14} className="text-neutral-400 group-hover/holo:text-neutral-900 dark:group-hover/holo:text-white" />
        </div>
      )}
    </a>
  );
};

export default HolopinCard;
