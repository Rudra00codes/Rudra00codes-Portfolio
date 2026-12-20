import React, { useState, useEffect, useRef } from 'react';
import whiteThemeBg from '@/assets/video/white-theme-bg.webm';

const AppShell = ({ children }) => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const videoRef = useRef(null);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const shouldPlayBgVideo = !isDark && !reducedMotion;

  useEffect(() => {
    if (!videoRef.current) return;
    if (shouldPlayBgVideo) {
      videoRef.current.play().catch((err) => {
        console.warn("Failed to autoplay video background:", err);
      });
    } else {
      videoRef.current.pause();
    }
  }, [shouldPlayBgVideo]);

  return (
    <div className="relative min-h-screen w-full bg-transparent text-black dark:bg-black dark:text-white overflow-x-clip">
      {/* Video Background for light theme (skipped in dark mode and reduced-motion) */}
      {shouldPlayBgVideo && (
        <video
          ref={videoRef}
          src={whiteThemeBg}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          className="white-theme-bg-video"
        />
      )}

      {/* Dotted radial grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          // use transparent so the dotted background reads against the current page background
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
