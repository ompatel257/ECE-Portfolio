import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, type MotionStyle } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Moon,
  Paperclip,
  Sun,
} from 'lucide-react';
import type { Project, StationViewProps } from '../../types/portfolio';
import { ProjectHeroVisual } from '../MediaViewer';
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from '../../lib/motion';

type CardStyle = 'blueprint' | 'sticky' | 'polaroid' | 'index';

const STYLE_CYCLE: CardStyle[] = ['blueprint', 'polaroid', 'sticky', 'index'];
const FALLBACK_TILTS = [-2.2, 1.8, -1.5, 2.4, -2.5, 1.3];
const STORAGE_KEY = 'om-portfolio-cork-theme';

function resolveCardStyle(project: Project, index: number): CardStyle {
  if (
    project.cardStyle === 'blueprint' ||
    project.cardStyle === 'sticky' ||
    project.cardStyle === 'polaroid' ||
    project.cardStyle === 'index'
  ) {
    return project.cardStyle;
  }
  return STYLE_CYCLE[index % STYLE_CYCLE.length];
}

function resolveTilt(project: Project, index: number): number {
  if (typeof project.tiltDeg === 'number' && Number.isFinite(project.tiltDeg)) {
    return Math.max(-2.5, Math.min(2.5, project.tiltDeg));
  }
  return FALLBACK_TILTS[index % FALLBACK_TILTS.length];
}

const PIN_COLORS: Record<CardStyle, { head: string; highlight: string; ring: string }> = {
  blueprint: { head: '#D97706', highlight: '#FCD34D', ring: '#92400E' },
  polaroid: { head: '#DC2626', highlight: '#FCA5A5', ring: '#7F1D1D' },
  sticky: { head: '#2563EB', highlight: '#93C5FD', ring: '#1E3A8A' },
  index: { head: '#059669', highlight: '#6EE7B7', ring: '#064E3B' },
};

const PushPin = React.memo(function PushPin({
  style,
  isActive,
}: {
  style: CardStyle;
  isActive: boolean;
}) {
  const palette = PIN_COLORS[style];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <span className="absolute left-1/2 top-2.5 h-3.5 w-3.5 -translate-x-1/3 rounded-full bg-black/35" />
      <span
        className="relative flex h-5 w-5 items-center justify-center rounded-full border shadow-md"
        style={{
          borderColor: palette.ring,
          background: `radial-gradient(circle at 35% 30%, ${palette.highlight} 0%, ${palette.head} 52%, ${palette.ring} 100%)`,
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
        {/* GPU opacity/scale accent glint on hover/focus */}
        <motion.span
          initial={false}
          animate={{
            opacity: isActive ? 0.95 : 0,
            scale: isActive ? 1.35 : 0.75,
          }}
          transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
          className="pointer-events-none absolute -inset-1 rounded-full border border-white/80"
        />
      </span>
    </span>
  );
});

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isDesktop;
}

const BLUEPRINT_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(191,219,254,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,219,254,0.11) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
};

const INDEX_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(to bottom, transparent, transparent 23px, rgba(30, 58, 95, 0.09) 24px)',
};

const CARD_CV_STYLE: MotionStyle = {
  contentVisibility: 'auto',
  containIntrinsicSize: 'auto 420px',
};

interface PinnedProjectCardProps {
  project: Project;
  index: number;
  cardStyle: CardStyle;
  tiltDeg: number;
  isDesktop: boolean;
  isLightCork: boolean;
  isHighlighted: boolean;
  reducedMotion: boolean;
  onSelect: (project: Project) => void;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}

