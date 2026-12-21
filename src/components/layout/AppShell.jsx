import React, { useState, useEffect, useRef } from 'react';
import whiteThemeBg from '@/assets/video/white-theme-bg.webm';
import darkThemeBg from '@/assets/video/darkmodeBG.mp4';
import { useIsDark } from '@/hooks/useIsDark.js';

const AppShell = ({ children }) => {
  const isDark = useIsDark();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [saveData] = useState(() =>
    typeof navigator !== 'undefined' && navigator.connection
      ? Boolean(navigator.connection.saveData)
      : false
  );
  const videoRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const shouldRenderVideo = !reducedMotion && !saveData;
  const activeVideoSrc = isDark ? darkThemeBg : whiteThemeBg;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const syncPlayback = () => {
      if (!shouldRenderVideo || document.hidden) {
        video.pause();
      } else {
        video.play().catch((err) => {
          console.warn('Failed to autoplay video background:', err);
        });
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [shouldRenderVideo, activeVideoSrc]);

  return (
    <div className="relative min-h-screen w-full bg-transparent text-black dark:text-white overflow-x-clip">
      {/* Theme-matched video background (only active theme's asset is mounted; skipped on reduced-motion or Save-Data) */}
      {shouldRenderVideo && (
        <video
          key={isDark ? 'dark-bg' : 'light-bg'}
          ref={videoRef}
          src={activeVideoSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          className={`theme-bg-video ${isDark ? 'theme-bg-video--dark' : 'theme-bg-video--light'}`}
        />
      )}

      {/* Dotted radial grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: 'transparent',
          backgroundImage: 'var(--app-radial-dots)',
          backgroundSize: '25px 25px',
          backgroundPosition: '0 0'
        }}
      />
      <main className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 py-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)_300px]">
        {children}
      </main>
    </div>
  );
};

export default AppShell;
