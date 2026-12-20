import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, X } from 'lucide-react';
import {
  sanityClient,
  PROJECTS_QUERY,
  urlFor,
  sanitizeExternalUrl,
  sanitizeSanityAssetUrl,
} from '@/lib/sanity';
import PixelTrail from '@/components/ui/pixel-trail';
import { useIsDark } from '@/hooks/useIsDark.js';

function resolveProjectImage(image) {
  if (!image) return '';
  if (image.extension === 'gif' && image.url) {
    return sanitizeSanityAssetUrl(image.url) || '';
  }
  return urlFor(image).width(1200).auto('format').url();
}

function mapSanityProject(doc) {
  const videoUrl = sanitizeSanityAssetUrl(doc.videoUrl);
  const mediaType = doc.mediaType === 'video' && videoUrl ? 'video' : 'image';

  return {
    id: doc.slug || doc._id,
    title: doc.title || 'Untitled Project',
    subtitle: doc.subtitle || '',
    category: doc.category || 'freelance',
    desc: doc.description || '',
    mediaType,
    image: resolveProjectImage(doc.image),
    imageAlt: doc.image?.alt || doc.title || 'Project preview',
    videoUrl,
    liveUrl: sanitizeExternalUrl(doc.liveUrl),
    sourceUrl: sanitizeExternalUrl(doc.sourceUrl),
  };
}

function ProjectMedia({ project }) {
  if (!project) return null;
  if (project.mediaType === 'video' && project.videoUrl) {
    return (
      <video
        src={project.videoUrl}
        autoPlay
        loop
        muted
        playsInline
        aria-label={project.imageAlt || project.title}
        className="w-full h-full object-cover pointer-events-none"
      />
    );
  }
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={project.imageAlt}
        className="w-full h-full object-cover pointer-events-none"
      />
    );
  }
  return null;
}

function hasProjectMedia(project) {
  if (!project) return false;
  return (project.mediaType === 'video' && Boolean(project.videoUrl)) || Boolean(project.image);
}

