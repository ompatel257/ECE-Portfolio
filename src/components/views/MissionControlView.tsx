import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  FileText,
  Gauge,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  Wrench,
} from 'lucide-react';
import type {
  Project,
  ProjectImage,
  ProjectLink,
  StationViewProps,
  ViewMode,
} from '../../types/portfolio';
import { ViewModeToggle } from '../ViewModeToggle';

const DISPLAY_FONT_STYLE = {
  fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif",
};

function ReticleCorners({ highlighted = false }: { highlighted?: boolean }) {
  const colorClass = highlighted
    ? 'border-[#38BDF8]'
    : 'border-[#38BDF8]/45 group-hover:border-[#38BDF8]/85';

  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t transition-colors duration-200 ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-0 h-3 w-3 border-r border-t transition-colors duration-200 ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l transition-colors duration-200 ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r transition-colors duration-200 ${colorClass}`}
      />
    </>
  );
}

function ProjectThumbnail({
  image,
  compact = false,
}: {
  image: ProjectImage;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center border border-[#1E293B] bg-[#0B0F17]/80 font-mono text-xs text-[#94A3B8] ${
          compact ? 'h-32' : 'h-48'
        }`}
      >
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <ImageIcon className="h-5 w-5 text-[#38BDF8]/70" aria-hidden="true" />
          <span>MEDIA UNAVAILABLE</span>
        </div>
      </div>
    );
  }

  return (
    <figure className="group/img overflow-hidden border border-[#1E293B] bg-[#0B0F17]">
      <div className={`relative w-full overflow-hidden ${compact ? 'h-32' : 'h-48'}`}>
        <img
          src={image.url}
          alt={image.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover/img:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F17]/75 via-transparent to-transparent"
        />
      </div>
      {image.caption && (
        <figcaption className="border-t border-[#1E293B] px-3 py-2 font-mono text-[11px] text-[#94A3B8]">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}

function ConstellationBackdrop() {
  return (
    <div className="relative overflow-hidden border border-[#1E293B] bg-[#0B0F17] p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="relative flex items-center justify-between border-b border-[#1E293B] pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
        <span className="flex items-center gap-2 text-[#38BDF8]">
          <Radar className="h-3.5 w-3.5" aria-hidden="true" />
          SYS-TOPOLOGY
        </span>
        <span className="tabular-nums text-[#22C55E]">SYNC // OK</span>
      </div>

      <svg
        viewBox="0 0 360 156"
        className="relative mt-4 h-36 w-full"
        role="img"
        aria-label="Abstract telemetry node graph diagram"
      >
        <g stroke="#1E293B" strokeWidth="1.5">
          <line x1="40" y1="78" x2="118" y2="38" />
          <line x1="40" y1="78" x2="118" y2="118" />
          <line x1="118" y1="38" x2="215" y2="54" />
          <line x1="118" y1="118" x2="215" y2="102" />
          <line x1="118" y1="38" x2="215" y2="102" strokeDasharray="3 4" />
          <line x1="215" y1="54" x2="314" y2="78" />
          <line x1="215" y1="102" x2="314" y2="78" />
        </g>
        <g stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.5">
          <line x1="40" y1="78" x2="118" y2="38" />
          <line x1="118" y1="38" x2="215" y2="54" />
          <line x1="215" y1="54" x2="314" y2="78" />
        </g>
        {[
          { x: 40, y: 78, label: 'INGEST', color: '#38BDF8' },
          { x: 118, y: 38, label: 'PDF.JS', color: '#38BDF8' },
          { x: 118, y: 118, label: 'STRIP-ID', color: '#22C55E' },
          { x: 215, y: 54, label: 'RLS-DB', color: '#38BDF8' },
          { x: 215, y: 102, label: 'THREADS', color: '#94A3B8' },
          { x: 314, y: 78, label: 'LIVE UI', color: '#22C55E' },
        ].map((node) => (
          <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
            <circle r="11" fill="#111827" stroke={node.color} strokeWidth="1.5" />
            <circle r="3.5" fill={node.color} />
            <text
              y="24"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="9"
              fontFamily="'JetBrains Mono', monospace"
              letterSpacing="0.08em"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="relative mt-2 grid grid-cols-3 gap-2 border-t border-[#1E293B] pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
        <div>
          <span className="block text-[#CBD5E1]">CLIENT</span>
          <span>PRIVACY-1ST</span>
        </div>
        <div>
          <span className="block text-[#CBD5E1]">STORE</span>
          <span>RLS SYNC</span>
        </div>
        <div>
          <span className="block text-[#22C55E]">EDGE</span>
          <span>VERCEL</span>
        </div>
      </div>
    </div>
  );
}

function QaSpeedupPanel({ project }: { project: Project }) {
  const headlineMetric = project.metrics?.[0];

  return (
    <div className="relative overflow-hidden border border-[#1E293B] bg-[#0B0F17] p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="relative flex items-center justify-between border-b border-[#1E293B] pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
        <span className="flex items-center gap-2 text-[#38BDF8]">
          <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
          QA BENCHMARK
        </span>
        <span className="tabular-nums text-[#22C55E]">AUTO // PASS</span>
      </div>

      {headlineMetric && (
        <div className="relative mt-4 border border-[#38BDF8]/30 bg-[#111827]/90 p-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
            {headlineMetric.label}
          </div>
          <div
            className="mt-1 font-mono text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#38BDF8] sm:text-4xl"
          >
            {headlineMetric.value}
          </div>
        </div>
      )}

      <div className="relative mt-4 space-y-3 font-mono text-[11px]">
        <div>
          <div className="mb-1 flex justify-between text-[#CBD5E1]">
            <span>MANUAL QA</span>
            <span className="tabular-nums text-[#94A3B8]">BASELINE (100%)</span>
          </div>
          <div className="h-2 w-full bg-[#1E293B]">
            <div className="h-full w-full bg-[#64748B]" />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[#CBD5E1]">
            <span>AUTOMATED RIG</span>
            <span className="tabular-nums text-[#22C55E]">94% FASTER</span>
          </div>
          <div className="h-2 w-full bg-[#1E293B]">
            <div className="h-full w-[6.25%] bg-[#22C55E]" />
          </div>
        </div>
      </div>

      {project.metrics && project.metrics.length > 1 && (
        <div className="relative mt-4 grid grid-cols-2 gap-2 border-t border-[#1E293B] pt-3">
          {project.metrics.slice(1, 3).map((metric) => (
            <div key={metric.label} className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                {metric.label}
              </div>
              <div className="mt-0.5 truncate font-mono text-sm font-semibold tabular-nums text-[#F8FAFC]">
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LinkButton({ link }: { link: ProjectLink }) {
  const isPrimary = link.kind === 'live';

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827] ${
        isPrimary
          ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0B0F17]'
          : 'border-[#1E293B] bg-[#0B0F17] text-[#CBD5E1] hover:border-[#38BDF8]/70 hover:text-[#F8FAFC]'
      }`}
    >
      {link.label}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

function EngineerBulletList({
  title,
  items,
  icon: Icon,
  accentClass = 'text-[#38BDF8]',
}: {
  title: string;
  items?: string[];
  icon: typeof Layers;
  accentClass?: string;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="border border-[#1E293B] bg-[#0B0F17]/75 p-4">
      <h4 className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E2E8F0]">
        <Icon className={`h-3.5 w-3.5 ${accentClass}`} aria-hidden="true" />
        {title}
      </h4>
      <ul className="space-y-2 text-sm leading-[1.6] text-[#CBD5E1]">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#38BDF8]"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TelemetryCard({
  project,
  index,
  mode,
  onModeChange,
  onSelectProject,
  highlighted,
  registerRef,
}: {
  project: Project;
  index: number;
  mode: ViewMode;
  onModeChange: (next: ViewMode) => void;
  onSelectProject?: (project: Project) => void;
  highlighted: boolean;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const telemetryCode = `TLM-${String(index + 1).padStart(2, '0')}`;
  const isChapterMap =
    project.id.toLowerCase().includes('chapter') || Boolean(project.isFlagship);
  const isTouchTester = project.id.toLowerCase().includes('touch');

  const firstImage = project.images?.[0];

  return (
    <motion.article
      ref={registerRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      aria-labelledby={`mc-title-${project.id}`}
      className={`group relative overflow-hidden border bg-[#111827] transition-all duration-300 ${
        highlighted
          ? 'border-[#38BDF8] ring-2 ring-[#38BDF8]/60 ring-offset-2 ring-offset-[#0B0F17]'
          : project.isFlagship
          ? 'border-[#38BDF8]/40 hover:border-[#38BDF8]/80'
          : 'border-[#1E293B] hover:border-[#38BDF8]/60'
      }`}
    >
      <ReticleCorners highlighted={highlighted || project.isFlagship} />

      {/* Top Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] bg-[#0B0F17]/60 px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="tabular-nums text-[#38BDF8]">{telemetryCode}</span>
          <span className="text-[#475569]" aria-hidden="true">
            //
          </span>
          <span className="text-[#CBD5E1]">{project.category}</span>
          {project.isNew && (
            <span className="border border-[#22C55E]/50 bg-[#22C55E]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#4ADE80]">
              NEW
            </span>
          )}
          {project.isFlagship && (
            <span className="border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
              FLAGSHIP
            </span>
          )}
          {highlighted && (
            <span className="border border-[#38BDF8] bg-[#38BDF8] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0F17]">
              LOCKED TARGET
            </span>
          )}
        </div>

        <ViewModeToggle
          mode={mode}
          onChange={onModeChange}
          layoutId={`toggle-${project.id}`}
          accentClassName="bg-[#38BDF8]"
        />
      </div>

      {/* Main Card Body */}
      <div className="p-5 sm:p-6 lg:p-8">
        <div
          className={`grid gap-6 ${
            mode === 'recruiter' ? 'lg:grid-cols-12 lg:items-start' : 'grid-cols-1'
          }`}
        >
          {/* Left / Main Content Column */}
          <div
            className={`min-w-0 ${
              mode === 'recruiter' ? 'lg:col-span-7' : ''
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#94A3B8]">
              {project.courseOrContext && <span>{project.courseOrContext}</span>}
              {project.date && (
                <span className="tabular-nums text-[#CBD5E1]">{project.date}</span>
              )}
            </div>

            <h2
              id={`mc-title-${project.id}`}
              style={DISPLAY_FONT_STYLE}
              className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl"
            >
              {project.title}
            </h2>

            {project.subtitle && (
              <p className="mt-1.5 text-sm font-medium text-[#7DD3FC] sm:text-base">
                {project.subtitle}
              </p>
            )}

            <AnimatePresence mode="wait">
              {mode === 'recruiter' ? (
                <motion.div
                  key="recruiter"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 space-y-5"
                >
                  <p className="text-[15px] leading-[1.6] text-[#CBD5E1]">
                    {project.recruiterSummary}
                  </p>

                  {/* Quantified Metric Chips */}
                  {project.metrics && project.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {project.metrics.map((metric) => (
                        <div
                          key={`${project.id}-${metric.label}`}
                          className="border border-[#1E293B] bg-[#0B0F17] px-3 py-2"
                        >
                          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                            {metric.label}
                          </div>
                          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F8FAFC]">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tech Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#1E293B] bg-[#0B0F17]/90 px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions & Links */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {onSelectProject && (
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-2 border border-[#38BDF8] bg-[#38BDF8] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0F17] transition-colors hover:bg-[#7DD3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                      >
                        Full Dossier
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    {project.links.map((link) => (
                      <LinkButton key={`${project.id}-${link.url}`} link={link} />
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="engineer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 space-y-5"
                >
                  {/* Technical Overview */}
                  <div className="border-l-2 border-[#38BDF8] bg-[#0B0F17]/70 px-4 py-3">
                    <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
                      TECHNICAL OVERVIEW
                    </div>
                    <p className="text-sm leading-[1.6] text-[#CBD5E1] sm:text-[15px]">
                      {project.engineerDetails.overview}
                    </p>
                  </div>

                  {/* Engineering Sub-Grids */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <EngineerBulletList
                      title="Architecture & Pipeline"
                      items={project.engineerDetails.architecture}
                      icon={Layers}
                    />
                    <EngineerBulletList
                      title="Engineering Decisions"
                      items={project.engineerDetails.engineeringDecisions}
                      icon={Code2}
                    />
                    <EngineerBulletList
                      title="Optimization Trade-Offs"
                      items={project.engineerDetails.optimizationTradeoffs}
                      icon={Gauge}
                      accentClass="text-[#4ADE80]"
                    />
                    <EngineerBulletList
                      title="Challenges & Solutions"
                      items={project.engineerDetails.challengesAndSolutions}
                      icon={Wrench}
                      accentClass="text-[#FBBF24]"
                    />
                  </div>

                  <EngineerBulletList
                    title="Engineering Reflections"
                    items={project.engineerDetails.reflections}
                    icon={Lightbulb}
                    accentClass="text-[#7DD3FC]"
                  />

                  {/* Media Gallery Preview */}
                  {project.images && project.images.length > 0 && (
                    <div>
                      <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
                        <ImageIcon className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                        Captured Telemetry & Media
                      </div>
                      <div
                        className={`grid gap-3 ${
                          project.images.length === 1
                            ? 'grid-cols-1 max-w-xl'
                            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                        }`}
                      >
                        {project.images.map((img) => (
                          <ProjectThumbnail
                            key={`${project.id}-${img.url}`}
                            image={img}
                            compact={project.images.length > 1}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer Tags + Links */}
                  <div className="flex flex-col gap-4 border-t border-[#1E293B] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {project.links.map((link) => (
                        <LinkButton key={`${project.id}-eng-${link.url}`} link={link} />
                      ))}
                      {onSelectProject && (
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 border border-[#38BDF8] bg-[#38BDF8] px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0F17] transition-colors hover:bg-[#7DD3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                        >
                          Full Dossier
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Telemetry Visual Column (Recruiter View) */}
          {mode === 'recruiter' && (
            <div className="min-w-0 space-y-4 lg:col-span-5">
              {firstImage ? (
                <ProjectThumbnail image={firstImage} />
              ) : isTouchTester ? (
                <QaSpeedupPanel project={project} />
              ) : isChapterMap ? (
                <ConstellationBackdrop />
              ) : (
                <ConstellationBackdrop />
              )}

              {firstImage && isTouchTester && (
                <div className="border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 font-mono text-xs text-[#86EFAC]">
                  <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.1em] text-[#4ADE80]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    QA Throughput Verified
                  </div>
                  <p className="mt-1 tabular-nums text-[#CBD5E1]">
                    {project.metrics?.[0]
                      ? `${project.metrics[0].label}: ${project.metrics[0].value}`
                      : 'Automated gantry reduced manual touch-screen testing cycle dramatically.'}
                  </p>
                </div>
              )}

              {isChapterMap && firstImage && (
                <div className="grid grid-cols-2 gap-2 border border-[#1E293B] bg-[#0B0F17] p-3 font-mono text-[11px]">
                  <div>
                    <span className="block text-[#94A3B8]">PRIVACY</span>
                    <span className="text-[#4ADE80]">GTID STRIPPED</span>
                  </div>
                  <div>
                    <span className="block text-[#94A3B8]">ENGINE</span>
                    <span className="text-[#38BDF8]">PDF.JS + RLS</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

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

  const [modes, setModes] = useState<Record<string, ViewMode>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = cardRefs.current[highlightedProjectId];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedProjectId, orderedProjects]);

  const getMode = (id: string): ViewMode => modes[id] ?? 'recruiter';
  const setMode = (id: string, next: ViewMode) => {
    setModes((prev) => ({ ...prev, [id]: next }));
  };

  const setAllModes = (next: ViewMode) => {
    const updated: Record<string, ViewMode> = {};
    for (const project of orderedProjects) {
      updated[project.id] = next;
    }
    setModes(updated);
  };

  const flagshipCount = orderedProjects.filter((p) => p.isFlagship).length;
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
      {/* Subtle Telemetry Grid + Scanlines Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30,41,59,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.7) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, #38BDF8 0px, #38BDF8 1px, transparent 1px, transparent 4px)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#38BDF8]/10 via-[#0B0F17]/40 to-transparent"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Station Header */}
        <header className="relative border border-[#1E293B] bg-[#111827]/90 p-6 backdrop-blur-sm sm:p-8">
          <ReticleCorners highlighted />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="inline-flex items-center gap-2 border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-1 tracking-[0.14em] text-[#38BDF8]">
                  <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                  STA-01 // TELEMETRY
                </span>

                <span className="inline-flex items-center gap-2 border border-[#22C55E]/40 bg-[#22C55E]/10 px-2.5 py-1 tracking-[0.08em] text-[#4ADE80]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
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
                hardware QA platforms engineered for high-reliability throughput.
                Toggle any mission card between executive impact and deep engineering
                internals.
              </p>
            </div>

            {/* Header Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-2 border border-[#1E293B] bg-[#0B0F17] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/70 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    Room View
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('datasheet')}
                    className="inline-flex items-center gap-2 border border-[#38BDF8]/60 bg-[#38BDF8]/10 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#38BDF8] transition-colors hover:bg-[#38BDF8] hover:text-[#0B0F17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Datasheet & Resume
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Telemetry Metric Strip */}
        <div
          aria-label="Station telemetry metrics"
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Active Systems</span>
              <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
              {String(orderedProjects.length).padStart(2, '0')}
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Flagship Modules</span>
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                {String(flagshipCount).padStart(2, '0')}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4ADE80]">
                ONLINE
              </span>
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>EE Threads</span>
              <Target className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-sm font-semibold leading-snug text-[#F8FAFC]">
              {threadsDisplay}
            </div>
          </div>

          <div className="border border-[#1E293B] bg-[#111827] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
              <span>Status Link</span>
              <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-sm font-semibold tabular-nums text-[#4ADE80]">
              {profile.availability || 'Summer 2027'}
            </div>
          </div>
        </div>

        {/* Mission Feed Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#CBD5E1]">
            <Activity className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            Deployed Missions
            <span className="tabular-nums text-[#94A3B8]">
              ({orderedProjects.length})
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="hidden text-[#94A3B8] sm:inline">SET ALL:</span>
            <button
              type="button"
              onClick={() => setAllModes('recruiter')}
              className="border border-[#1E293B] bg-[#111827] px-2.5 py-1 uppercase tracking-[0.08em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/70 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              Recruiter
            </button>
            <button
              type="button"
              onClick={() => setAllModes('engineer')}
              className="border border-[#1E293B] bg-[#111827] px-2.5 py-1 uppercase tracking-[0.08em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/70 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              Engineer
            </button>
          </div>
        </div>

        {/* Bento Mission Stack */}
        {orderedProjects.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6">
            {orderedProjects.map((project, index) => (
              <TelemetryCard
                key={project.id}
                project={project}
                index={index}
                mode={getMode(project.id)}
                onModeChange={(next) => setMode(project.id, next)}
                onSelectProject={onSelectProject}
                highlighted={highlightedProjectId === project.id}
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
              className="inline-flex items-center gap-2 text-[#CBD5E1] transition-colors hover:text-[#38BDF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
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
              className="inline-flex items-center gap-2 text-[#38BDF8] transition-colors hover:text-[#7DD3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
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
