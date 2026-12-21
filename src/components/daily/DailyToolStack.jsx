import React, { useState, useEffect } from 'react';
import Panel from '../layout/Panel.jsx';
import Folder from '../ui/Folder';
import CoolStuffWidget from './CoolStuffWidget.jsx';
import { ExternalLink } from 'lucide-react';
import {
  sanityClient,
  RESUME_QUERY,
  sanitizeSanityAssetUrl,
  sanitizeExternalUrl,
} from '@/lib/sanity';

const FALLBACK_RESUME_URL =
  'https://drive.google.com/file/d/1HIHU1uhJ5XpAkjtyl9bycRfgpDuO16oz/view?usp=sharing';

const DailyToolStack = ({ onOpenCoolStuff, isOverlay = false, isPaused = false }) => {
  const [resume, setResume] = useState({
    label: 'RESUME.PDF',
    url: FALLBACK_RESUME_URL,
    title: 'View or download resume',
  });

  useEffect(() => {
    if (isOverlay) return undefined;
    let isMounted = true;

    sanityClient
      .fetch(RESUME_QUERY)
      .then((doc) => {
        if (!isMounted || !doc) return;
        const pdfUrl = sanitizeSanityAssetUrl(doc.fileUrl);
        const fallbackExternal = sanitizeExternalUrl(doc.externalUrl);
        const resolvedUrl = pdfUrl || fallbackExternal || FALLBACK_RESUME_URL;
        setResume({
          label: doc.label || 'RESUME.PDF',
          url: resolvedUrl,
          title: doc.originalFilename || 'View or download resume',
        });
      })
      .catch(() => {
        // Keep fallback URL silently if Sanity is unreachable
      });

    return () => {
      isMounted = false;
    };
  }, [isOverlay]);

  return (
    // Main grid: Two columns with specific height rows
    <div className="grid gap-6 sm:grid-cols-2 h-full">
      {/* Left Column Stack */}
      <div className="flex flex-col gap-6">
        {/* Title */}
        <h2 className="text-4xl sm:text-5xl font-black leading-[0.9] tracking-tighter text-black dark:text-white">
          DAILY<br />Tool<br />STACK.
        </h2>

        {/* Resume Folder Widget */}
        <Panel className="h-32 relative overflow-visible flex items-center justify-end group/folder-widget">
          <Folder
            color="#dbbc55"
            size={1.1}
            items={[
              null,
              null,
              <a
                key="resume-link"
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                title={resume.title}
                className="w-full h-full flex flex-col items-center justify-center bg-white text-black p-2 hover:bg-gray-200 transition-colors border border-black/10 rounded-md shadow-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[0.6rem] font-black uppercase tracking-widest text-blue-600 mb-1">Resume</span>
                <ExternalLink size={14} className="text-black/80" />
              </a>,
            ]}
          />
          <div className="absolute bottom-4 left-4 pointer-events-none">
            <p className="text-neutral-800/80 dark:text-white/80 text-xs font-bold uppercase tracking-widest">
              {resume.label}
            </p>
            <p className="text-neutral-500/50 dark:text-white/40 text-[0.60rem] uppercase tracking-widest mt-0.5 font-medium">
              VIEW & DOWNLOAD
            </p>
          </div>
        </Panel>
      </div>

      {/* Right Column Stack */}
      <div className="flex flex-col gap-6 h-full">
        <CoolStuffWidget onClick={onOpenCoolStuff} isOverlay={isOverlay} isPaused={isPaused} />
      </div>
    </div>
  );
};

export default DailyToolStack;
