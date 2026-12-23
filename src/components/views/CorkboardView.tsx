import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

/*
 * Pure CSS compositor-only animations (transform + opacity only).
 * Eliminates 24 Framer Motion spring instances and heavy multi-layer box-shadows
 * on rotated cards over dense radial-gradient pegboard tiles.
 */
const CORK_MOTION_CSS = `
.cb-card-shell {
  transform: rotate(var(--cb-tilt, 0deg)) translate3d(0, 0, 0) scale(1);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.cb-card-shell[data-active='true'] {
  transform: rotate(0deg) translate3d(0, -6px, 0) scale(1.015);
  z-index: 30;
}
.cb-back-1 {
  opacity: 0;
  transform: translate3d(0, 0, 0) rotate(0deg);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out;
}
.cb-back-2 {
  opacity: 0;
  transform: translate3d(0, 0, 0) rotate(0deg);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out;
}
.cb-card-shell[data-active='true'] .cb-back-1 {
  opacity: 0.92;
  transform: translate3d(-10px, -2px, 0) rotate(-4.5deg);
}
.cb-card-shell[data-active='true'] .cb-back-2 {
  opacity: 0.88;
  transform: translate3d(10px, -1px, 0) rotate(4deg);
}
.cb-pin-glint {
  opacity: 0;
  transform: scale(0.75);
  transition: transform 180ms ease-out, opacity 180ms ease-out;
}
.cb-card-shell[data-active='true'] .cb-pin-glint {
  opacity: 0.95;
  transform: scale(1.3);
}
@media (max-width: 767px) {
  .cb-card-shell {
    transform: rotate(0deg) translate3d(0, 0, 0) scale(1);
  }
  .cb-card-shell[data-active='true'] {
    transform: rotate(0deg) translate3d(0, -3px, 0) scale(1.01);
  }
  .cb-card-shell[data-active='true'] .cb-back-1,
  .cb-card-shell[data-active='true'] .cb-back-2 {
    opacity: 0;
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cb-card-shell,
  .cb-back-1,
  .cb-back-2,
  .cb-pin-glint {
    transition: none !important;
  }
}
`;

const PushPin = React.memo(function PushPin({ style }: { style: CardStyle }) {
  const palette = PIN_COLORS[style];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <span className="absolute left-1/2 top-2.5 h-3 w-3 -translate-x-1/3 rounded-full bg-black/35" />
      <span
        className="relative flex h-5 w-5 items-center justify-center rounded-full border"
        style={{
          borderColor: palette.ring,
          backgroundColor: palette.head,
        }}
      >
        <span
          className="h-1.5 w-1.5 -translate-x-[1px] -translate-y-[1px] rounded-full"
          style={{ backgroundColor: palette.highlight }}
        />
        <span className="cb-pin-glint pointer-events-none absolute -inset-1 rounded-full border border-white/80" />
      </span>
    </span>
  );
});

const BLUEPRINT_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(191,219,254,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,219,254,0.08) 1px, transparent 1px)',
  backgroundSize: '20px 20px',
};

const INDEX_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(to bottom, transparent, transparent 23px, rgba(30, 58, 95, 0.08) 24px)',
};

// Cached lightweight single-layer pegboard pattern (avoids heavy dual 11px radial-gradient rasterization)
const LIGHT_BOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#C8A97E',
  backgroundImage:
    'radial-gradient(rgba(92, 66, 36, 0.28) 1.25px, transparent 1.25px)',
  backgroundSize: '24px 24px',
};

const DARK_BOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#2A241E',
  backgroundImage:
    'radial-gradient(rgba(200, 169, 126, 0.14) 1.25px, transparent 1.25px)',
  backgroundSize: '24px 24px',
};

interface PinnedProjectCardProps {
  project: Project;
  index: number;
  cardStyle: CardStyle;
  tiltDeg: number;
  isLightCork: boolean;
  isHighlighted: boolean;
  onSelect: (project: Project) => void;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}

