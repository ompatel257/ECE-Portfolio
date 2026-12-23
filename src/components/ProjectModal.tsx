import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitBranch,
  Globe,
  Link2,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from '../lib/motion';
import type {
  Project,
  ProjectLink,
  ProjectModalProps,
  StationId,
  StorySection,
} from '../types/portfolio';
import { FramedProjectImage, ProjectHeroVisual, ProjectVideoPlayer } from './MediaViewer';
import { TimerRegisterWidget } from './TimerRegisterWidget';

const THEME_CONFIG: Record<
  StationId,
  { accent: string; surface: string; panel: string; border: string; label: string }
> = {
  'mission-control': {
    accent: '#38BDF8',
    surface: '#0B111C',
    panel: '#101827',
    border: '#1E293B',
    label: 'MISSION CONTROL // STA-01',
  },
  'silicon-fab': {
    accent: '#D4AF37',
    surface: '#0C1017',
    panel: '#121722',
    border: '#263044',
    label: 'SILICON FAB // STA-02',
  },
  'lab-bench': {
    accent: '#4ADE80',
    surface: '#0E1316',
    panel: '#14191D',
    border: '#262F36',
    label: 'LAB BENCH // STA-03',
  },
  datasheet: {
    accent: '#FF4F00',
    surface: '#121212',
    panel: '#1B1B1B',
    border: '#333333',
    label: 'DATASHEET // STA-04',
  },
  corkboard: {
    accent: '#D97706',
    surface: '#1D1814',
    panel: '#26201A',
    border: '#574636',
    label: 'SCRATCHPAD // STA-05',
  },
};

function getLinkIcon(kind?: ProjectLink['kind']) {
  switch (kind) {
    case 'live':
      return Globe;
    case 'repo':
      return GitBranch;
    default:
      return ExternalLink;
  }
}

