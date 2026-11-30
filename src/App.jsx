import React, { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import {
  DndContext,
  closestCenter,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import './styles/global.css';

import AppShell from './components/layout/AppShell.jsx';
import TechStackPanel from './components/tech/TechStackPanel.jsx';
import ProfileCard from './components/profile/ProfileCard.jsx';
import LinksPanel from './components/links/LinksPanel.jsx';
import DailyToolsWidget from './components/daily/DailyToolsWidget.jsx';
import ProjectHighlightCard from './components/project/ProjectHighlightCard.jsx';

const CoolStuffModal = lazy(() => import('./components/daily/CoolStuffModal.jsx'));
import ProjectsGallery from './components/project/ProjectsGallery.jsx';
import { CrowdCanvas } from './components/ui/CrowdWalking.tsx';
import peepsImage from './assets/all-peeps.png';
import { WidgetColumn } from './components/layout/WidgetColumn.jsx';
import { DraggableWidget } from './components/layout/DraggableWidget.jsx';
import {
  COLUMN_IDS,
  DEFAULT_LAYOUT,
  findColumn,
  getCompatibleColumns,
  restrictToViewport,
} from './components/layout/dndUtils.js';

const dropAnimationConfig = {
  duration: 240,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.35',
      },
    },
  }),
};

