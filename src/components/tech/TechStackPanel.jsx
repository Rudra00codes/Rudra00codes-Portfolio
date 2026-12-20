import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Panel from '../layout/Panel.jsx';
import {
  sanityClient,
  TECH_STACK_QUERY,
  sanitizeSanityAssetUrl,
  sanitizeHexColor,
} from '@/lib/sanity';

const FALLBACK_GROUPS = [
  {
    id: 'frontend',
    title: 'Frontend',
    items: ['React', 'Nextjs', 'Shadcn', 'SCSS', 'Tailwindcss', 'Framer-Motion', 'Recoil', 'Tanstack Query'].map(
      (name) => ({ id: name, name, iconUrl: null, brandColor: null })
    ),
  },
  {
    id: 'backend',
    title: 'Backend',
    items: ['Nodejs', 'Honojs', 'Expressjs', 'NPM'].map((name) => ({
      id: name,
      name,
      iconUrl: null,
      brandColor: null,
    })),
  },
  {
    id: 'db-services',
    title: 'Db & Services',
    items: ['Cloudflare Workers', 'Docker', 'Appwrite', 'Supabase', 'Prisma ORM', 'Postman', 'Postgres', 'MongoDB'].map(
      (name) => ({ id: name, name, iconUrl: null, brandColor: null })
    ),
  },
];

function mapSanityTechGroups(docs) {
  if (!Array.isArray(docs) || docs.length === 0) return [];
  return docs
    .filter((doc) => doc?.title && Array.isArray(doc.items) && doc.items.length > 0)
    .map((doc) => ({
      id: doc._id,
      title: doc.title,
      items: doc.items
        .filter((item) => item?.name)
        .map((item) => ({
          id: item._key || item.name,
          name: item.name,
          iconUrl: sanitizeSanityAssetUrl(item.iconUrl),
          brandColor: sanitizeHexColor(item.brandColor),
        })),
    }))
    .filter((group) => group.items.length > 0);
}

const TechTag = ({ item }) => {
  const monogram = item.name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || item.name.slice(0, 2).toUpperCase();

  return (
    <motion.span
      tabIndex={0}
      whileHover={{ y: -2, scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.45 }}
      style={item.brandColor ? { '--tag-accent': item.brandColor } : undefined}
      className="group relative inline-flex items-center justify-center rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-3 py-1.5 text-[13px] font-medium text-neutral-700 dark:text-neutral-300 tracking-wide leading-none transition-colors duration-150 hover:bg-black/10 dark:hover:bg-white/10 hover:border-black/20 dark:hover:border-white/20 hover:text-black dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/30 cursor-default select-none"
    >
      {/* Floating Icon / Logo Tooltip */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 flex flex-col items-center opacity-0 translate-y-1.5 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 transition-all duration-150 ease-out will-change-transform"
      >
        <span
          className="w-9 h-9 rounded-xl bg-white/95 dark:bg-neutral-900/95 border border-black/10 dark:border-white/15 shadow-lg backdrop-blur-md flex items-center justify-center overflow-hidden"
          style={
            item.brandColor
              ? { boxShadow: `0 6px 18px -4px ${item.brandColor}40` }
              : undefined
          }
        >
          {item.iconUrl ? (
            <img
              src={item.iconUrl}
              alt=""
              loading="lazy"
              className="w-5 h-5 object-contain"
            />
          ) : (
            <span
              className="text-[11px] font-black tracking-tight text-neutral-800 dark:text-neutral-100"
              style={item.brandColor ? { color: item.brandColor } : undefined}
            >
              {monogram}
            </span>
          )}
        </span>
        <span className="w-2 h-2 -mt-1 rotate-45 bg-white/95 dark:bg-neutral-900/95 border-r border-b border-black/10 dark:border-white/15" />
      </span>

      {item.name}
    </motion.span>
  );
};

const TechStackPanel = () => {
  const [groups, setGroups] = useState(FALLBACK_GROUPS);

  useEffect(() => {
    let isMounted = true;

    sanityClient
      .fetch(TECH_STACK_QUERY)
      .then((docs) => {
        if (!isMounted) return;
        const mapped = mapSanityTechGroups(docs);
        if (mapped.length > 0) {
          setGroups(mapped);
        }
      })
      .catch(() => {
        // Keep fallback groups silently if Sanity is unreachable or unconfigured
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Panel className="panel-double p-5 flex flex-col h-full">
      <header className="mb-8 relative z-10">
        <div className="text-4xl sm:text-[3.5rem] font-black leading-none tracking-tighter text-black dark:text-white opacity-90">{`{ }`}</div>
        <h2 className="mt-2 text-4xl sm:text-[3.5rem] font-black leading-[0.9] tracking-tighter text-black dark:text-white">TECH<br />STACK</h2>
      </header>
      <div className="space-y-8 flex-1">
        {groups.map((g) => (
          <div key={g.id} className="space-y-3">
            <h3 className="text-sm font-bold text-neutral-500 uppercase tracking-widest pl-1">{g.title}:</h3>
            <div className="flex flex-wrap gap-2">
              {g.items.map((item) => (
                <TechTag key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
};

export default TechStackPanel;
