import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

export const WidgetColumn = ({
  id,
  items,
  children,
  className = '',
  isActiveDrag = false,
  canDrop = true,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    disabled: isActiveDrag && !canDrop,
  });

  const isEmpty = items.length === 0;

  let dropZoneClasses = '';
  if (isActiveDrag) {
    if (!canDrop) {
      dropZoneClasses = 'opacity-45';
    } else if (isOver) {
      dropZoneClasses =
        'ring-1 ring-black/15 dark:ring-white/25 bg-black/[0.025] dark:bg-white/[0.03]';
    } else if (isEmpty) {
      dropZoneClasses =
        'border border-dashed border-black/15 dark:border-white/15 bg-black/[0.01] dark:bg-white/[0.015]';
    }
  }

  return (
    <SortableContext id={id} items={items} strategy={verticalListSortingStrategy}>
      <div
        ref={setNodeRef}
        className={`flex flex-col gap-6 lg:gap-8 rounded-3xl transition-[background-color,box-shadow,opacity,border-color,min-height] duration-200 ease-out ${dropZoneClasses} ${className}`}
      >
        {children}
        {isEmpty && isActiveDrag && canDrop && (
          <div className="flex-1 min-h-[160px] flex items-center justify-center pointer-events-none select-none">
            <span className="text-xs font-medium tracking-wide uppercase text-neutral-400 dark:text-neutral-500">
              Drop widget here
            </span>
          </div>
        )}
      </div>
    </SortableContext>
  );
};
