export const COLUMN_IDS = ['left', 'middle', 'right'];

export const DEFAULT_LAYOUT = {
  left: ['techStack'],
  middle: ['profile', 'dailyTools'],
  right: ['links', 'projects'],
};

/**
 * Returns the column IDs where a widget can live without breaking its layout.
 * On desktop (lg+, 3-column bento), side columns are 300px wide while the middle
 * column is 1fr (~624px). Multi-panel wide widgets like `dailyTools` require the
 * wide middle column; on stacked mobile/tablet viewports every column is full-width.
 */
export function getCompatibleColumns(widgetId, isDesktop = true) {
  if (!widgetId) return COLUMN_IDS;
  if (isDesktop && widgetId === 'dailyTools') {
    return ['middle'];
  }
  return COLUMN_IDS;
}

export function findColumn(layout, id) {
  if (!id) return null;
  if (COLUMN_IDS.includes(id)) return id;
  for (const col of COLUMN_IDS) {
    if (layout[col]?.includes(id)) {
      return col;
    }
  }
  return null;
}

const clamp = (value, min, max) => {
  if (min > max) {
    return Math.min(Math.max(value, max), min);
  }
  return Math.min(Math.max(value, min), max);
};

/**
 * Custom @dnd-kit modifier that keeps the dragged overlay strictly inside the
 * visible viewport with a small breathing margin on all edges.
 */
export const restrictToViewport = ({
  transform,
  draggingNodeRect,
  overlayNodeRect,
  windowRect,
}) => {
  const rect = overlayNodeRect || draggingNodeRect;
  if (!rect || !windowRect) {
    return transform;
  }

  const padding = 12;
  const minX = padding - rect.left;
  const maxX = windowRect.width - padding - rect.right;
  const minY = padding - rect.top;
  const maxY = windowRect.height - padding - rect.bottom;

  return {
    ...transform,
    x: clamp(transform.x, minX, maxX),
    y: clamp(transform.y, minY, maxY),
  };
};