const PinnedProjectCard = React.memo(function PinnedProjectCard({
  project,
  index,
  cardStyle,
  tiltDeg,
  isLightCork,
  isHighlighted,
  onSelect,
  registerRef,
}: PinnedProjectCardProps) {
  const [engaged, setEngaged] = useState(false);
  const isActive = engaged || isHighlighted;
  const visibleTags = project.tags.slice(0, 4);
  const extraTagCount = Math.max(0, project.tags.length - visibleTags.length);
  const imageCount = project.images?.length ?? 0;

  const surfaceClass =
    cardStyle === 'blueprint'
      ? 'bg-[#1E3A5F] text-[#F1F5F9] border border-[#93C5FD]/40'
      : cardStyle === 'sticky'
        ? 'bg-[#FDE68A] text-[#1C1917] border border-[#D97706]/35'
        : 'bg-[#FAF6EE] text-[#1C1917] border border-[#1F1A15]/20';

  const subtextClass = cardStyle === 'blueprint' ? 'text-[#DBEAFE]' : 'text-[#44403C]';
  const metaClass = cardStyle === 'blueprint' ? 'text-[#BFDBFE]' : 'text-[#57534E]';
  const tapeClass =
    cardStyle === 'blueprint'
      ? 'bg-[#93C5FD]/20 text-[#E0F2FE] border-[#93C5FD]/35'
      : cardStyle === 'sticky'
        ? 'bg-[#FEF9C3] text-[#451A03] border-[#B45309]/30'
        : 'bg-[#EAD9B7] text-[#3F2E16] border-[#B59467]/45';

  // Single crisp offset shadow on primary card only (zero heavy shadows on hidden backing cards)
  const cardShadow = isLightCork
    ? '0 8px 16px -8px rgba(58, 38, 16, 0.42)'
    : '0 10px 20px -10px rgba(0, 0, 0, 0.65)';

  const cardBgPattern =
    cardStyle === 'blueprint'
      ? BLUEPRINT_BG_STYLE
      : cardStyle === 'index'
        ? INDEX_BG_STYLE
        : undefined;

  const backingBg = cardStyle === 'blueprint' ? '#162C4A' : '#EFE7D8';
  const backingBorder =
    cardStyle === 'blueprint' ? 'rgba(147, 197, 253, 0.35)' : 'rgba(31, 26, 21, 0.22)';

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(project);
    }
  };

  return (
    <div
      className="cb-card-shell relative flex h-full"
      data-active={isActive ? 'true' : 'false'}
      style={{ '--cb-tilt': `${tiltDeg}deg`, zIndex: isActive ? 30 : 1 } as React.CSSProperties}
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={() => setEngaged(false)}
    >
      {/* Flat border-only backing frames (zero blurred box-shadow raster cost!) */}
      {imageCount > 1 && (
        <span
          aria-hidden="true"
          className="cb-back-1 pointer-events-none absolute inset-0 rounded-[3px] border"
          style={{ backgroundColor: backingBg, borderColor: backingBorder }}
        />
      )}
      {imageCount > 2 && (
        <span
          aria-hidden="true"
          className="cb-back-2 pointer-events-none absolute inset-0 rounded-[3px] border"
          style={{ backgroundColor: backingBg, borderColor: backingBorder }}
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
          boxShadow: cardShadow,
          ...cardBgPattern,
        }}
      >
        <PushPin style={cardStyle} />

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

        {/* Calm manual-only 16:10 full-fit CAD / Revit / Inventor visual */}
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

        <p className={`mt-2 line-clamp-2 text-[13px] leading-[1.55] ${subtextClass}`}>
          {project.recruiterSummary}
        </p>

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
  );
});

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
      className="relative min-h-screen w-full overflow-x-clip pb-20 pt-8"
      style={isLightCork ? LIGHT_BOARD_STYLE : DARK_BOARD_STYLE}
    >
      <style>{CORK_MOTION_CSS}</style>

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Pinned Workshop Title Card Header */}
        <header className="relative mb-12 pt-3">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-6 z-20 h-6 w-20 -rotate-3 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7] sm:left-12 sm:w-24"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 right-6 z-20 h-6 w-20 rotate-2 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7] sm:right-12 sm:w-24"
          />

          <div
            className="relative overflow-hidden rounded-sm border border-[#1F1A15]/20 bg-[#FAF6EE] px-5 py-6 text-[#1F1A15] sm:px-8 sm:py-7"
            style={{
              boxShadow: isLightCork
                ? '0 8px 18px -10px rgba(62, 42, 20, 0.42)'
                : '0 10px 22px -10px rgba(0, 0, 0, 0.65)',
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
        </header>

        {/* Tactile Pinned Cards Board Grid */}
        <div className="grid grid-cols-1 gap-10 px-2 pt-2 md:grid-cols-2 md:gap-11 lg:grid-cols-3 lg:gap-12">
          {cards.map(({ project, cardStyle, tiltDeg }, index) => (
            <PinnedProjectCard
              key={project.id}
              project={project}
              index={index}
              cardStyle={cardStyle}
              tiltDeg={tiltDeg}
              isLightCork={isLightCork}
              isHighlighted={highlightedProjectId === project.id}
              onSelect={handleSelectProject}
              registerRef={registerRef}
            />
          ))}
        </div>

        {/* Bottom Workshop Footer Card */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 rounded-sm border border-[#1F1A15]/25 bg-[#FAF6EE] px-5 py-4 text-[#292524] shadow-sm sm:flex-row">
          <p className="font-mono text-xs uppercase tracking-wider tabular-nums">
            <span className="font-semibold text-[#1C1917]">{projects.length}</span> Archive Pieces
            Pinned · Surface{' '}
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
