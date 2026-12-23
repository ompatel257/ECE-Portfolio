import { memo, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  ExternalLink,
  FileText,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import type { Project, ProjectLink, StationViewProps } from '../../types/portfolio';
import { ProjectHeroVisual } from '../MediaViewer';
import {
  ARCHITECTURAL_EASE,
  useCountUp,
  usePointerSheen,
  useVisibilityGate,
} from '../../lib/motion';

const DISPLAY_FONT_STYLE = {
  fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif",
};

const AUTO_PLAY_STAGGERS = [4400, 5300, 6100, 6900] as const;

function isCleanExternalLink(link: ProjectLink): boolean {
  const isAllowedKind = link.kind === 'live' || link.kind === 'repo';
  if (!isAllowedKind) return false;
  const lower = link.url.toLowerCase();
  return !lower.endsWith('.pdf') && !lower.includes('ece-portfolio');
}

const CountUpText = memo(function CountUpText({
  value,
  durationMs = 750,
}: {
  value: string;
  durationMs?: number;
}) {
  const match = useMemo(() => value.match(/^(\D*?)(\d+(?:\.\d+)?)([\s\S]*)$/), [value]);
  const numericTarget = match ? Number.parseFloat(match[2]) : 0;
  const hasDecimals = Boolean(match && match[2].includes('.'));
  const counted = useCountUp(numericTarget, durationMs);

  if (!match || !Number.isFinite(numericTarget)) {
    return <>{value}</>;
  }

  const formatted = hasDecimals
    ? counted.toFixed(1)
    : String(Math.round(counted));

  return (
    <>
      {match[1]}
      {formatted}
      {match[3]}
    </>
  );
});

const CountUpInteger = memo(function CountUpInteger({
  target,
  pad = 0,
  suffix = '',
  durationMs = 650,
}: {
  target: number;
  pad?: number;
  suffix?: string;
  durationMs?: number;
}) {
  const current = useCountUp(target, durationMs);
  const rounded = Math.round(current);
  const display = pad > 0 ? String(rounded).padStart(pad, '0') : String(rounded);
  return (
    <>
      {display}
      {suffix}
    </>
  );
});

const ReticleCorners = memo(function ReticleCorners({
  highlighted = false,
}: {
  highlighted?: boolean;
}) {
  const colorClass = highlighted ? 'border-[#38BDF8]' : 'border-[#38BDF8]/45';

  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l border-t ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 border-r border-t ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r ${colorClass}`}
      />
    </>
  );
});

const TelemetryProjectCard = memo(function TelemetryProjectCard({
  project,
  index,
  priority,
  highlighted,
  autoPlayMs,
  onSelectProject,
  registerRef,
}: {
  project: Project;
  index: number;
  priority: boolean;
  highlighted: boolean;
  autoPlayMs: number;
  onSelectProject?: (project: Project) => void;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const pointerSheen = usePointerSheen<HTMLElement>();
  const telemetryCode = `TLM-${String(index + 1).padStart(2, '0')}`;
  const visibleMetrics = (project.metrics ?? []).slice(0, 3);
  const visibleTags = project.tags.slice(0, 4);
  const extraTagCount = Math.max(0, project.tags.length - visibleTags.length);
  const actionLinks = project.links.filter(isCleanExternalLink);

  const assignCardRef = (el: HTMLElement | null) => {
    (pointerSheen.ref as MutableRefObject<HTMLElement | null>).current = el;
    registerRef(el);
  };

  return (
    <motion.article
      ref={assignCardRef}
      onPointerEnter={pointerSheen.onPointerEnter}
      onPointerMove={pointerSheen.onPointerMove}
      onPointerLeave={pointerSheen.onPointerLeave}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.045, 0.27),
        ease: ARCHITECTURAL_EASE,
      }}
      aria-labelledby={`mc-title-${project.id}`}
      style={
        priority
          ? undefined
          : { contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }
      }
      className={`card-sheen card-lift group relative flex flex-col overflow-hidden border bg-[#111827] ${
        priority ? '' : 'card-cv'
      } ${
        highlighted
          ? 'border-[#38BDF8] ring-2 ring-[#38BDF8] ring-offset-2 ring-offset-[#0B0F17]'
          : project.isFlagship
          ? 'border-[#38BDF8]/45'
          : 'border-[#1E293B]'
      }`}
    >
      {/* Subtle Top Telemetry Accent Rail */}
      <span
        aria-hidden="true"
        className={`h-[2px] w-full shrink-0 ${
          project.isFlagship || highlighted ? 'bg-[#38BDF8]' : 'bg-[#38BDF8]/45'
        }`}
      />
      <ReticleCorners highlighted={highlighted || Boolean(project.isFlagship)} />

      {/* Top Metadata Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0B0F17] px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="tabular-nums text-[#38BDF8]">{telemetryCode}</span>
          <span className="text-[#475569]" aria-hidden="true">
            //
          </span>
          <span className="text-[#CBD5E1]">{project.category}</span>
          {project.isNew && (
            <span className="border border-[#22C55E]/45 bg-[#22C55E]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#4ADE80]">
              NEW
            </span>
          )}
          {project.isFlagship && (
            <span className="border border-[#38BDF8]/45 bg-[#38BDF8]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
              FLAGSHIP
            </span>
          )}
          {highlighted && (
            <span className="border border-[#38BDF8] bg-[#38BDF8] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0F17]">
              LOCKED
            </span>
          )}
        </div>

        {project.date && (
          <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
            {project.date}
          </span>
        )}
      </div>

      {/* Fixed 16:10 Visual Frame */}
      <div className="border-b border-[#1E293B] bg-[#0B0F17]">
        <ProjectHeroVisual
          project={project}
          theme="mission-control"
          aspectClassName="aspect-[16/10]"
          priority={priority}
          autoPlayMs={autoPlayMs}
          onOpenVideo={() => onSelectProject?.(project)}
        />
      </div>

      {/* Clean Unified Card Body */}
      <div className="flex flex-1 flex-col p-6">
        {project.courseOrContext && (
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
            {project.courseOrContext}
          </div>
        )}

        <h2
          id={`mc-title-${project.id}`}
          style={DISPLAY_FONT_STYLE}
          className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#F8FAFC]"
        >
          {project.title}
        </h2>

        <p className="mt-2.5 line-clamp-2 text-sm leading-[1.6] text-[#CBD5E1]">
          {project.recruiterSummary}
        </p>

        {/* Inline Hairline KPI Row (no heavy nested boxes) */}
        {visibleMetrics.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 divide-x divide-[#1E293B] border-y border-[#1E293B] py-2.5">
            {visibleMetrics.map((metric) => (
              <div
                key={`${project.id}-${metric.label}`}
                className="min-w-0 px-2.5 first:pl-0 last:pr-0"
              >
                <dt className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                  {metric.label}
                </dt>
                <dd className="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums text-[#F8FAFC]">
                  <CountUpText value={metric.value} />
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Max 4 Compact Tech Pills + Overflow */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1]"
            >
              {tag}
            </span>
          ))}
          {extraTagCount > 0 && (
            <span className="border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#94A3B8]">
              +{extraTagCount}
            </span>
          )}
        </div>

        {/* Bottom-Aligned Primary CTA with Kinetic Arrow */}
        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#1E293B] pt-4">
            {onSelectProject && (
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="inline-flex items-center gap-2 border border-[#38BDF8] bg-[#38BDF8] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0F17] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
              >
                Open Project Dossier
                <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {actionLinks.map((link) => (
              <a
                key={`${project.id}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#0B0F17] px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] text-[#7DD3FC] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
              >
                {link.kind === 'live' ? 'Live App' : 'Repo'}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
});

export function MissionControlView({
  projects,
  profile,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  const orderedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      if (a.isFlagship && !b.isFlagship) return -1;
      if (!a.isFlagship && b.isFlagship) return 1;
      const orderA = a.featuredOrder ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.featuredOrder ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
  }, [projects]);

  const headerAmbientRef = useRef<HTMLDivElement>(null);
  const isAmbientActive = useVisibilityGate(headerAmbientRef);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = cardRefs.current[highlightedProjectId];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedProjectId, orderedProjects]);

  const flagshipCount = orderedProjects.filter((p) => p.isFlagship).length;
  const qaHighlight = useMemo(() => {
    const tester = orderedProjects.find((p) => p.id.includes('touch-screen'));
    return tester?.metrics?.[0]?.value ?? null;
  }, [orderedProjects]);

  const availabilityLabel = profile.availability
    ? profile.availability.toUpperCase().startsWith('AVAILABLE')
      ? profile.availability.toUpperCase()
      : `AVAILABLE: ${profile.availability.toUpperCase()}`
    : 'AVAILABLE: SUMMER 2027';

  const threadsDisplay =
    profile.threads && profile.threads.length > 0
      ? profile.threads.join(' & ')
      : 'Robotics & Circuit Tech';

  return (
    <section
      aria-labelledby="mission-control-heading"
      className="relative min-h-[calc(100vh-3.5rem)] w-full overflow-x-hidden bg-[#0B0F17] text-[#F8FAFC]"
    >
      {/* Static Telemetry Coordinate Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30,41,59,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.7) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#38BDF8]/10 to-transparent"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Station Header with Visibility-Gated HUD Scanline & Pulsing Beacon */}
        <motion.header
          ref={headerAmbientRef}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
          className="relative overflow-hidden border border-[#1E293B] bg-[#111827] p-6 sm:p-8"
        >
          <ReticleCorners highlighted />

          {/* Ultra-Subtle Sweeping HUD Scanline (GPU translate3d only, opacity 0.05) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#38BDF8] to-transparent opacity-[0.05]"
            animate={
              isAmbientActive
                ? { y: ['-100%', '420%'] }
                : { y: '-100%' }
            }
            transition={
              isAmbientActive
                ? { duration: 7, repeat: Infinity, ease: 'linear' }
                : { duration: 0 }
            }
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="inline-flex items-center gap-2 border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-1 tracking-[0.14em] text-[#38BDF8]">
                  <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                  STA-01 // TELEMETRY
                </span>

                <span className="inline-flex items-center gap-2 border border-[#22C55E]/40 bg-[#22C55E]/10 px-2.5 py-1 tracking-[0.08em] text-[#4ADE80]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    {isAmbientActive && (
                      <motion.span
                        className="absolute inline-flex h-full w-full rounded-full bg-[#22C55E]"
                        animate={{ scale: [1, 2.1], opacity: [0.65, 0] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                      />
                    )}
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
                  </span>
                  {availabilityLabel}
                </span>
              </div>

              <h1
                id="mission-control-heading"
                style={DISPLAY_FONT_STYLE}
                className="mt-4 text-3xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl lg:text-5xl"
              >
                Mission Control
              </h1>

              <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-[#CBD5E1] sm:text-base">
                Software architecture, privacy-first telemetry pipelines, and automated
                hardware QA platforms. Open any dossier to inspect full visuals,
                architecture specs, and engineering reflections.
              </p>
            </div>

            {onNavigate && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('room')}
                  className="inline-flex items-center gap-2 border border-[#1E293B] bg-[#0B0F17] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#CBD5E1] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  Room View
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('datasheet')}
                  className="inline-flex items-center gap-2 border border-[#38BDF8]/60 bg-[#38BDF8]/10 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#38BDF8] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Datasheet &amp; Resume
                </button>
              </div>
            )}
          </div>
        </motion.header>

        {/* Telemetry Metric Strip with Count-Up Numbers */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.045, ease: ARCHITECTURAL_EASE }}
          aria-label="Station telemetry metrics"
          className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Active Systems</span>
              <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
              <CountUpInteger target={orderedProjects.length} pad={2} />
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Flagships</span>
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                <CountUpInteger target={flagshipCount} pad={2} />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4ADE80]">
                ONLINE
              </span>
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>{qaHighlight ? 'Peak QA Speedup' : 'EE Threads'}</span>
              <Target className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-sm font-semibold leading-snug tabular-nums text-[#F8FAFC] sm:text-base">
              {qaHighlight ? <CountUpText value={qaHighlight} /> : threadsDisplay}
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Focus Threads</span>
              <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-sm font-semibold leading-snug text-[#4ADE80]">
              {threadsDisplay}
            </div>
          </div>
        </motion.div>

        {/* Grid Header */}
        <div className="mt-8 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#CBD5E1]">
            <Activity className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            Deployed Missions
            <span className="tabular-nums text-[#94A3B8]">
              ({orderedProjects.length})
            </span>
          </div>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.1em] text-[#94A3B8] sm:inline">
            SELECT DOSSIER FOR FULL STORY &amp; SPECS
          </span>
        </div>

        {/* Unified 2-Column Visual-First Bento Grid */}
        {orderedProjects.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {orderedProjects.map((project, index) => (
              <TelemetryProjectCard
                key={project.id}
                project={project}
                index={index}
                priority={index < 2}
                highlighted={highlightedProjectId === project.id}
                autoPlayMs={AUTO_PLAY_STAGGERS[index % AUTO_PLAY_STAGGERS.length]}
                onSelectProject={onSelectProject}
                registerRef={(el) => {
                  cardRefs.current[project.id] = el;
                }}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 border border-[#1E293B] bg-[#111827] p-10 text-center font-mono text-sm text-[#94A3B8]">
            NO TELEMETRY PAYLOADS ASSIGNED TO STA-01.
          </div>
        )}

        {/* Footer Station Handoff Bar */}
        {onNavigate && (
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-6 font-mono text-xs text-[#94A3B8]">
            <button
              type="button"
              onClick={() => onNavigate('room')}
              className="inline-flex items-center gap-2 text-[#CBD5E1] transition-transform duration-150 hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              BACK TO LAB ROOM
            </button>
            <div className="hidden text-[11px] uppercase tracking-[0.14em] text-[#64748B] sm:block">
              STA-01 // NOMINAL
            </div>
            <button
              type="button"
              onClick={() => onNavigate('silicon-fab')}
              className="inline-flex items-center gap-2 text-[#38BDF8] transition-transform duration-150 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              NEXT: STA-02 SILICON FAB
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </footer>
        )}
      </div>
    </section>
  );
}
