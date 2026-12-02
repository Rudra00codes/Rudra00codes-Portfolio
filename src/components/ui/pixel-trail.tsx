'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface PixelTrailProps {
  pixelSize?: number;
  pixelColor?: string;
  fadeDuration?: number;
  delay?: number;
  className?: string;
  pixelClassName?: string;
}

const PixelTrail: React.FC<PixelTrailProps> = ({
  pixelSize = 36,
  pixelColor = 'rgba(167, 239, 158, 0.25)',
  fadeDuration = 550,
  delay = 0,
  className,
  pixelClassName,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pixelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animationsRef = useRef<WeakMap<HTMLDivElement, Animation>>(new WeakMap());
  const lastCellRef = useRef<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const update = () => {
      setDimensions({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const columns = useMemo(
    () => (dimensions.width > 0 ? Math.ceil(dimensions.width / pixelSize) : 0),
    [dimensions.width, pixelSize]
  );

  const rows = useMemo(
    () => (dimensions.height > 0 ? Math.ceil(dimensions.height / pixelSize) : 0),
    [dimensions.height, pixelSize]
  );

  const totalPixels = columns * rows;

  const triggerPixel = useCallback(
    (x: number, y: number) => {
      if (x < 0 || x >= columns || y < 0 || y >= rows) return;
      const node = pixelRefs.current[y * columns + x];
      if (!node || typeof node.animate !== 'function') return;

      animationsRef.current.get(node)?.cancel();
      const anim = node.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: fadeDuration,
        delay,
        easing: 'ease-out',
        fill: 'forwards',
      });
      animationsRef.current.set(node, anim);
    },
    [columns, rows, fadeDuration, delay]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion || !containerRef.current || columns === 0 || rows === 0) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.min(columns - 1, Math.max(0, Math.floor((e.clientX - rect.left) / pixelSize)));
      const y = Math.min(rows - 1, Math.max(0, Math.floor((e.clientY - rect.top) / pixelSize)));

      const prev = lastCellRef.current;
      if (!prev) {
        triggerPixel(x, y);
      } else {
        // Interpolate along fast pointer movements so the trail never skips cells
        let x0 = prev.x;
        let y0 = prev.y;
        const dx = Math.abs(x - x0);
        const dy = Math.abs(y - y0);
        const sx = x0 < x ? 1 : -1;
        const sy = y0 < y ? 1 : -1;
        let err = dx - dy;

        while (true) {
          triggerPixel(x0, y0);
          if (x0 === x && y0 === y) break;
          const e2 = 2 * err;
          if (e2 > -dy) {
            err -= dy;
            x0 += sx;
          }
          if (e2 < dx) {
            err += dx;
            y0 += sy;
          }
        }
      }

      lastCellRef.current = { x, y };
    },
    [reducedMotion, columns, rows, pixelSize, triggerPixel]
  );

  const handleMouseLeave = useCallback(() => {
    lastCellRef.current = null;
  }, []);

  pixelRefs.current.length = totalPixels;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'fixed inset-0 z-0 w-full h-full overflow-hidden pointer-events-auto',
        className
      )}
      style={
        columns > 0
          ? {
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, ${pixelSize}px)`,
              gridAutoRows: `${pixelSize}px`,
            }
          : undefined
      }
    >
      {Array.from({ length: totalPixels }).map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            pixelRefs.current[index] = el;
          }}
          className={cn('pointer-events-none opacity-0', pixelClassName)}
          style={{
            width: `${pixelSize}px`,
            height: `${pixelSize}px`,
            backgroundColor: pixelColor,
          }}
        />
      ))}
    </div>
  );
};

export default PixelTrail;