function isDisallowedLink(link: ProjectLink): boolean {
  return (
    link.kind === 'portfolio' ||
    link.kind === 'reflection' ||
    /\.pdf(\?|#|$)/i.test(link.url) ||
    /ECE-Portfolio/i.test(link.url)
  );
}

/**
 * Ensures every project renders a rich scroll-paired story, falling back seamlessly
 * to synthesized sections from `fullDossier` and `engineerDetails` when `storySections` is absent.
 */
function buildStorySections(project: Project): StorySection[] {
  if (project.storySections && project.storySections.length > 0) {
    return project.storySections;
  }

  const sections: StorySection[] = [];
  const imgCount = project.images.length;
  const pickImg = (idx: number) => (imgCount > 0 ? idx % imgCount : undefined);

  sections.push({
    id: 'overview',
    code: '01',
    title: 'Overview & Context',
    body: [
      project.recruiterSummary,
      project.fullDossier?.problemStatement || project.engineerDetails.overview,
    ].filter(Boolean),
    imageIndex: pickImg(0),
  });

  if (
    project.engineerDetails.architecture?.length ||
    project.engineerDetails.registerMap?.length ||
    project.hasTimerWidget
  ) {
    sections.push({
      id: 'architecture',
      code: '02',
      title: project.hasTimerWidget ? 'Architecture & Register Map' : 'System Architecture',
      body: [project.engineerDetails.overview],
      bullets: project.engineerDetails.architecture,
      imageIndex: pickImg(1),
    });
  }

  if (
    project.fullDossier?.designProcess?.length ||
    project.engineerDetails.engineeringDecisions?.length
  ) {
    sections.push({
      id: 'process',
      code: String(sections.length + 1).padStart(2, '0'),
      title: 'Design Process & Decisions',
      body: [],
      bullets: [
        ...(project.fullDossier?.designProcess ?? []),
        ...(project.engineerDetails.engineeringDecisions ?? []),
      ],
      imageIndex: pickImg(2),
    });
  }

  if (
    project.engineerDetails.optimizationTradeoffs?.length ||
    project.engineerDetails.challengesAndSolutions?.length
  ) {
    sections.push({
      id: 'tradeoffs',
      code: String(sections.length + 1).padStart(2, '0'),
      title: 'Trade-offs & Challenges',
      body: [],
      bullets: [
        ...(project.engineerDetails.optimizationTradeoffs ?? []),
        ...(project.engineerDetails.challengesAndSolutions ?? []),
      ],
      imageIndex: pickImg(3),
    });
  }

  const verification = project.fullDossier?.verificationAndResults;
  const reflections =
    project.fullDossier?.reflectionFull && project.fullDossier.reflectionFull.length > 0
      ? project.fullDossier.reflectionFull
      : project.engineerDetails.reflections;

  if (verification?.length || reflections?.length) {
    sections.push({
      id: 'outcomes',
      code: String(sections.length + 1).padStart(2, '0'),
      title: 'Results & Reflection',
      body: reflections ?? [],
      bullets: verification,
      imageIndex: pickImg(Math.max(0, imgCount - 1)),
    });
  }

  return sections;
}

export function ProjectModal({
  project,
  onClose,
  theme,
  stationProjects = [],
  onSelectProject,
  suspendEscape = false,
}: ProjectModalProps) {
  const activeThemeKey: StationId = theme ?? project?.station ?? 'mission-control';
  const cfg = THEME_CONFIG[activeThemeKey];

  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [imageIndex, setImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const rafRef = useRef<number | null>(null);
  const isJumpingRef = useRef(false);
  const jumpTimerRef = useRef<number | null>(null);

  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = lightboxOpen;

  const storySections = useMemo(() => (project ? buildStorySections(project) : []), [project]);
  const images = project?.images ?? [];
  const externalLinks = useMemo(
    () => (project?.links ?? []).filter((l) => !isDisallowedLink(l)),
    [project]
  );

  // Station Prev/Next stepping
  const siblingIndex = useMemo(() => {
    if (!project || stationProjects.length < 2) return -1;
    return stationProjects.findIndex((p) => p.id === project.id);
  }, [project, stationProjects]);

  const prevProject =
    siblingIndex >= 0
      ? stationProjects[(siblingIndex - 1 + stationProjects.length) % stationProjects.length]
      : null;
  const nextProject =
    siblingIndex >= 0 ? stationProjects[(siblingIndex + 1) % stationProjects.length] : null;

  // Reset per-project state
  useEffect(() => {
    if (!project) return;
    setActiveSectionId(storySections[0]?.id ?? '');
    setImageIndex(storySections[0]?.imageIndex ?? 0);
    setFailedImages({});
    setLightboxOpen(false);
    setLightboxZoomed(false);
    setCopiedLink(false);
    isJumpingRef.current = false;
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
  }, [project, storySections]);

  const isOpen = Boolean(project);

  // Capture/restore focus cleanly on open -> close transitions only
  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 20);
    return () => {
      window.clearTimeout(focusTimer);
      prevFocusRef.current?.focus?.({ preventScroll: true });
      prevFocusRef.current = null;
    };
  }, [isOpen]);

  // Keyboard navigation (Esc, Lightbox arrows, Tab focus trap)
  useEffect(() => {
    if (!project) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (suspendEscape) return;
        e.preventDefault();
        if (lightboxOpenRef.current) {
          setLightboxOpen(false);
          setLightboxZoomed(false);
        } else {
          onClose();
        }
        return;
      }

      if (lightboxOpenRef.current && images.length > 1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxZoomed(false);
          setImageIndex((prev) => (prev + 1) % images.length);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxZoomed(false);
          setImageIndex((prev) => (prev - 1 + images.length) % images.length);
          return;
        }
      }

      if (e.key === 'Tab' && dialogRef.current && !lightboxOpenRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, images.length, onClose, suspendEscape]);

  // IntersectionObserver sync for sticky jump rail + paired sticky visual plate
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!project || !root || storySections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const cancelJumpLock = () => {
      if (isJumpingRef.current) {
        isJumpingRef.current = false;
        if (jumpTimerRef.current !== null) {
          window.clearTimeout(jumpTimerRef.current);
          jumpTimerRef.current = null;
        }
      }
    };

    root.addEventListener('wheel', cancelJumpLock, { passive: true });
    root.addEventListener('touchstart', cancelJumpLock, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        if (isJumpingRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0];
        if (!top) return;
        const secId = top.target.getAttribute('data-story-id');
        if (!secId) return;
        setActiveSectionId(secId);
        const match = storySections.find((s) => s.id === secId);
        if (match && typeof match.imageIndex === 'number' && match.imageIndex < images.length) {
          setImageIndex(match.imageIndex);
        }
      },
      {
        root,
        rootMargin: '-18% 0px -58% 0px',
        threshold: 0.05,
      }
    );

    for (const sec of storySections) {
      const el = sectionRefs.current[sec.id];
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
      root.removeEventListener('wheel', cancelJumpLock);
      root.removeEventListener('touchstart', cancelJumpLock);
    };
  }, [project, storySections, images.length]);

  // Compositor-only reading progress bar (mutates transform directly inside rAF — zero React re-renders)
  const handleScrollProgress = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const scroller = scrollContainerRef.current;
      const bar = progressBarRef.current;
      if (!scroller || !bar) return;
      const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      const ratio = Math.min(1, Math.max(0, scroller.scrollTop / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  const handleJumpToSection = useCallback(
    (sec: StorySection) => {
      setActiveSectionId(sec.id);
      if (typeof sec.imageIndex === 'number' && sec.imageIndex < images.length) {
        setImageIndex(sec.imageIndex);
      }
      isJumpingRef.current = true;
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
      jumpTimerRef.current = window.setTimeout(() => {
        isJumpingRef.current = false;
        jumpTimerRef.current = null;
      }, 650);
      sectionRefs.current[sec.id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [images.length]
  );

  const handleCopyDeepLink = useCallback(() => {
    if (!project || typeof window === 'undefined') return;
    const url = `${window.location.origin}${window.location.pathname}#${project.station}/${project.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }, [project]);

  const currentImage = images[imageIndex];
  const primaryStack = project?.tags.slice(0, 3).join(' · ') || project?.category || '—';
  const keyResult = project?.metrics?.[0]
    ? `${project.metrics[0].value} (${project.metrics[0].label})`
    : project?.isFlagship
      ? 'Flagship Build'
      : project?.category || 'Verified';

  const registerSectionId =
    storySections.find(
      (s) => s.id === 'architecture' || /architecture|register/i.test(s.title)
    )?.id ?? storySections[0]?.id;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#070A10]/95 p-2 sm:p-5"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <LayoutGroup id={`modal-${project.id}`}>
            <motion.div
              ref={dialogRef}
              key={project.id}
              initial={{ opacity: 0, scale: 0.975, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
              onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border text-slate-100"
            style={{ backgroundColor: cfg.surface, borderColor: cfg.border }}
          >
            {/* Top hairline 2px reading progress bar */}
            <div className="h-[2px] w-full bg-white/5">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left"
                style={{ backgroundColor: cfg.accent, transform: 'scaleX(0)' }}
              />
            </div>

            {/* Header */}
            <div
              className="flex items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-6 sm:py-4"
              style={{ borderColor: cfg.border }}
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                  <span style={{ color: cfg.accent }}>{cfg.label}</span>
                  {project.isNew && (
                    <span
                      className="rounded px-1.5 py-0.5 font-semibold text-[#0B0F17]"
                      style={{ backgroundColor: cfg.accent }}
                    >
                      NEW
                    </span>
                  )}
                  {project.isFlagship && (
                    <span className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-slate-200">
                      FLAGSHIP
                    </span>
                  )}
                  {project.channelLabel && (
                    <span className="rounded border border-white/15 bg-black/40 px-1.5 py-0.5 text-slate-300">
                      {project.channelLabel}
                    </span>
                  )}
                </div>
                <h2
                  id="project-modal-title"
                  className="font-display text-lg font-bold tracking-tight text-white sm:text-2xl"
                >
                  {project.title}
                </h2>
                {project.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">{project.subtitle}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyDeepLink}
                  aria-label="Copy deep link to this project"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-200 transition-transform duration-100 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  {copiedLink ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5"
                        style={{ color: '#4ADE80' }}
                        aria-hidden="true"
                      />
                      <span className="text-[#4ADE80]">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Copy Link</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project dossier"
                  className="rounded-md border border-white/15 bg-white/5 p-1.5 text-slate-300 transition-transform duration-100 hover:text-white active:scale-[0.95] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScrollProgress}
              className="flex-1 overflow-y-auto scroll-smooth"
            >
              {/* 4-Column JetBrains Mono Spec Strip */}
              <div
                className="grid grid-cols-2 divide-x divide-y border-b sm:grid-cols-4 sm:divide-y-0"
                style={{ borderColor: cfg.border, backgroundColor: cfg.panel }}
              >
                {[
                  {
                    label: 'ROLE',
                    value: project.role || project.courseOrContext || 'Hardware & Systems Engineer',
                  },
                  { label: 'TIMELINE', value: project.date || 'Verified Build' },
                  { label: 'PRIMARY STACK', value: primaryStack },
                  { label: 'KEY RESULT', value: keyResult },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="min-w-0 px-4 py-3"
                    style={{ borderColor: cfg.border }}
                  >
                    <div className="font-mono text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                      {spec.label}
                    </div>
                    <div
                      className="tabular mt-0.5 truncate font-mono text-[11px] font-semibold text-white"
                      title={spec.value}
                    >
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Sticky Section Jump Rail */}
              {storySections.length > 1 && (
                <nav
                  aria-label="Story section jump rail"
                  className="no-scrollbar sticky top-0 z-20 flex items-center gap-1 overflow-x-auto border-b px-4 py-2 sm:px-6"
                  style={{ backgroundColor: cfg.surface, borderColor: cfg.border }}
                >
                  {storySections.map((sec) => {
                    const isActive = activeSectionId === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleJumpToSection(sec)}
                        className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                          isActive ? 'text-[#0B0F17]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`modal-jump-pill-${project.id}`}
                            transition={TACTILE_SPRING}
                            className="absolute inset-0 -z-10 rounded"
                            style={{ backgroundColor: cfg.accent }}
                          />
                        )}
                        <span className="tabular font-bold">{sec.code}</span>
                        <span>{sec.title}</span>
                      </button>
                    );
                  })}
                </nav>
              )}

              <div className="space-y-6 p-4 sm:p-6">
                {/* Pinned Video Stage whenever videos exist */}
                {project.videos && project.videos.length > 0 && (
                  <section aria-label="Project demo videos" className="space-y-3">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                      LIVE HARDWARE &amp; DEMO STAGE
                    </div>
                    <div
                      className={`grid gap-4 ${
                        project.videos.length > 1 ? 'lg:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {project.videos.map((video, i) => (
                        <ProjectVideoPlayer
                          key={`${video.expectedFilePath}-${i}`}
                          video={video}
                          theme={activeThemeKey}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Two-Column Scroll-Paired Storytelling Split */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                  {/* Left Story Column */}
                  <div className="space-y-7 lg:col-span-6">
                    {storySections.map((sec) => {
                      const isActive = activeSectionId === sec.id;
                      const showRegisterBlock =
                        sec.id === registerSectionId &&
                        ((project.engineerDetails.registerMap &&
                          project.engineerDetails.registerMap.length > 0) ||
                          project.hasTimerWidget);

                      return (
                        <article
                          key={sec.id}
                          data-story-id={sec.id}
                          ref={(el) => {
                            sectionRefs.current[sec.id] = el;
                          }}
                          className="relative scroll-mt-16 pl-4 sm:pl-5"
                        >
                          {/* Subtle base rail */}
                          <span
                            className="absolute inset-y-0 left-0 w-[2px] rounded-full bg-white/10"
                            aria-hidden="true"
                          />
                          {/* Gliding 2px active vertical accent rail */}
                          {isActive && (
                            <motion.span
                              layoutId={`modal-story-rail-${project.id}`}
                              transition={TACTILE_SPRING}
                              className="absolute inset-y-0 left-0 w-[2px] rounded-full"
                              style={{ backgroundColor: cfg.accent }}
                              aria-hidden="true"
                            />
                          )}

                          <div
                            className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest"
                            style={{ color: isActive ? cfg.accent : '#94A3B8' }}
                          >
                            {sec.code} // {sec.title}
                          </div>

                          <h3 className="font-display text-lg font-bold tracking-tight text-white">
                            {sec.title}
                          </h3>

                          {sec.body.length > 0 && (
                            <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-300">
                              {sec.body.map((para, idx) => (
                                <p key={idx}>{para}</p>
                              ))}
                            </div>
                          )}

                          {sec.bullets && sec.bullets.length > 0 && (
                            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                              {sec.bullets.map((bullet, idx) => (
                                <li key={idx} className="flex gap-2.5">
                                  <span
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: cfg.accent }}
                                    aria-hidden="true"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Register Map + Live Timer Widget inline in Architecture section */}
                          {showRegisterBlock && (
                            <div className="mt-4 space-y-4">
                              {project.engineerDetails.registerMap &&
                                project.engineerDetails.registerMap.length > 0 && (
                                  <div
                                    className="overflow-x-auto rounded-lg border"
                                    style={{ borderColor: cfg.border }}
                                  >
                                    <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                                      <thead className="bg-black/45 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                        <tr>
                                          <th className="px-2.5 py-2">Addr</th>
                                          <th className="px-2.5 py-2">Register</th>
                                          <th className="px-2.5 py-2">Access</th>
                                          <th className="px-2.5 py-2">Purpose</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-white/10">
                                        {project.engineerDetails.registerMap.map((reg) => (
                                          <tr key={reg.address}>
                                            <td
                                              className="tabular whitespace-nowrap px-2.5 py-2 font-mono font-semibold"
                                              style={{ color: cfg.accent }}
                                            >
                                              {reg.address}
                                            </td>
                                            <td className="whitespace-nowrap px-2.5 py-2 font-mono text-white">
                                              {reg.name}
                                            </td>
                                            <td className="px-2.5 py-2 font-mono">
                                              <span className="rounded border border-white/15 bg-black/40 px-1.5 py-0.5 text-[10px] text-slate-200">
                                                {reg.access}
                                              </span>
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-300">
                                              <span className="font-medium text-white">
                                                {reg.purpose}:
                                              </span>{' '}
                                              {reg.details}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}

                              {project.hasTimerWidget && <TimerRegisterWidget className="w-full" />}
                            </div>
                          )}
                        </article>
                      );
                    })}

                    {/* Metrics & Tags summary footer in left column */}
                    {((project.metrics && project.metrics.length > 0) || project.tags.length > 0) && (
                      <section
                        className="rounded-lg border p-4"
                        style={{ borderColor: cfg.border, backgroundColor: cfg.panel }}
                      >
                        {project.metrics && project.metrics.length > 0 && (
                          <div className="mb-3 grid grid-cols-2 gap-2">
                            {project.metrics.map((m) => (
                              <div
                                key={m.label}
                                className="rounded border bg-black/25 px-3 py-2"
                                style={{ borderColor: cfg.border }}
                              >
                                <div
                                  className="tabular font-mono text-sm font-bold"
                                  style={{ color: cfg.accent }}
                                >
                                  {m.value}
                                </div>
                                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                                  {m.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border bg-black/30 px-2 py-0.5 font-mono text-[10px] text-slate-200"
                              style={{ borderColor: cfg.border }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Right Sticky Visual Plate */}
                  <div className="space-y-3 lg:sticky lg:top-14 lg:col-span-6">
                    <div
                      className="overflow-hidden rounded-lg border"
                      style={{ borderColor: cfg.border, backgroundColor: cfg.panel }}
                    >
                      <div
                        className="relative aspect-[4/3] w-full overflow-hidden"
                        style={{
                          backgroundColor:
                            currentImage?.presentation === 'schematic' ? '#F8FAFC' : '#0B0E12',
                        }}
                      >
                        {images.length > 0 && currentImage && !failedImages[imageIndex] ? (
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                              key={`${project.id}-plate-${imageIndex}`}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                              className="h-full w-full"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setLightboxZoomed(false);
                                  setLightboxOpen(true);
                                }}
                                aria-label={`Open zoom lightbox for ${currentImage.alt}`}
                                className="group/zoom relative block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                              >
                                <FramedProjectImage
                                  image={currentImage}
                                  fallbackIndex={imageIndex}
                                  theme={activeThemeKey}
                                  priority
                                  showPlateCaption={false}
                                  onError={() =>
                                    setFailedImages((prev) => ({ ...prev, [imageIndex]: true }))
                                  }
                                />
                                <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded border border-white/25 bg-[#0B0F17]/90 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-white opacity-85 transition-opacity group-hover/zoom:opacity-100">
                                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                                  2× ZOOM
                                </span>
                              </button>
                            </motion.div>
                          </AnimatePresence>
                        ) : (
                          <ProjectHeroVisual
                            project={project}
                            theme={activeThemeKey}
                            aspectClassName="h-full w-full"
                            priority
                            autoPlayMs={0}
                            showVideoBadge={false}
                          />
                        )}
                      </div>

                      {/* Plate caption bar */}
                      <div
                        className="flex items-start justify-between gap-3 border-t px-3.5 py-2.5"
                        style={{ borderColor: cfg.border }}
                      >
                        <div className="min-w-0">
                          {currentImage?.figLabel && (
                            <div
                              className="font-mono text-[9px] font-semibold uppercase tracking-widest"
                              style={{ color: cfg.accent }}
                            >
                              {currentImage.figLabel}
                            </div>
                          )}
                          <p className="text-xs leading-snug text-slate-300">
                            {currentImage?.caption ||
                              currentImage?.alt ||
                              project.subtitle ||
                              project.title}
                          </p>
                        </div>
                        {images.length > 1 && (
                          <span className="tabular shrink-0 font-mono text-[10px] text-slate-400">
                            {imageIndex + 1}/{images.length}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail selector strip */}
                    {images.length > 1 && (
                      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                        {images.map((img, i) => {
                          const isSel = i === imageIndex;
                          return (
                            <button
                              key={`${img.url}-${i}`}
                              type="button"
                              onClick={() => setImageIndex(i)}
                              aria-label={`View figure ${i + 1}: ${img.alt}`}
                              className="relative h-14 w-20 shrink-0 overflow-hidden rounded border transition-transform duration-150 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                              style={{
                                borderColor: isSel ? cfg.accent : cfg.border,
                                opacity: isSel ? 1 : 0.62,
                                backgroundColor: img.presentation === 'schematic' ? '#F8FAFC' : '#0B0F17',
                              }}
                            >
                              {!failedImages[i] ? (
                                <img
                                  src={img.url}
                                  alt={img.alt}
                                  loading="lazy"
                                  decoding="async"
                                  onError={() =>
                                    setFailedImages((prev) => ({ ...prev, [i]: true }))
                                  }
                                  className="h-full w-full object-contain p-1"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center font-mono text-[9px] text-slate-400">
                                  {i + 1}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer: ← Prev / Next → + Live/Repo Links */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t bg-black/40 px-4 py-3 sm:px-6"
              style={{ borderColor: cfg.border }}
            >
              <div className="flex items-center gap-2">
                {prevProject && onSelectProject && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(prevProject)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-200 transition-transform duration-100 hover:text-white active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline max-w-[140px] truncate">{prevProject.title}</span>
                    <span className="sm:hidden">Prev</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {externalLinks.map((link) => {
                  const Icon = getLinkIcon(link.kind);
                  return (
                    <a
                      key={`${link.label}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/cta inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white transition-transform duration-100 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                      style={{ borderColor: `${cfg.accent}88` }}
                    >
                      <Icon
                        className="h-3.5 w-3.5 cta-arrow"
                        style={{ color: cfg.accent }}
                        aria-hidden="true"
                      />
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {nextProject && onSelectProject && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(nextProject)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-200 transition-transform duration-100 hover:text-white active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <span className="hidden sm:inline max-w-[140px] truncate">{nextProject.title}</span>
                    <span className="sm:hidden">Next</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Fullscreen 2x Click-to-Zoom Lightbox */}
          <AnimatePresence>
            {lightboxOpen && currentImage && !failedImages[imageIndex] && (
              <motion.div
                key="modal-lightbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-[#05070B]/98 p-4 sm:p-8"
                role="dialog"
                aria-modal="true"
                aria-label="Zoomed project figure"
              >
                <div className="fixed right-4 top-4 z-10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxZoomed((z) => !z);
                    }}
                    aria-label={lightboxZoomed ? 'Zoom out to 1x' : 'Zoom in to 2x'}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/85 px-2.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    {lightboxZoomed ? (
                      <>
                        <ZoomOut className="h-4 w-4" aria-hidden="true" />
                        <span>1×</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-4 w-4" aria-hidden="true" />
                        <span>2×</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxOpen(false);
                      setLightboxZoomed(false);
                    }}
                    aria-label="Close zoomed image"
                    className="rounded-md border border-white/25 bg-black/85 p-2 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxZoomed(false);
                        setImageIndex((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      aria-label="Previous figure"
                      className="fixed left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-black/85 p-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxZoomed(false);
                        setImageIndex((prev) => (prev + 1) % images.length);
                      }}
                      aria-label="Next figure"
                      className="fixed right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-black/85 p-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}

                <div
                  className={`flex max-h-[82vh] max-w-[92vw] overflow-auto rounded border border-white/15 ${
                    lightboxZoomed ? 'items-start justify-start' : 'items-center justify-center'
                  }`}
                  style={{
                    backgroundColor:
                      currentImage.presentation === 'schematic' ? '#F8FAFC' : '#05070B',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxZoomed((z) => !z);
                  }}
                >
                  <img
                    src={currentImage.url}
                    alt={currentImage.alt}
                    className={`object-contain ${
                      lightboxZoomed
                        ? 'w-[175%] min-w-[1600px] max-w-none cursor-zoom-out'
                        : 'max-h-[80vh] max-w-[90vw] cursor-zoom-in'
                    }`}
                  />
                </div>

                <p className="mt-3 max-w-3xl text-center text-xs text-slate-300">
                  {currentImage.figLabel ? `${currentImage.figLabel} · ` : ''}
                  {currentImage.caption || currentImage.alt}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          </LayoutGroup>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ProjectModal;
