import { memo, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CircuitBoard,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  FileText,
} from 'lucide-react';
import type { Project, ProjectLink, StationViewProps } from '../../types/portfolio';
import { ProjectHeroVisual } from '../MediaViewer';
import { TimerRegisterWidget } from '../TimerRegisterWidget';
import {
  ARCHITECTURAL_EASE,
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

const SignalTraceRail = memo(function SignalTraceRail({
  active,
  delay = 0,
  copper = false,
}: {
  active: boolean;
  delay?: number;
  copper?: boolean;
}) {
  const beadColor = copper ? '#E6AC72' : '#D4AF37';

  return (
    <div
      aria-hidden="true"
      className="relative h-[2px] w-full overflow-hidden bg-[#242C3D]"
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: copper
            ? 'linear-gradient(90deg, rgba(184,115,51,0.15) 0%, rgba(184,115,51,0.8) 50%, rgba(184,115,51,0.15) 100%)'
            : 'linear-gradient(90deg, rgba(212,175,55,0.15) 0%, rgba(212,175,55,0.85) 50%, rgba(212,175,55,0.15) 100%)',
        }}
      />
      <motion.span
        className="pcb-bead absolute left-0 top-0 h-[2px] w-24"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${beadColor} 50%, transparent 100%)`,
        }}
        animate={
          active
            ? { x: ['-120%', '1400%'], opacity: [0, 0.95, 0.95, 0] }
            : { x: '-120%', opacity: 0 }
        }
        transition={
          active
            ? {
                duration: 4.8,
                delay,
                repeat: Infinity,
                repeatDelay: 1.6,
                ease: 'linear',
              }
            : { duration: 0 }
        }
      />
    </div>
  );
});

const FlagshipTimerCard = memo(function FlagshipTimerCard({
  project,
  highlighted,
  autoPlayMs,
  onSelectProject,
  registerRef,
}: {
  project: Project;
  highlighted: boolean;
  autoPlayMs: number;
  onSelectProject?: (project: Project) => void;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const pointerSheen = usePointerSheen<HTMLElement>();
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
      transition={{ duration: 0.28, delay: 0.045, ease: ARCHITECTURAL_EASE }}
      aria-labelledby={`sf-title-${project.id}`}
      className={`card-sheen card-lift group relative overflow-hidden border bg-[#121722] ${
        highlighted
          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#0B0E14]'
          : 'border-[#D4AF37]/50'
      }`}
    >
      {/* Clean Top Gold Edge Bar */}
      <span aria-hidden="true" className="block h-[2px] w-full bg-[#D4AF37]" />

      {/* Top IC Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] bg-[#0B0E14] px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="border border-[#D4AF37] bg-[#D4AF37]/15 px-2 py-0.5 font-bold text-[#E5C158]">
            U1
          </span>
          <span className="text-[#E2E8F0]">{project.category}</span>
          <span className="hidden text-[#475569] sm:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden text-[#E6AC72] sm:inline">CLK_10HZ</span>
          <span className="hidden text-[#E6AC72] sm:inline">BUS_16B</span>
          {project.isNew && (
            <span className="border border-[#D4AF37]/55 bg-[#D4AF37]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
              NEW
            </span>
          )}
          <span className="border border-[#B87333]/80 bg-[#B87333]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#E6AC72]">
            FLAGSHIP
          </span>
          {highlighted && (
            <span className="border border-[#D4AF37] bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0E14]">
              SELECTED
            </span>
          )}
        </div>

        <span className="font-mono text-[11px] tabular-nums text-[#E5C158]">
          ADDR 0x70–0x74
        </span>
      </div>

      {/* Balanced Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-[#242C3D] bg-[#0B0E14] lg:col-span-6 lg:border-b-0 lg:border-r">
          <ProjectHeroVisual
            project={project}
            theme="silicon-fab"
            aspectClassName="aspect-[16/10]"
            priority={true}
            autoPlayMs={autoPlayMs}
            onOpenVideo={() => onSelectProject?.(project)}
          />
        </div>

        <div className="flex flex-col p-6 lg:col-span-6 lg:p-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
            {project.courseOrContext && (
              <span className="text-[#E5C158]">{project.courseOrContext}</span>
            )}
            {project.date && (
              <span className="tabular-nums text-[#CBD5E1]">{project.date}</span>
            )}
            <span>REV 2.6</span>
          </div>

          <h2
            id={`sf-title-${project.id}`}
            style={DISPLAY_FONT_STYLE}
            className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#E2E8F0] sm:text-3xl"
          >
            {project.title}
          </h2>

          <p className="mt-2.5 line-clamp-2 text-sm leading-[1.6] text-[#CBD5E1] sm:text-[15px]">
            {project.recruiterSummary}
          </p>

          {/* Hairline Inline KPI Strip */}
          {visibleMetrics.length > 0 && (
            <dl className="mt-4 grid grid-cols-3 divide-x divide-[#242C3D] border-y border-[#242C3D] py-2.5">
              {visibleMetrics.map((metric) => (
                <div
                  key={`${project.id}-${metric.label}`}
                  className="min-w-0 px-2.5 first:pl-0 last:pr-0"
                >
                  <dt className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    {metric.label}
                  </dt>
                  <dd className="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums text-[#E5C158]">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Max 4 Tech Pills + Overflow */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-[#E2E8F0]"
              >
                {tag}
              </span>
            ))}
            {extraTagCount > 0 && (
              <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#94A3B8]">
                +{extraTagCount}
              </span>
            )}
          </div>

          <div className="mt-auto pt-6">
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#242C3D] pt-4">
              {onSelectProject && (
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0E14] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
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
                  className="inline-flex items-center gap-1.5 border border-[#242C3D] bg-[#0B0E14] px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] text-[#E5C158] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                >
                  {link.kind === 'live' ? 'Live App' : 'Repo'}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
});

const SchematicModuleCard = memo(function SchematicModuleCard({
  project,
  designator,
  index,
  highlighted,
  autoPlayMs,
  onSelectProject,
  registerRef,
}: {
  project: Project;
  designator: string;
  index: number;
  highlighted: boolean;
  autoPlayMs: number;
  onSelectProject?: (project: Project) => void;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const pointerSheen = usePointerSheen<HTMLElement>();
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
        delay: Math.min((index + 2) * 0.045, 0.32),
        ease: ARCHITECTURAL_EASE,
      }}
      aria-labelledby={`sf-title-${project.id}`}
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }}
      className={`card-cv card-sheen card-lift group relative flex flex-col overflow-hidden border bg-[#121722] ${
        highlighted
          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#0B0E14]'
          : 'border-[#242C3D]'
      }`}
    >
      {/* Unified Top Copper Hairline Accent */}
      <span
        aria-hidden="true"
        className={`block h-[2px] w-full shrink-0 ${
          highlighted ? 'bg-[#D4AF37]' : 'bg-[#B87333]'
        }`}
      />

      {/* Clean Header Bar (zero cluttered dashed borders or nested pin boxes) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] bg-[#0B0E14] px-5 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="font-bold text-[#E5C158]">{designator}</span>
          <span className="text-[#475569]" aria-hidden="true">
            //
          </span>
          <span className="text-[#CBD5E1]">{project.category}</span>
          {highlighted && (
            <span className="border border-[#D4AF37] bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0E14]">
              ACTIVE
            </span>
          )}
        </div>
        {project.date && (
          <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
            {project.date}
          </span>
        )}
      </div>

      {/* Fixed 16:10 Media Frame */}
      <div className="border-b border-[#242C3D] bg-[#0B0E14]">
        <ProjectHeroVisual
          project={project}
          theme="silicon-fab"
          aspectClassName="aspect-[16/10]"
          autoPlayMs={autoPlayMs}
          onOpenVideo={() => onSelectProject?.(project)}
        />
      </div>

      {/* Unified Clean Card Body (matches Lab Bench / Hero rhythm) */}
      <div className="flex flex-1 flex-col p-6">
        {project.courseOrContext && (
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#94A3B8]">
            {project.courseOrContext}
          </div>
        )}

        <h3
          id={`sf-title-${project.id}`}
          style={DISPLAY_FONT_STYLE}
          className="mt-1.5 text-xl font-bold tracking-[-0.02em] text-[#E2E8F0]"
        >
          {project.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-[#CBD5E1]">
          {project.recruiterSummary}
        </p>

        {/* Max 4 Compact Tech Pills + Overflow */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1]"
            >
              {tag}
            </span>
          ))}
          {extraTagCount > 0 && (
            <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#94A3B8]">
              +{extraTagCount}
            </span>
          )}
        </div>

        {/* Bottom-Aligned Primary CTA with Kinetic Arrow */}
        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#242C3D] pt-4">
            {onSelectProject && (
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="inline-flex items-center gap-1.5 border border-[#D4AF37]/80 bg-[#D4AF37]/15 px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[#E5C158] transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
              >
                Open Project Dossier
                <ArrowUpRight className="cta-arrow h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {actionLinks.map((link) => (
              <a
                key={`${project.id}-lnk-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#242C3D] bg-[#0B0E14] px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] text-[#E2E8F0] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
              >
                {link.kind === 'live' ? 'Live' : 'Repo'}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
});