const PinnedProjectCard = React.memo(function PinnedProjectCard({
  project,
  index,
  cardStyle,
  tiltDeg,
  isDesktop,
  isLightCork,
  isHighlighted,
  reducedMotion,
  onSelect,
  registerRef,
}: PinnedProjectCardProps) {
  const [engaged, setEngaged] = useState(false);
  const isActive = engaged || isHighlighted;
  const restingRotation = isDesktop ? tiltDeg : 0;
  const visibleTags = project.tags.slice(0, 4);
  const extraTagCount = Math.max(0, project.tags.length - visibleTags.length);
  const imageCount = project.images?.length ?? 0;

  const surfaceClass =
    cardStyle === 'blueprint'
      ? 'bg-[#1E3A5F] text-[#F1F5F9] border border-[#93C5FD]/40'
      : cardStyle === 'sticky'
        ? 'bg-[#FDE68A] text-[#1C1917] border border-[#D97706]/35'
        : cardStyle === 'polaroid'
          ? 'bg-[#FAF6EE] text-[#1C1917] border border-[#1F1A15]/15'
          : 'bg-[#FAF6EE] text-[#1C1917] border border-[#1F1A15]/20';

  const subtextClass = cardStyle === 'blueprint' ? 'text-[#DBEAFE]' : 'text-[#44403C]';
  const metaClass = cardStyle === 'blueprint' ? 'text-[#BFDBFE]' : 'text-[#57534E]';
  const tapeClass =
    cardStyle === 'blueprint'
      ? 'bg-[#93C5FD]/20 text-[#E0F2FE] border-[#93C5FD]/35'
      : cardStyle === 'sticky'
        ? 'bg-[#FEF9C3] text-[#451A03] border-[#B45309]/30'
        : 'bg-[#EAD9B7] text-[#3F2E16] border-[#B59467]/45';

  const staticShadow = isLightCork
    ? '0 12px 24px -10px rgba(58, 38, 16, 0.45), 0 4px 8px -3px rgba(58, 38, 16, 0.28)'
    : '0 14px 28px -10px rgba(0, 0, 0, 0.72), 0 4px 10px -3px rgba(0, 0, 0, 0.48)';

  const cardBgPattern =
    cardStyle === 'blueprint'
      ? BLUEPRINT_BG_STYLE
      : cardStyle === 'index'
        ? INDEX_BG_STYLE
        : undefined;

  const backingBg = cardStyle === 'blueprint' ? '#162C4A' : '#F3ECE0';
  const backingBorder =
    cardStyle === 'blueprint' ? 'rgba(147, 197, 253, 0.35)' : 'rgba(31, 26, 21, 0.2)';

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(project);
    }
  };

  return (
    <motion.div
      className={`pointer-events-none relative -m-8 flex p-8 ${index < 3 ? '' : 'card-cv'}`}
      style={{
        zIndex: isActive ? 30 : 1,
        ...(index < 3 ? undefined : CARD_CV_STYLE),
      }}
      initial={reducedMotion ? false : { opacity: 0, y: 14, rotate: restingRotation }}
      animate={{
        opacity: 1,
        y: isActive && !reducedMotion ? -6 : 0,
        rotate: isActive ? 0 : restingRotation,
        scale: isActive && !reducedMotion ? 1.015 : 1,
      }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              opacity: {
                duration: 0.28,
                delay: Math.min(index * 0.045, 0.36),
                ease: ARCHITECTURAL_EASE,
              },
              y: TACTILE_SPRING,
              rotate: TACTILE_SPRING,
              scale: TACTILE_SPRING,
            }
      }
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={() => setEngaged(false)}
    >
      {/* Subtle layered polaroid backing frames fanning out on hover/focus (transform + opacity only) */}
      <div className="pointer-events-auto relative flex h-full w-full flex-col">
        {imageCount > 1 && (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: isActive ? 0.92 : 0,
              x: isActive && isDesktop ? -10 : 0,
              y: isActive ? -2 : 0,
              rotate: isActive && isDesktop ? -5 : 0,
            }}
            transition={reducedMotion ? { duration: 0.01 } : TACTILE_SPRING}
            className="pointer-events-none absolute inset-0 rounded-[3px] border"
            style={{
              backgroundColor: backingBg,
              borderColor: backingBorder,
              boxShadow: staticShadow,
            }}
          />
        )}
        {imageCount > 2 && (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: isActive ? 0.9 : 0,
              x: isActive && isDesktop ? 10 : 0,
              y: isActive ? -1 : 0,
              rotate: isActive && isDesktop ? 4.5 : 0,
            }}
            transition={reducedMotion ? { duration: 0.01 } : TACTILE_SPRING}
            className="pointer-events-none absolute inset-0 rounded-[3px] border"
            style={{
              backgroundColor: backingBg,
              borderColor: backingBorder,
              boxShadow: staticShadow,
            }}
          />
        )}

        {/* Primary Pinned Sheet */}
        <div
          ref={(el) => registerRef(project.id, el)}
          role="button"
          tabIndex={0}
          onClick={() => onSelect(project)}
          onKeyDown={handleCardKeyDown}
          data-highlighted={isHighlighted ? 'true' : undefined}
          aria-label={`Open ${project.title} project dossier`}
          className={`group relative z-10 flex h-full w-full cursor-pointer flex-col rounded-[3px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-4 ${
            isLightCork
              ? 'focus-visible:ring-offset-[#C8A97E]'
              : 'focus-visible:ring-offset-[#2A241E]'
          } ${
            cardStyle === 'polaroid' ? 'p-3.5 pb-5 pt-5' : 'p-4 pt-6 sm:p-5 sm:pt-6'
          } ${surfaceClass} ${isHighlighted ? 'ring-2 ring-[#F59E0B]' : ''}`}
          style={{
            boxShadow: staticShadow,
            ...cardBgPattern,
          }}
        >
          <PushPin style={cardStyle} isActive={isActive} />

          {cardStyle === 'sticky' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-[#F59E0B]/20"
            />
          )}

          {isHighlighted && (
            <span className="absolute -right-2 -top-2 z-20 rotate-6 rounded-[2px] border border-[#92400E]/40 bg-[#F59E0B] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1C1917]">
              Located
            </span>
          )}

          {/* Top sheet stamp */}
          <div className="mb-2.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider tabular-nums">
            <span className={`font-semibold ${metaClass}`}>
              {cardStyle === 'blueprint'
                ? `DWG-${String(index + 1).padStart(2, '0')} // REV A`
                : `SHEET ${String(index + 1).padStart(2, '0')}`}
            </span>
            <span className={`truncate ${metaClass}`}>
              {imageCount > 1 ? `${imageCount} PHOTOS` : project.date || ''}
            </span>
          </div>

          {/* Calm manual-only 16:10 full-fit CAD / Revit / Inventor visual (no auto-cycling at rest!) */}
          <div
            className={`mb-3 overflow-hidden rounded-[2px] border ${
              cardStyle === 'blueprint' ? 'border-[#93C5FD]/40' : 'border-[#1F1A15]/15'
            }`}
          >
            <ProjectHeroVisual
              project={project}
              theme="corkboard"
              aspectClassName="aspect-[16/10]"
              priority={index < 3}
              autoPlay={false}
              showManualControlsOnHover
              onOpenVideo={() => onSelect(project)}
            />
          </div>

          <h2 className="font-display text-lg font-bold leading-snug tracking-[-0.02em]">
            {project.title}
          </h2>

          {project.courseOrContext && (
            <p className={`mt-0.5 truncate font-mono text-[10px] uppercase tracking-wide ${metaClass}`}>
              {project.courseOrContext}
            </p>
          )}

          {/* Locked line-clamp-2 summary */}
          <p className={`mt-2 line-clamp-2 text-[13px] leading-[1.55] ${subtextClass}`}>
            {project.recruiterSummary}
          </p>

          {/* Max 4 compact masking-tape pills + +N overflow badge */}
          {visibleTags.length > 0 && (
            <div className="mb-3.5 mt-3 flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide ${tapeClass}`}
                >
                  {tag}
                </span>
              ))}
              {extraTagCount > 0 && (
                <span
                  className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums ${tapeClass}`}
                >
                  +{extraTagCount}
                </span>
              )}
            </div>
          )}

          {/* Bottom-aligned dossier cue with kinetic arrow */}
          <div
            className={`mt-auto flex items-center justify-between border-t pt-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
              cardStyle === 'blueprint'
                ? 'border-[#93C5FD]/30 text-[#DBEAFE]'
                : 'border-[#1F1A15]/15 text-[#44403C]'
            }`}
          >
            <span>Open Project Dossier</span>
            <ArrowUpRight className="cta-arrow h-3.5 w-3.5" aria-hidden="true" />
          </div>
        </div>
      </div>
    </motion.div>
  );
});

const LIGHT_BOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#C8A97E',
  backgroundImage:
    'radial-gradient(rgba(92, 66, 36, 0.34) 1.35px, transparent 1.35px), radial-gradient(rgba(255, 244, 224, 0.28) 1px, transparent 1px)',
  backgroundSize: '20px 20px, 11px 11px',
  backgroundPosition: '0 0, 5px 7px',
};

const DARK_BOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#2A241E',
  backgroundImage:
    'radial-gradient(rgba(15, 12, 9, 0.65) 1.4px, transparent 1.4px), radial-gradient(rgba(200, 169, 126, 0.14) 1px, transparent 1px)',
  backgroundSize: '20px 20px, 11px 11px',
  backgroundPosition: '0 0, 6px 6px',
};

export function CorkboardView({
  projects,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  const [isLightCork, setIsLightCork] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'light';
    } catch {
      return false;
    }
  });
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const isDesktop = useIsDesktop();
  const reducedMotion = Boolean(useReducedMotion());

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    cardRefs.current[id] = el;
  }, []);

  const handleSelectProject = useCallback(
    (project: Project) => {
      onSelectProject?.(project);
    },
    [onSelectProject]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, isLightCork ? 'light' : 'dark');
    } catch {
      // ignore storage errors
    }
  }, [isLightCork]);

  useEffect(() => {
    if (!highlightedProjectId) return;
    const timer = window.setTimeout(() => {
      cardRefs.current[highlightedProjectId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedProjectId]);

  const cards = useMemo(
    () =>
      projects.map((project, index) => ({
        project,
        cardStyle: resolveCardStyle(project, index),
        tiltDeg: resolveTilt(project, index),
      })),
    [projects]
  );

  const toggleSurfaceLabel = isLightCork ? 'Switch to Dark Cork' : 'Switch to Light Cork';

  return (
    <section
      aria-label="The Scratchpad — Foundations and CAD Archive"
      className={`relative min-h-screen w-full overflow-x-clip pb-20 pt-8 ${
        isLightCork ? 'cork-texture-light' : 'cork-texture-dark'
      }`}
      style={isLightCork ? LIGHT_BOARD_STYLE : DARK_BOARD_STYLE}
    >
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Pinned Workshop Title Card Header */}
        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reducedMotion ? { duration: 0.01 } : { duration: 0.28, ease: ARCHITECTURAL_EASE }}
          className="relative mb-12 pt-3"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-6 z-20 h-6 w-20 -rotate-3 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7]/90 sm:left-12 sm:w-24"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 right-6 z-20 h-6 w-20 rotate-2 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7]/90 sm:right-12 sm:w-24"
          />

          <div
            className="relative overflow-hidden rounded-sm border border-[#1F1A15]/20 bg-[#FAF6EE] px-5 py-6 text-[#1F1A15] sm:px-8 sm:py-7"
            style={{
              boxShadow: isLightCork
                ? '0 14px 28px -12px rgba(62, 42, 20, 0.45), 0 4px 10px -4px rgba(62, 42, 20, 0.28)'
                : '0 18px 36px -14px rgba(0, 0, 0, 0.72), 0 4px 12px -4px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-12 h-px bg-[#DC2626]/20"
            />

            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
              <div className="max-w-2xl">
                <div className="mb-3 flex flex-wrap items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums">
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1E3A5F] px-2.5 py-0.5 text-[#F8FAFC]">
                    <Paperclip className="h-3 w-3" aria-hidden="true" />
                    STA-05 // THE SCRATCHPAD
                  </span>
                  <span className="rounded-[2px] border border-[#1F1A15]/25 bg-[#FDE68A] px-2 py-0.5 text-[#3F2E16]">
                    {projects.length} PINNED ARCHIVE SHEETS
                  </span>
                </div>

                <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#1C1917] sm:text-4xl">
                  Foundations &amp; CAD Archive
                </h1>
                <p className="mt-2.5 text-sm leading-[1.6] text-[#44403C]">
                  Drafting, Autodesk Inventor &amp; Revit modeling, architectural renovations, and
                  prototyping foundations. Hover any sheet to fan out its photos, or click to open
                  the full dossier.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-end">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isLightCork}
                  aria-label={toggleSurfaceLabel}
                  onClick={() => setIsLightCork((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-md border-2 border-[#1F1A15] bg-[#1F1A15] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FAF6EE] transition-transform duration-100 ease-out active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6EE]"
                >
                  {isLightCork ? (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                      Dark Cork
                    </>
                  ) : (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                      Light Cork
                    </>
                  )}
                </button>

                {onNavigate && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('room')}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#1F1A15]/30 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Room View
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('datasheet')}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#1F1A15]/30 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Datasheet
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.header>

        {/* Tactile Pinned Cards Board Grid */}
        <div className="grid grid-cols-1 gap-10 px-2 pt-2 md:grid-cols-2 md:gap-11 lg:grid-cols-3 lg:gap-12">
          {cards.map(({ project, cardStyle, tiltDeg }, index) => (
            <PinnedProjectCard
              key={project.id}
              project={project}
              index={index}
              cardStyle={cardStyle}
              tiltDeg={tiltDeg}
              isDesktop={isDesktop}
              isLightCork={isLightCork}
              isHighlighted={highlightedProjectId === project.id}
              reducedMotion={reducedMotion}
              onSelect={handleSelectProject}
              registerRef={registerRef}
            />
          ))}
        </div>

        {/* Bottom Workshop Footer Card */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 rounded-sm border border-[#1F1A15]/25 bg-[#FAF6EE] px-5 py-4 text-[#292524] shadow-md sm:flex-row">
          <p className="font-mono text-xs uppercase tracking-wider tabular-nums">
            <span className="font-semibold text-[#1C1917]">{projects.length}</span> Archive Pieces
            Pinned · Surface:{' '}
            <span className="font-semibold text-[#92400E]">
              {isLightCork ? 'Light Cork (#C8A97E)' : 'Dark Cork (#2A241E)'}
            </span>
          </p>

          {onNavigate && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('lab-bench')}
                className="rounded border border-[#1F1A15]/25 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                ← Lab Bench
              </button>
              <button
                type="button"
                onClick={() => onNavigate('datasheet')}
                className="rounded border border-[#1F1A15]/25 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                Datasheet &amp; Resume
              </button>
              <button
                type="button"
                onClick={() => onNavigate('room')}
                className="rounded border border-[#1F1A15] bg-[#1F1A15] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FAF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                Room View
              </button>
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}

export default CorkboardView;