const App = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [isProjectsGalleryOpen, setProjectsGalleryOpen] = useState(false);
  const [isCoolStuffOpen, setCoolStuffOpen] = useState(false);
  const [hasOpenedCoolStuff, setHasOpenedCoolStuff] = useState(false);

  const [layout, setLayout] = useState(DEFAULT_LAYOUT);
  const [activeId, setActiveId] = useState(null);
  const [activeWidth, setActiveWidth] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  const layoutBeforeDragRef = useRef(DEFAULT_LAYOUT);
  const lastOverId = useRef(null);
  const recentlyMovedToNewContainer = useRef(false);

  const isLayoutModified = useMemo(() => {
    return JSON.stringify(layout) !== JSON.stringify(DEFAULT_LAYOUT);
  }, [layout]);

  const openProjectsGallery = useCallback(() => setProjectsGalleryOpen(true), []);
  const openCoolStuff = useCallback(() => {
    setHasOpenedCoolStuff(true);
    setCoolStuffOpen(true);
  }, []);
  const closeCoolStuff = useCallback(() => setCoolStuffOpen(false), []);

  const isAnyModalOpen = isProjectsGalleryOpen || isCoolStuffOpen;

  const widgetNodes = useMemo(
    () => ({
      techStack: <TechStackPanel />,
      profile: <ProfileCard />,
      dailyTools: <DailyToolsWidget onOpenCoolStuff={openCoolStuff} isPaused={isAnyModalOpen} />,
      links: <LinksPanel />,
      projects: <ProjectHighlightCard onClick={openProjectsGallery} />,
    }),
    [isAnyModalOpen, openCoolStuff, openProjectsGallery]
  );

  const renderOverlayWidget = useCallback(
    (id) => {
      if (id === 'projects') {
        return <ProjectHighlightCard isOverlay />;
      }
      if (id === 'dailyTools') {
        return <DailyToolsWidget isOverlay />;
      }
      return widgetNodes[id] ?? null;
    },
    [widgetNodes]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLanding(false);
    }, 5000); // Show landing for 5 seconds
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Ensure wide widgets never stay stranded in a narrow side column when resizing up to desktop
  useEffect(() => {
    if (!isDesktop) return;
    setLayout((prev) => {
      const col = findColumn(prev, 'dailyTools');
      if (col && col !== 'middle') {
        return {
          ...prev,
          [col]: prev[col].filter((item) => item !== 'dailyTools'),
          middle: [...prev.middle, 'dailyTools'],
        };
      }
      return prev;
    });
  }, [isDesktop]);

  // Reset cross-container collision lock on the frame after layout updates
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      recentlyMovedToNewContainer.current = false;
    });
    return () => cancelAnimationFrame(raf);
  }, [layout]);

  // Lock cursor to grabbing across the document while dragging
  useEffect(() => {
    if (!activeId) return undefined;
    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = 'grabbing';
    return () => {
      document.body.style.cursor = prevCursor;
    };
  }, [activeId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  /**
   * Pointer-first multi-container collision detection filtered strictly to
   * columns/items compatible with the active widget. Prevents snapping into
   * spaces where the widget breaks or oscillating between columns on reflow.
   */
  const collisionDetectionStrategy = useCallback(
    (args) => {
      const currentActiveId = args.active?.id;
      const compatibleCols = getCompatibleColumns(currentActiveId, isDesktop);

      const validContainers = args.droppableContainers.filter((container) => {
        const containerCol = findColumn(layout, container.id);
        return containerCol !== null && compatibleCols.includes(containerCol);
      });

      if (validContainers.length === 0) {
        return [];
      }

      // Keyboard dragging has no pointerCoordinates: use closestCenter across valid targets
      if (!args.pointerCoordinates) {
        return closestCenter({
          ...args,
          droppableContainers: validContainers,
        });
      }

      // If pointer is explicitly hovering over an incompatible column (e.g. narrow side column
      // while dragging dailyTools), reject drop immediately rather than matching a neighbor rect.
      const columnContainers = args.droppableContainers.filter((container) =>
        COLUMN_IDS.includes(container.id)
      );
      const hoveredColumns = pointerWithin({
        ...args,
        droppableContainers: columnContainers,
      });
      if (
        hoveredColumns.length > 0 &&
        hoveredColumns.every((hit) => !compatibleCols.includes(hit.id))
      ) {
        return [];
      }

      const pointerIntersections = pointerWithin({
        ...args,
        droppableContainers: validContainers,
      });

      let intersections = pointerIntersections;

      // Only fall back to rectIntersection when pointer is still inside the overall grid area
      // (e.g., in the gap between columns), not when dragged outside the grid margins.
      if (intersections.length === 0 && columnContainers.length > 0) {
        const gridBounds = columnContainers.reduce(
          (acc, col) => {
            const rect = col.rect.current;
            if (!rect) return acc;
            return {
              left: Math.min(acc.left, rect.left),
              right: Math.max(acc.right, rect.right),
              top: Math.min(acc.top, rect.top),
              bottom: Math.max(acc.bottom, rect.bottom),
            };
          },
          { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }
        );

        const { x, y } = args.pointerCoordinates;
        const pad = 16;
        const inGrid =
          x >= gridBounds.left - pad &&
          x <= gridBounds.right + pad &&
          y >= gridBounds.top - pad &&
          y <= gridBounds.bottom + pad;

        if (inGrid) {
          intersections = rectIntersection({
            ...args,
            droppableContainers: validContainers,
          });
        }
      }

      let overId = getFirstCollision(intersections, 'id');

      if (overId != null) {
        if (COLUMN_IDS.includes(overId)) {
          const containerItems = layout[overId];
          if (containerItems.length > 0) {
            overId =
              closestCenter({
                ...args,
                droppableContainers: validContainers.filter(
                  (container) =>
                    container.id !== overId &&
                    containerItems.includes(container.id)
                ),
              })[0]?.id ?? overId;
          }
        }

        lastOverId.current = overId;
        return [{ id: overId }];
      }

      if (recentlyMovedToNewContainer.current && lastOverId.current) {
        const lastStillValid = validContainers.some(
          (container) => container.id === lastOverId.current
        );
        if (lastStillValid) {
          return [{ id: lastOverId.current }];
        }
      }

      return [];
    },
    [layout, isDesktop]
  );

  const handleDragStart = useCallback(
    (event) => {
      const id = event.active.id;
      layoutBeforeDragRef.current = layout;
      lastOverId.current = id;
      setActiveId(id);
      setActiveWidth(event.active.rect.current.initial?.width ?? null);
    },
    [layout]
  );

  const handleDragOver = useCallback(
    (event) => {
      const { active, over } = event;
      if (!over) return;

      const currentActiveId = active.id;
      const overId = over.id;

      const activeColumn = findColumn(layout, currentActiveId);
      const overColumn = findColumn(layout, overId);

      if (!activeColumn || !overColumn || activeColumn === overColumn) {
        return;
      }

      const compatibleCols = getCompatibleColumns(currentActiveId, isDesktop);
      if (!compatibleCols.includes(overColumn)) {
        return;
      }

      recentlyMovedToNewContainer.current = true;

      setLayout((prev) => {
        const activeItems = prev[activeColumn];
        const overItems = prev[overColumn];

        const activeIndex = activeItems.indexOf(currentActiveId);
        if (activeIndex === -1) return prev;

        let newIndex;
        if (COLUMN_IDS.includes(overId)) {
          newIndex = overItems.length;
        } else {
          const overIndex = overItems.indexOf(overId);
          const isBelowOverItem =
            over &&
            active.rect.current.translated &&
            active.rect.current.translated.top >
              over.rect.top + over.rect.height / 2;

          const modifier = isBelowOverItem ? 1 : 0;
          newIndex =
            overIndex >= 0 ? overIndex + modifier : overItems.length;
        }

        const nextActiveItems = activeItems.filter((item) => item !== currentActiveId);
        const nextOverItems = [
          ...overItems.slice(0, newIndex),
          currentActiveId,
          ...overItems.slice(newIndex),
        ];

        return {
          ...prev,
          [activeColumn]: nextActiveItems,
          [overColumn]: nextOverItems,
        };
      });
    },
    [layout, isDesktop]
  );

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event;
      const currentActiveId = active.id;

      setActiveId(null);
      setActiveWidth(null);
      lastOverId.current = null;
      recentlyMovedToNewContainer.current = false;

      if (!over) {
        setLayout(layoutBeforeDragRef.current);
        return;
      }

      const overId = over.id;
      const activeColumn = findColumn(layout, currentActiveId);
      const overColumn = findColumn(layout, overId);

      if (!activeColumn || !overColumn) {
        setLayout(layoutBeforeDragRef.current);
        return;
      }

      const compatibleCols = getCompatibleColumns(currentActiveId, isDesktop);
      if (!compatibleCols.includes(overColumn)) {
        setLayout(layoutBeforeDragRef.current);
        return;
      }

      if (activeColumn === overColumn) {
        setLayout((prev) => {
          const items = prev[activeColumn];
          const activeIndex = items.indexOf(currentActiveId);
          if (activeIndex === -1) return prev;

          const overIndex = COLUMN_IDS.includes(overId)
            ? items.length - 1
            : items.indexOf(overId);

          if (overIndex !== -1 && activeIndex !== overIndex) {
            return {
              ...prev,
              [activeColumn]: arrayMove(items, activeIndex, overIndex),
            };
          }

          return prev;
        });
      }
    },
    [layout, isDesktop]
  );

  const handleDragCancel = useCallback(() => {
    setActiveId(null);
    setActiveWidth(null);
    lastOverId.current = null;
    recentlyMovedToNewContainer.current = false;
    setLayout(layoutBeforeDragRef.current);
  }, []);

  const compatibleColumns = useMemo(
    () => getCompatibleColumns(activeId, isDesktop),
    [activeId, isDesktop]
  );

  if (showLanding) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-start pt-32 overflow-hidden">
        <div className="absolute inset-0">
           <CrowdCanvas src={peepsImage} rows={15} cols={7} />
        </div>
        <div className="relative z-10 text-center">
           <h1 className="text-6xl font-black tracking-tighter mb-4 text-black">Rudra00codes</h1>
           <p className="text-xl text-gray-600 font-medium">Loading Experience...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetectionStrategy}
        modifiers={[restrictToViewport]}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <AppShell>
          {/* Left Column */}
          <WidgetColumn
            id="left"
            items={layout.left}
            isActiveDrag={Boolean(activeId)}
            canDrop={compatibleColumns.includes('left')}
            className={`lg:sticky lg:top-6 lg:self-start ${
              activeId && compatibleColumns.includes('left') ? 'min-h-[280px]' : 'min-h-[200px]'
            }`}
          >
            {layout.left.map((id) => (
              <DraggableWidget
                key={id}
                id={id}
                disabled={Boolean(activeId && activeId !== id && !compatibleColumns.includes('left'))}
              >
                {widgetNodes[id]}
              </DraggableWidget>
            ))}
          </WidgetColumn>

          {/* Middle Column */}
          <WidgetColumn
            id="middle"
            items={layout.middle}
            isActiveDrag={Boolean(activeId)}
            canDrop={compatibleColumns.includes('middle')}
            className={activeId && compatibleColumns.includes('middle') ? 'min-h-[280px]' : 'min-h-[200px]'}
          >
            {layout.middle.map((id) => (
              <DraggableWidget
                key={id}
                id={id}
                disabled={Boolean(activeId && activeId !== id && !compatibleColumns.includes('middle'))}
              >
                {widgetNodes[id]}
              </DraggableWidget>
            ))}
          </WidgetColumn>

          {/* Right Column */}
          <WidgetColumn
            id="right"
            items={layout.right}
            isActiveDrag={Boolean(activeId)}
            canDrop={compatibleColumns.includes('right')}
            className={`lg:sticky lg:top-6 lg:self-start ${
              activeId && compatibleColumns.includes('right') ? 'min-h-[280px]' : 'min-h-[200px]'
            }`}
          >
            {layout.right.map((id) => (
              <DraggableWidget
                key={id}
                id={id}
                disabled={Boolean(activeId && activeId !== id && !compatibleColumns.includes('right'))}
              >
                {widgetNodes[id]}
              </DraggableWidget>
            ))}
          </WidgetColumn>
        </AppShell>

        <DragOverlay dropAnimation={dropAnimationConfig}>
          {activeId ? (
            <div
              style={activeWidth ? { width: `${activeWidth}px` } : undefined}
              className="cursor-grabbing select-none pointer-events-none"
            >
              <div className="scale-[1.02] opacity-95 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] rounded-3xl ring-1 ring-black/15 dark:ring-white/25 transition-transform duration-150 ease-out">
                {renderOverlayWidget(activeId)}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ProjectsGallery 
        isOpen={isProjectsGalleryOpen} 
        onClose={() => setProjectsGalleryOpen(false)} 
      />

      {hasOpenedCoolStuff && (
        <Suspense fallback={null}>
          <CoolStuffModal
            isOpen={isCoolStuffOpen}
            onClose={closeCoolStuff}
          />
        </Suspense>
      )}

      <AnimatePresence>
        {isLayoutModified && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setLayout(DEFAULT_LAYOUT)}
            className="fixed bottom-6 right-6 z-40 group flex items-center bg-white/80 dark:bg-black/60 border border-black/10 dark:border-white/10 backdrop-blur-md text-neutral-800 dark:text-neutral-200 px-4 py-2.5 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] cursor-pointer text-xs font-semibold tracking-wide select-none transition-all duration-300 hover:border-black/20 dark:hover:border-white/20 hover:shadow-[0_12px_40px_rgba(255,255,255,0.08)]"
          >
            <svg 
              className="w-3.5 h-3.5 mr-2 text-neutral-600 dark:text-neutral-400 transition-transform duration-500 group-hover:-rotate-180" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Reset Layout
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default App;