export function SiliconFabView({
  projects,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  const { flagshipProject, otherProjects } = useMemo(() => {
    const idx = projects.findIndex(
      (p) => p.hasTimerWidget === true || p.id.toLowerCase().includes('timer')
    );
    const chosenIdx =
      idx >= 0 ? idx : projects.findIndex((p) => Boolean(p.isFlagship));
    if (chosenIdx < 0) {
      return { flagshipProject: null as Project | null, otherProjects: projects };
    }
    return {
      flagshipProject: projects[chosenIdx],
      otherProjects: projects.filter((_, i) => i !== chosenIdx),
    };
  }, [projects]);

  const headerAmbientRef = useRef<HTMLDivElement>(null);
  const isHeaderActive = useVisibilityGate(headerAmbientRef);
  const busDividerRef = useRef<HTMLDivElement>(null);
  const isBusActive = useVisibilityGate(busDividerRef);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = cardRefs.current[highlightedProjectId];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedProjectId, flagshipProject, otherProjects]);

  return (
    <section
      aria-labelledby="silicon-fab-heading"
      className="cad-dot-grid relative min-h-[calc(100vh-3.5rem)] w-full overflow-x-hidden bg-[#0B0E14] text-[#E2E8F0]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(212, 175, 55, 0.14) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#D4AF37]/8 to-transparent"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* IC Schematic Title Block Header with Animated Signal Trace Rail */}
        <motion.header
          ref={headerAmbientRef}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
          className="overflow-hidden border border-[#D4AF37]/50 bg-[#121722]"
        >
          <SignalTraceRail active={isHeaderActive} />

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-[#242C3D] p-6 sm:p-8 lg:col-span-8 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="inline-flex items-center gap-2 border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-2.5 py-1 tracking-[0.14em] text-[#E5C158]">
                  <CircuitBoard className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  STA-02 // RTL &amp; EDA
                </span>
                <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-1 text-[#94A3B8]">
                  REV 2.6
                </span>
                <span className="hidden text-[#E6AC72] sm:inline">CLK_10HZ</span>
                <span className="hidden text-[#E6AC72] sm:inline">BUS_16B</span>
              </div>

              <h1
                id="silicon-fab-heading"
                style={DISPLAY_FONT_STYLE}
                className="mt-4 text-3xl font-bold tracking-[-0.02em] text-[#E2E8F0] sm:text-4xl lg:text-5xl"
              >
                Silicon Fab
              </h1>

              <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-[#CBD5E1] sm:text-base">
                RTL hardware peripherals, combinational and sequential logic design,
                and FPGA bus integration. Inspect schematics inside each dossier or
                clock the live 0x70–0x74 timer peripheral directly below.
              </p>

              {onNavigate && (
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-2 border border-[#242C3D] bg-[#0B0E14] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#CBD5E1] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Room View
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('datasheet')}
                    className="inline-flex items-center gap-2 border border-[#D4AF37]/60 bg-[#D4AF37]/10 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#E5C158] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Datasheet &amp; Resume
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-[#242C3D] bg-[#0B0E14] font-mono text-xs lg:col-span-4">
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  DWG NO
                </span>
                <span className="mt-1 block font-semibold tabular-nums text-[#E2E8F0]">
                  STA-02-EDA
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  REVISION
                </span>
                <span className="mt-1 block font-semibold tabular-nums text-[#E5C158]">
                  REV 2.6
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  MODULES
                </span>
                <span className="mt-1 block font-semibold tabular-nums text-[#E2E8F0]">
                  {String(projects.length).padStart(2, '0')} ICS
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  POWER RAILS
                </span>
                <span className="mt-1 block font-semibold text-[#E6AC72]">
                  VCC / GND
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  TARGET
                </span>
                <span className="mt-1 block font-semibold text-[#E2E8F0]">
                  DE10-LITE
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  BUS / CLK
                </span>
                <span className="mt-1 block font-semibold tabular-nums text-[#E5C158]">
                  16B / 10HZ
                </span>
              </div>
            </div>
          </div>

          <SignalTraceRail active={isHeaderActive} delay={2.2} copper />
        </motion.header>

        {/* Flagship Hero Card (U1) + Dedicated Interactive Bench */}
        {flagshipProject && (
          <div className="mt-8 space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
                <span className="flex items-center gap-2 text-[#E5C158]">
                  <Cpu className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  Primary Silicon Peripheral (U1)
                </span>
                <span className="tabular-nums">I/O MAP: 0x70–0x74</span>
              </div>

              <FlagshipTimerCard
                project={flagshipProject}
                highlighted={highlightedProjectId === flagshipProject.id}
                autoPlayMs={AUTO_PLAY_STAGGERS[0]}
                onSelectProject={onSelectProject}
                registerRef={(el) => {
                  cardRefs.current[flagshipProject.id] = el;
                }}
              />
            </div>

            {/* Dedicated Interactive EDA Hardware Bench */}
            <div
              aria-labelledby="timer-bench-heading"
              className="card-cv border border-[#D4AF37]/45 bg-[#121722] p-4 sm:p-5"
              style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 480px' }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-2.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                <h3
                  id="timer-bench-heading"
                  className="flex items-center gap-2 font-semibold text-[#E5C158]"
                >
                  <Clock className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  Interactive Hardware Bench // 0x70–0x74 SCOMP Timer
                </h3>
                <span className="text-[#94A3B8]">LIVE 10 HZ SIMULATION</span>
              </div>
              <TimerRegisterWidget className="w-full" />
            </div>
          </div>
        )}

        {/* Remaining Station 2 Modules (U2..U5) with Clean Unified Surface */}
        {otherProjects.length > 0 && (
          <div className="mt-10">
            <div ref={busDividerRef} className="mb-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
                <span className="flex items-center gap-2 text-[#E2E8F0]">
                  <CircuitBoard className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  Combinational, Sequential &amp; Power Modules
                </span>
                <span className="tabular-nums">
                  {otherProjects.map((_, i) => `U${i + 2}`).join(' · ')}
                </span>
              </div>
              <SignalTraceRail active={isBusActive} delay={0.8} copper />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {otherProjects.map((project, index) => (
                <SchematicModuleCard
                  key={project.id}
                  project={project}
                  designator={`U${flagshipProject ? index + 2 : index + 1}`}
                  index={index}
                  highlighted={highlightedProjectId === project.id}
                  autoPlayMs={
                    AUTO_PLAY_STAGGERS[(index + 1) % AUTO_PLAY_STAGGERS.length]
                  }
                  onSelectProject={onSelectProject}
                  registerRef={(el) => {
                    cardRefs.current[project.id] = el;
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {projects.length === 0 && (
          <div className="mt-8 border border-[#242C3D] bg-[#121722] p-10 text-center font-mono text-sm text-[#94A3B8]">
            NO SCHEMATIC MODULES ASSIGNED TO STA-02.
          </div>
        )}

        {/* Footer Silkscreen Drafting Bar */}
        {onNavigate && (
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#242C3D] pt-6 font-mono text-xs text-[#94A3B8]">
            <button
              type="button"
              onClick={() => onNavigate('mission-control')}
              className="inline-flex items-center gap-2 text-[#CBD5E1] transition-transform duration-150 hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              PREV: STA-01 MISSION CONTROL
            </button>
            <div className="hidden items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#64748B] sm:flex">
              <span>GND</span>
              <span>•</span>
              <span>SHEET 2 OF 5</span>
              <span>•</span>
              <span className="text-[#D4AF37]/80">DRC: CLEAN</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lab-bench')}
              className="inline-flex items-center gap-2 text-[#E5C158] transition-transform duration-150 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              NEXT: STA-03 LAB BENCH
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </footer>
        )}
      </div>
    </section>
  );
}
