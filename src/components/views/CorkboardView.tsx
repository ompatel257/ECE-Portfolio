import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  FileText,
  Moon,
  Paperclip,
  Ruler,
  Sun,
} from 'lucide-react';
import type { Project, StationViewProps } from '../../types/portfolio';

type CardStyle = 'blueprint' | 'sticky' | 'polaroid' | 'index';

const STYLE_CYCLE: CardStyle[] = ['blueprint', 'polaroid', 'sticky', 'index'];
const FALLBACK_TILTS = [-2.2, 1.8, -1.5, 2.4, -2.6, 1.3];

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
    return Math.max(-3, Math.min(3, project.tiltDeg));
  }
  return FALLBACK_TILTS[index % FALLBACK_TILTS.length];
}

const PIN_COLORS: Record<CardStyle, { head: string; highlight: string; ring: string }> = {
  blueprint: { head: '#D97706', highlight: '#FCD34D', ring: '#92400E' },
  polaroid: { head: '#DC2626', highlight: '#FCA5A5', ring: '#7F1D1D' },
  sticky: { head: '#2563EB', highlight: '#93C5FD', ring: '#1E3A8A' },
  index: { head: '#059669', highlight: '#6EE7B7', ring: '#064E3B' },
};

function PushPin({ style }: { style: CardStyle }) {
  const palette = PIN_COLORS[style];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      {/* Shadow on card */}
      <span className="absolute left-1/2 top-2.5 h-3.5 w-3.5 -translate-x-1/3 rounded-full bg-black/35 blur-[2px]" />
      {/* Pin head */}
      <span
        className="relative flex h-5 w-5 items-center justify-center rounded-full border shadow-md"
        style={{
          borderColor: palette.ring,
          background: `radial-gradient(circle at 35% 30%, ${palette.highlight} 0%, ${palette.head} 52%, ${palette.ring} 100%)`,
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white/45" />
      </span>
    </span>
  );
}

function CardPreviewImage({
  url,
  alt,
  cardStyle,
}: {
  url?: string;
  alt?: string;
  cardStyle: CardStyle;
}) {
  const [failed, setFailed] = useState(false);

  const isBlueprint = cardStyle === 'blueprint';

  if (!url || failed) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center rounded-sm border ${
          isBlueprint
            ? 'border-[#60A5FA]/40 bg-[#162B47] text-[#BFDBFE]'
            : 'border-[#1F1A15]/15 bg-[#EFE8D8] text-[#6B5B47]'
        }`}
      >
        {isBlueprint ? (
          <Ruler className="mb-1.5 h-7 w-7 opacity-80" aria-hidden="true" />
        ) : (
          <Compass className="mb-1.5 h-7 w-7 opacity-80" aria-hidden="true" />
        )}
        <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">
          {isBlueprint ? 'CAD Blueprint' : 'Archive Sheet'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-sm border ${
        isBlueprint ? 'border-[#93C5FD]/40 bg-[#102036]' : 'border-[#1F1A15]/15 bg-[#E7DEC8]'
      }`}
    >
      <img
        src={url}
        alt={alt ?? 'Project preview'}
        loading="lazy"
        onError={() => setFailed(true)}
        className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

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
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();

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
      const el = cardRefs.current[highlightedProjectId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedProjectId]);

  const boardStyle = useMemo(() => {
    if (isLightCork) {
      return {
        backgroundColor: '#C8A97E',
        backgroundImage:
          'radial-gradient(rgba(92, 66, 36, 0.34) 1.35px, transparent 1.35px), radial-gradient(rgba(255, 244, 224, 0.28) 1px, transparent 1px)',
        backgroundSize: '20px 20px, 11px 11px',
        backgroundPosition: '0 0, 5px 7px',
      };
    }
    return {
      backgroundColor: '#2A241E',
      backgroundImage:
        'radial-gradient(rgba(15, 12, 9, 0.65) 1.4px, transparent 1.4px), radial-gradient(rgba(200, 169, 126, 0.14) 1px, transparent 1px)',
      backgroundSize: '20px 20px, 11px 11px',
      backgroundPosition: '0 0, 6px 6px',
    };
  }, [isLightCork]);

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
      className={`relative min-h-screen w-full overflow-x-clip pb-20 pt-8 transition-colors duration-300 ${
        isLightCork ? 'cork-texture-light' : 'cork-texture-dark'
      }`}
      style={boardStyle}
    >
      {/* Subtle workshop vignette around pegboard edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLightCork
            ? 'radial-gradient(circle at 50% 25%, rgba(255,250,238,0.18), rgba(92,66,36,0.28) 100%)'
            : 'radial-gradient(circle at 50% 25%, rgba(217,119,6,0.08), rgba(10,8,6,0.52) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Pinned Workshop Title Card Header */}
        <header className="relative mb-12 pt-3">
          {/* Masking tape strips holding the header note */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-6 z-20 h-6 w-20 -rotate-3 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7]/85 shadow-sm sm:left-12 sm:w-24"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 right-6 z-20 h-6 w-20 rotate-2 rounded-[2px] border border-[#B59467]/40 bg-[#EAD9B7]/85 shadow-sm sm:right-12 sm:w-24"
          />

          <div
            className="relative overflow-hidden rounded-sm border border-[#1F1A15]/20 bg-[#FAF6EE] px-5 py-6 text-[#1F1A15] sm:px-8 sm:py-7"
            style={{
              boxShadow: isLightCork
                ? '0 14px 28px -12px rgba(62, 42, 20, 0.45), 0 4px 10px -4px rgba(62, 42, 20, 0.28)'
                : '0 18px 36px -14px rgba(0, 0, 0, 0.72), 0 4px 12px -4px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* Subtle index-card red rule line */}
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
                  <span className="rounded-[2px] border border-[#1F1A15]/25 bg-[#FDE68A]/70 px-2 py-0.5 text-[#3F2E16]">
                    {projects.length} PINNED ARCHIVE SHEETS
                  </span>
                </div>

                <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#1C1917] sm:text-4xl">
                  Foundations &amp; CAD Archive
                </h1>
                <p className="mt-2.5 text-sm leading-[1.6] text-[#44403C] sm:text-[15px]">
                  Early drafting, Autodesk Inventor &amp; Revit modeling, architectural
                  renovations, and physical prototyping projects pinned here as the mechanical
                  foundation behind my current electrical engineering work. Click any sheet to
                  open its full notes and reflections.
                </p>
              </div>

              {/* Interactive Controls: Light/Dark Cork Toggle + Navigation */}
              <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-end">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isLightCork}
                  aria-label={toggleSurfaceLabel}
                  onClick={() => setIsLightCork((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-md border-2 border-[#1F1A15] bg-[#1F1A15] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FAF6EE] shadow-sm transition hover:bg-[#3B3026] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6EE]"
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

                <div className="flex flex-wrap items-center gap-2">
                  {onNavigate && (
                    <>
                      <button
                        type="button"
                        onClick={() => onNavigate('room')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#1F1A15]/30 bg-white/80 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] transition hover:border-[#1F1A15] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Room View
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('datasheet')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#1F1A15]/30 bg-white/80 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] transition hover:border-[#1F1A15] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Datasheet
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Pinned Cards Board Grid */}
        <div className="grid grid-cols-1 gap-9 px-1 pt-2 md:grid-cols-2 md:gap-10 lg:grid-cols-3 lg:gap-11">
          {cards.map(({ project, cardStyle, tiltDeg }, index) => {
            const isActive =
              hoveredId === project.id ||
              focusedId === project.id ||
              highlightedProjectId === project.id;
            const isHighlighted = highlightedProjectId === project.id;
            const appliedRotation = isDesktop && !isActive ? tiltDeg : 0;

            const surfaceClass =
              cardStyle === 'blueprint'
                ? 'bg-[#1E3A5F] text-[#F1F5F9] border border-[#93C5FD]/40'
                : cardStyle === 'sticky'
                  ? 'bg-[#FDE68A] text-[#1C1917] border border-[#D97706]/35'
                  : cardStyle === 'polaroid'
                    ? 'bg-[#FAF6EE] text-[#1C1917] border border-[#1F1A15]/15'
                    : 'bg-[#FAF6EE] text-[#1C1917] border border-[#1F1A15]/20';

            const subtextClass =
              cardStyle === 'blueprint' ? 'text-[#DBEAFE]' : 'text-[#44403C]';
            const metaClass =
              cardStyle === 'blueprint' ? 'text-[#BFDBFE]' : 'text-[#57534E]';
            const tapeClass =
              cardStyle === 'blueprint'
                ? 'bg-[#93C5FD]/20 text-[#E0F2FE] border-[#93C5FD]/35'
                : cardStyle === 'sticky'
                  ? 'bg-[#FEF9C3]/85 text-[#451A03] border-[#B45309]/30'
                  : 'bg-[#EAD9B7]/85 text-[#3F2E16] border-[#B59467]/40';

            const baseShadow = isLightCork
              ? '0 10px 20px -8px rgba(58, 38, 16, 0.42), 0 3px 6px -2px rgba(58, 38, 16, 0.25)'
              : '0 12px 24px -8px rgba(0, 0, 0, 0.65), 0 4px 8px -2px rgba(0, 0, 0, 0.45)';
            const liftedShadow = isLightCork
              ? '0 24px 40px -12px rgba(58, 38, 16, 0.55), 0 8px 18px -6px rgba(58, 38, 16, 0.35)'
              : '0 26px 46px -12px rgba(0, 0, 0, 0.85), 0 10px 20px -6px rgba(0, 0, 0, 0.55)';

            const cardBgPattern =
              cardStyle === 'blueprint'
                ? {
                    backgroundImage:
                      'linear-gradient(to right, rgba(191,219,254,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,219,254,0.12) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }
                : cardStyle === 'index'
                  ? {
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent, transparent 23px, rgba(30, 58, 95, 0.1) 24px)',
                    }
                  : undefined;

            return (
              <motion.div
                key={project.id}
                className="relative"
                style={{ zIndex: isActive ? 30 : 1 }}
                initial={reducedMotion ? false : { opacity: 0, y: 16, rotate: isDesktop ? tiltDeg : 0 }}
                animate={{
                  opacity: 1,
                  y: isActive ? -6 : 0,
                  rotate: appliedRotation,
                  scale: isActive ? 1.025 : 1,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 22,
                  mass: 0.7,
                  opacity: { duration: 0.25, delay: Math.min(index * 0.05, 0.3) },
                }}
              >
                <button
                  ref={(el) => {
                    cardRefs.current[project.id] = el;
                  }}
                  type="button"
                  onClick={() => onSelectProject?.(project)}
                  onMouseEnter={() => setHoveredId(project.id)}
                  onMouseLeave={() => setHoveredId((curr) => (curr === project.id ? null : curr))}
                  onFocus={() => setFocusedId(project.id)}
                  onBlur={() => setFocusedId((curr) => (curr === project.id ? null : curr))}
                  data-highlighted={isHighlighted ? 'true' : undefined}
                  aria-label={`Open ${project.title} project dossier`}
                  className={`group relative flex h-full w-full flex-col rounded-[3px] text-left transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-4 ${
                    isLightCork
                      ? 'focus-visible:ring-offset-[#C8A97E]'
                      : 'focus-visible:ring-offset-[#2A241E]'
                  } ${
                    cardStyle === 'polaroid' ? 'p-3.5 pb-6 pt-5' : 'p-5 pt-6'
                  } ${surfaceClass} ${isHighlighted ? 'ring-2 ring-[#F59E0B]' : ''}`}
                  style={{
                    boxShadow: isActive ? liftedShadow : baseShadow,
                    ...cardBgPattern,
                  }}
                >
                  {/* Realistic Push Pin */}
                  <PushPin style={cardStyle} />

                  {/* Sticky note adhesive band */}
                  {cardStyle === 'sticky' && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-[#F59E0B]/20"
                    />
                  )}

                  {/* Highlight tape flag */}
                  {isHighlighted && (
                    <span className="absolute -right-2 -top-2 z-20 rotate-6 rounded-[2px] border border-[#92400E]/40 bg-[#F59E0B] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1C1917] shadow">
                      Located
                    </span>
                  )}

                  {/* Top metadata stamp */}
                  <div className="mb-2.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider tabular-nums">
                    <span className={`font-semibold ${metaClass}`}>
                      {cardStyle === 'blueprint'
                        ? `DWG-${String(index + 1).padStart(2, '0')} // REV A`
                        : `SHEET ${String(index + 1).padStart(2, '0')}`}
                    </span>
                    <span className={metaClass}>{project.date || project.courseOrContext || ''}</span>
                  </div>

                  {/* Preview Image */}
                  <div className={cardStyle === 'polaroid' ? 'mb-3.5' : 'mb-3'}>
                    <CardPreviewImage
                      url={project.images[0]?.url}
                      alt={project.images[0]?.alt ?? project.title}
                      cardStyle={cardStyle}
                    />
                  </div>

                  {/* Title & Context */}
                  <h2 className="font-display text-lg font-bold leading-snug tracking-[-0.02em]">
                    {project.title}
                  </h2>

                  {project.courseOrContext && (
                    <p className={`mt-0.5 font-mono text-[11px] uppercase tracking-wide ${metaClass}`}>
                      {project.courseOrContext}
                    </p>
                  )}

                  {/* Short Summary */}
                  <p className={`mt-2 line-clamp-3 flex-1 text-[13px] leading-[1.55] ${subtextClass}`}>
                    {project.recruiterSummary}
                  </p>

                  {/* Masking-Tape Tag Strips */}
                  {project.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide ${tapeClass}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bottom action hint */}
                  <div
                    className={`mt-3.5 flex items-center justify-between border-t pt-2.5 font-mono text-[10px] uppercase tracking-wider ${
                      cardStyle === 'blueprint'
                        ? 'border-[#93C5FD]/30 text-[#DBEAFE]'
                        : 'border-[#1F1A15]/15 text-[#57534E]'
                    }`}
                  >
                    <span className="font-semibold">
                      {cardStyle === 'blueprint' ? 'Open Blueprint Notes' : 'Inspect Sheet'}
                    </span>
                    <span className="transition-transform group-hover:translate-x-0.5">→</span>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Workshop Footer Card */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 rounded-sm border border-[#1F1A15]/25 bg-[#FAF6EE]/95 px-5 py-4 text-[#292524] shadow-md sm:flex-row">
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
                className="rounded border border-[#1F1A15]/25 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] transition hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                ← Lab Bench
              </button>
              <button
                type="button"
                onClick={() => onNavigate('datasheet')}
                className="rounded border border-[#1F1A15]/25 bg-white px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#292524] transition hover:border-[#1F1A15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                Datasheet &amp; Resume
              </button>
              <button
                type="button"
                onClick={() => onNavigate('room')}
                className="rounded border border-[#1F1A15] bg-[#1F1A15] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FAF6EE] transition hover:bg-[#3B3026] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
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
