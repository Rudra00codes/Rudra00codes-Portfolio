import React from 'react';
import { useSortable, defaultAnimateLayoutChanges } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripHorizontal } from 'lucide-react';

const animateLayoutChanges = (args) => {
  const { isSorting, wasDragging } = args;
  if (isSorting || wasDragging) {
    return defaultAnimateLayoutChanges(args);
  }
  return true;
};

export const DraggableWidget = ({ id, children, disabled = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    disabled,
    animateLayoutChanges,
    transition: {
      duration: 240,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  });

  const style = {
    // Use Translate (not Transform) so widgets of unequal heights never scale/distort
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 0 : 'auto',
    position: 'relative',
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group/widget">
      {/* Drag Handle Pill */}
      <button
        type="button"
        aria-label="Drag widget"
        className={`absolute -top-3 left-1/2 -translate-x-1/2 z-20 touch-none select-none bg-white/90 dark:bg-black/75 backdrop-blur-md rounded-full px-3.5 py-1 cursor-grab active:cursor-grabbing border border-black/10 dark:border-white/15 shadow-sm flex items-center justify-center text-neutral-500 dark:text-white/60 hover:text-black dark:hover:text-white hover:scale-105 active:scale-95 transition-all duration-200 outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/40 before:content-[''] before:absolute before:-inset-2 ${
          isDragging
            ? 'opacity-0 pointer-events-none'
            : 'opacity-0 group-hover/widget:opacity-100 group-focus-within/widget:opacity-100 [@media(hover:none)]:opacity-80'
        }`}
        {...attributes}
        {...listeners}
      >
        <GripHorizontal size={16} />
      </button>

      {/* Widget Content / Ghost Placeholder when dragging */}
      <div
        className={
          isDragging
            ? 'pointer-events-none select-none rounded-3xl ring-1 ring-dashed ring-black/15 dark:ring-white/20 bg-black/[0.02] dark:bg-white/[0.02] transition-opacity duration-150'
            : ''
        }
      >
        <div className={isDragging ? 'opacity-20 grayscale-[40%]' : ''}>
          {children}
        </div>
      </div>
    </div>
  );
};