export const ProjectsGallery = ({ isOpen, onClose }) => {
  const isDark = useIsDark();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredProject, setHoveredProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const containerRef = useRef(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const docs = await sanityClient.fetch(PROJECTS_QUERY);
      const mapped = Array.isArray(docs) ? docs.map(mapSanityProject) : [];
      setProjects(mapped);
      setHoveredProject((prev) => {
        if (prev && mapped.some((p) => p.id === prev.id)) return prev;
        return mapped[0] || null;
      });
    } catch (err) {
      setError(err?.message || 'Failed to load projects from Sanity.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = projects.filter(
    (project) => activeTab === 'all' || project.category === activeTab
  );

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const newFiltered = projects.filter(
      (project) => tabId === 'all' || project.category === tabId
    );
    setHoveredProject(newFiltered[0] || null);
  };

  // When closing, reset UI state
  useEffect(() => {
    if (!isOpen) {
      setSelectedProject(null);
      setHoveredProject(projects[0] || null);
      setActiveTab('all');
    }
  }, [isOpen, projects]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] bg-neutral-50 dark:bg-[#111111] text-neutral-900 dark:text-white overflow-y-auto overflow-x-hidden"
        >
          {/* Background pixelated cursor trail (sits below all gallery content) */}
          <PixelTrail
            pixelSize={36}
            pixelColor={isDark ? 'rgba(192, 132, 252, 0.22)' : 'rgba(168, 85, 247, 0.18)'}
            fadeDuration={550}
            className="z-0"
            pixelClassName="rounded-[4px]"
          />

          <button
            onClick={() => (selectedProject ? setSelectedProject(null) : onClose())}
            aria-label={selectedProject ? 'Back to project list' : 'Close projects gallery'}
            className="fixed top-8 right-8 z-50 text-neutral-500 hover:text-neutral-900 dark:text-white/50 dark:hover:text-white transition-colors"
          >
            <X size={40} />
          </button>

          <div className="relative z-10 pointer-events-none w-full max-w-6xl mx-auto px-6 py-20 min-h-screen flex flex-col justify-center">
            {/* LOADING STATE */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-10 h-10 border-4 border-neutral-300 dark:border-white/20 border-t-black dark:border-t-white rounded-full animate-spin mb-4" />
                <p className="text-sm font-bold tracking-widest uppercase text-neutral-500 dark:text-white/50">
                  Loading Projects...
                </p>
              </div>
            )}

            {/* ERROR STATE */}
            {!isLoading && error && (
              <div className="pointer-events-auto flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
                <p className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">
                  Unable to load projects
                </p>
                <p className="text-sm text-neutral-500 dark:text-white/60 mb-6">
                  {error}
                </p>
                <button
                  onClick={fetchProjects}
                  className="px-6 py-2.5 bg-neutral-900 text-white dark:bg-white dark:text-black font-bold rounded-full hover:scale-105 transition-transform"
                >
                  Retry
                </button>
              </div>
            )}

            {/* LIST STATE */}
            {!isLoading && !error && !selectedProject && (
              <motion.div
                key="list-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col lg:flex-row items-center justify-between w-full gap-12 lg:gap-24"
              >
                {/* Left side: Media Preview */}
                <div className="pointer-events-auto w-full lg:w-1/2 flex justify-center lg:justify-start">
                  {hasProjectMedia(hoveredProject) ? (
                    <motion.div
                      layoutId={`project-image-${hoveredProject.id}`}
                      drag
                      dragConstraints={containerRef}
                      dragSnapToOrigin={true}
                      dragElastic={0.4}
                      whileDrag={{ scale: 1.05, cursor: 'grabbing', zIndex: 50 }}
                      className="relative w-full aspect-[4/3] max-w-xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-black/5 dark:border-white/5 cursor-grab"
                    >
                      <ProjectMedia project={hoveredProject} />
                    </motion.div>
                  ) : (
                    <div className="relative w-full aspect-[4/3] max-w-xl rounded-[2.5rem] overflow-hidden border border-dashed border-neutral-300 dark:border-white/15 flex items-center justify-center text-neutral-400 dark:text-white/40 font-semibold">
                      No preview media
                    </div>
                  )}
                </div>

                {/* Right side: Project List */}
                <div className="w-full lg:w-1/2 flex flex-col items-start lg:items-end text-left lg:text-right">
                  <p className="text-sm font-bold text-neutral-500 dark:text-white/50 tracking-widest uppercase mb-6 flex items-center gap-4">
                    MY PROJECTS
                    <span className="h-px bg-neutral-200 dark:bg-white/20 w-16 hidden lg:block"></span>
                  </p>

                  {/* Category Filter Tabs */}
                  <div className="pointer-events-auto flex gap-1 mb-8 bg-black/5 dark:bg-white/5 p-1 rounded-full border border-black/10 dark:border-white/10 w-fit">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'freelance', label: 'Freelance' },
                      { id: 'academic', label: 'Academic' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id)}
                        className={`relative px-4 py-1.5 text-xs sm:text-sm font-bold rounded-full transition-colors ${
                          activeTab === tab.id
                            ? 'text-white dark:text-black'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-white/50 dark:hover:text-white'
                        }`}
                      >
                        {activeTab === tab.id && (
                          <motion.div
                            layoutId="active-tab-pill"
                            className="absolute inset-0 bg-black dark:bg-white rounded-full -z-10"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="pointer-events-auto flex flex-col gap-1 items-start lg:items-end w-full">
                    {filteredProjects.length === 0 ? (
                      <p className="text-neutral-500 dark:text-white/50 font-medium py-4">
                        No projects published in this category yet.
                      </p>
                    ) : (
                      <AnimatePresence mode="popLayout">
                        {filteredProjects.map((project) => (
                          <motion.div
                            key={project.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="relative cursor-pointer"
                            onMouseEnter={() => setHoveredProject(project)}
                            onClick={() => setSelectedProject(project)}
                          >
                            <motion.h2
                              layoutId={`project-title-${project.id}`}
                              className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter transition-colors duration-300 ${
                                hoveredProject?.id === project.id
                                  ? 'text-black dark:text-white'
                                  : 'text-neutral-300 dark:text-white/30 hover:text-neutral-500 dark:hover:text-white/60'
                              }`}
                            >
                              {project.title} {hoveredProject?.id === project.id && '·'}
                            </motion.h2>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* DETAIL STATE */}
            {!isLoading && !error && selectedProject && (
              <motion.div
                key="detail-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-auto flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-12 py-12"
              >
                <motion.h2
                  layoutId={`project-title-${selectedProject.id}`}
                  className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-black dark:text-white text-center"
                >
                  {selectedProject.title}
                </motion.h2>

                {hasProjectMedia(selectedProject) && (
                  <motion.div
                    layoutId={`project-image-${selectedProject.id}`}
                    drag
                    dragConstraints={containerRef}
                    dragSnapToOrigin={true}
                    dragElastic={0.4}
                    whileDrag={{ scale: 1.05, cursor: 'grabbing', zIndex: 50 }}
                    className="relative w-full aspect-video rounded-[3rem] overflow-hidden shadow-2xl border border-black/5 dark:border-white/10 cursor-grab"
                  >
                    <ProjectMedia project={selectedProject} />
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="w-full text-left"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                    <h3 className="text-3xl font-black tracking-tight">{selectedProject.subtitle}</h3>
                    <div className="hidden sm:block flex-1 h-px bg-neutral-200 dark:bg-white/20"></div>
                  </div>

                  <div className="space-y-4 text-neutral-600 dark:text-white/60 text-xl leading-relaxed font-medium mb-10 max-w-3xl whitespace-pre-line">
                    {selectedProject.desc}
                  </div>

                  {(selectedProject.liveUrl || selectedProject.sourceUrl) && (
                    <div className="flex flex-wrap gap-4">
                      {selectedProject.liveUrl && (
                        <a
                          href={selectedProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black font-bold rounded-full hover:scale-105 transition-transform shadow-md"
                        >
                          Live Preview <ExternalLink size={20} />
                        </a>
                      )}
                      {selectedProject.sourceUrl && (
                        <a
                          href={selectedProject.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 font-bold rounded-full transition-colors hover:scale-105"
                        >
                          See Source Code <Github size={20} />
                        </a>
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectsGallery;
