import React, { useState, useEffect, useRef } from 'react';
import whiteThemeBg from '@/assets/video/white-theme-bg.webm';

const AppShell = ({ children }) => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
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
    if (videoRef.current) {
      if (isDark) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((err) => {
          console.warn("Failed to autoplay video background:", err);
        });
      }
    }
  }, [isDark]);

  return (
    <div className="relative min-h-screen w-full bg-transparent text-black dark:bg-black dark:text-white overflow-x-clip">
      {/* Video Background for light theme */}
      <video
        ref={videoRef}
        src={whiteThemeBg}
        autoPlay
        loop
        muted
        playsInline
        className="white-theme-bg-video"
      />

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
      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 py-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)_300px]">
        {children}
      </div>
    </div>
  );
};

export default AppShell;
