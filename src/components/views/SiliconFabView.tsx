import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircuitBoard,
  Clock,
  Code2,
  Compass,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Gauge,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Wrench,
} from 'lucide-react';
import type {
  Project,
  ProjectImage,
  ProjectLink,
  RegisterEntry,
  StationViewProps,
  ViewMode,
} from '../../types/portfolio';
import { ViewModeToggle } from '../ViewModeToggle';
import { TimerRegisterWidget } from '../TimerRegisterWidget';

const DISPLAY_FONT_STYLE = {
  fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif",
};

const FALLBACK_TIMER_REGISTERS: RegisterEntry[] = [
  {
    address: '0x70',
    name: 'CH0_STOPWATCH',
    bits: '[15:0]',
    access: 'R/W',
    purpose: 'Pauseable elapsed-time stopwatch',
    details:
      'Bit 0 = run/pause, Bit 1 = clear. Reads return elapsed 10 Hz ticks while holding value when paused.',
  },
  {
    address: '0x71',
    name: 'CH1_COUNTDOWN',
    bits: '[15:0]',
    access: 'R/W',
    purpose: 'One-shot saturating countdown timer',
    details:
      'Writing loads target ticks that decrement to 0 without underflowing. Reads return remaining ticks.',
  },
  {
    address: '0x72',
    name: 'CH2_PERIOD',
    bits: '[15:0]',
    access: 'R/W',
    purpose: 'Periodic interval configuration register',
    details: 'Sets the number of 10 Hz clock cycles between periodic event completions.',
  },
  {
    address: '0x73',
    name: 'CH2_EVENTS',
    bits: '[15:0]',
    access: 'R',
    purpose: 'Latched periodic event counter',
    details:
      'Acknowledgement read returns newly completed periods and clears unread count without resetting the running tick counter.',
  },
  {
    address: '0x74',
    name: 'TIMER_STATUS',
    bits: '[15:0]',
    access: 'R/W',
    purpose: 'Global status flags & soft master reset',
    details:
      'Non-destructive read reports status flags across all 3 channels; writing any value triggers a single-instruction global reset.',
  },
];

function PinoutRails({ side }: { side: 'left' | 'right' }) {
  const pins = Array.from({ length: 6 });
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 flex-col gap-3 sm:flex ${
        side === 'left' ? '-left-[5px]' : '-right-[5px]'
      }`}
    >
      {pins.map((_, i) => (
        <span
          key={i}
          className="h-2 w-[6px] border border-[#B87333] bg-[#D4AF37]/30"
        />
      ))}
    </div>
  );
}

function SilkscreenImage({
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
        className={`flex items-center justify-center border border-[#242C3D] bg-[#0B0E14] font-mono text-xs text-[#94A3B8] ${
          compact ? 'h-32' : 'h-44'
        }`}
      >
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <ImageIcon className="h-5 w-5 text-[#D4AF37]/70" aria-hidden="true" />
          <span>SCHEMATIC PREVIEW UNAVAILABLE</span>
        </div>
      </div>
    );
  }

  return (
    <figure className="overflow-hidden border border-[#242C3D] bg-[#0B0E14]">
      <div className={`relative w-full overflow-hidden ${compact ? 'h-32' : 'h-44'}`}>
        <img
          src={image.url}
          alt={image.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
        />
      </div>
      {image.caption && (
        <figcaption className="border-t border-[#242C3D] px-3 py-1.5 font-mono text-[11px] text-[#94A3B8]">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}

function AccessBadge({ access }: { access: RegisterEntry['access'] }) {
  const styles =
    access === 'R/W'
      ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#E5C158]'
      : access === 'R'
      ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#7DD3FC]'
      : 'border-[#B87333]/70 bg-[#B87333]/20 text-[#E6AC72]';

  return (
    <span
      className={`inline-flex min-w-[38px] justify-center border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${styles}`}
    >
      {access}
    </span>
  );
}

function EdaLinkButton({ link }: { link: ProjectLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 border border-[#242C3D] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-[#E2E8F0] transition-colors hover:border-[#D4AF37] hover:text-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
    >
      {link.label}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

function SchematicNoteBlock({
  title,
  items,
  icon: Icon,
}: {
  title: string;
  items?: string[];
  icon: typeof Layers;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="border border-[#242C3D] bg-[#0B0E14]/80 p-4">
      <h4 className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E5C158]">
        <Icon className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
        {title}
      </h4>
      <ul className="space-y-2 text-sm leading-[1.6] text-[#CBD5E1]">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 border border-[#D4AF37] bg-[#B87333]/60"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlagshipTimerCard({
  project,
  mode,
  onModeChange,
  onSelectProject,
  highlighted,
  registerRef,
}: {
  project: Project;
  mode: ViewMode;
  onModeChange: (next: ViewMode) => void;
  onSelectProject?: (project: Project) => void;
  highlighted: boolean;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const [notesExpanded, setNotesExpanded] = useState(true);
  const registers =
    project.engineerDetails.registerMap && project.engineerDetails.registerMap.length > 0
      ? project.engineerDetails.registerMap
      : FALLBACK_TIMER_REGISTERS;

  return (
    <motion.article
      ref={registerRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby={`sf-title-${project.id}`}
      className={`relative border bg-[#121722] transition-all duration-300 ${
        highlighted
          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/70 ring-offset-2 ring-offset-[#0B0E14]'
          : 'border-[#D4AF37]/50 hover:border-[#D4AF37]'
      }`}
    >
      {/* Subtle IC Package Silkscreen Pins */}
      <PinoutRails side="left" />
      <PinoutRails side="right" />

      {/* Top IC Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242C3D] bg-[#0B0E14]/85 px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em]">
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
            <span className="border border-[#D4AF37]/60 bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
              NEW
            </span>
          )}
          <span className="border border-[#B87333] bg-[#B87333]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#E6AC72]">
            FLAGSHIP
          </span>
          {highlighted && (
            <span className="border border-[#D4AF37] bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0E14]">
              SELECTED NET
            </span>
          )}
        </div>

        <ViewModeToggle
          mode={mode}
          onChange={onModeChange}
          layoutId={`toggle-${project.id}`}
          accentClassName="bg-[#D4AF37]"
        />
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 border-b border-[#242C3D] pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#94A3B8]">
              {project.courseOrContext && (
                <span className="text-[#E5C158]">{project.courseOrContext}</span>
              )}
              {project.date && (
                <span className="tabular-nums text-[#CBD5E1]">{project.date}</span>
              )}
              <span className="text-[#94A3B8]">REV 2.6</span>
            </div>

            <h2
              id={`sf-title-${project.id}`}
              style={DISPLAY_FONT_STYLE}
              className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#E2E8F0] sm:text-3xl lg:text-4xl"
            >
              {project.title}
            </h2>

            {project.subtitle && (
              <p className="mt-1.5 text-sm font-medium text-[#E5C158] sm:text-base">
                {project.subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#94A3B8]">
            <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-1">
              ADDR: <span className="tabular-nums text-[#E2E8F0]">0x70–0x74</span>
            </span>
            <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-1">
              VCC: <span className="tabular-nums text-[#E5C158]">3.3V</span>
            </span>
            <span className="border border-[#242C3D] bg-[#0B0E14] px-2 py-1">
              GND: <span className="text-[#E2E8F0]">COMMON</span>
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'recruiter' ? (
            <motion.div
              key="flagship-recruiter"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 grid gap-6 lg:grid-cols-12"
            >
              <div className="space-y-5 lg:col-span-7">
                <p className="text-[15px] leading-[1.6] text-[#CBD5E1] sm:text-base">
                  {project.recruiterSummary}
                </p>

                {project.metrics && project.metrics.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="border border-[#242C3D] bg-[#0B0E14] px-3 py-2.5"
                      >
                        <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                          {metric.label}
                        </div>
                        <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#E5C158]">
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#242C3D] bg-[#0B0E14] px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {onSelectProject && (
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0E14] transition-colors hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                    >
                      Open Schematic Dossier
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onModeChange('engineer')}
                    className="inline-flex items-center gap-2 border border-[#B87333] bg-[#B87333]/15 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#E5C158] transition-colors hover:bg-[#B87333]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                  >
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect Registers & Live Bench
                  </button>

                  {project.links.map((link) => (
                    <EdaLinkButton key={`${project.id}-${link.url}`} link={link} />
                  ))}
                </div>
              </div>

              {/* Compact Register Map Quick-Strip */}
              <div className="lg:col-span-5">
                <div className="border border-[#242C3D] bg-[#0B0E14] p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-[#242C3D] pb-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                    <span className="flex items-center gap-2 text-[#E5C158]">
                      <Cpu className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      I/O Register Allocation
                    </span>
                    <span className="tabular-nums text-[#94A3B8]">5 × 16b</span>
                  </div>
                  <div className="space-y-2">
                    {registers.map((reg) => (
                      <div
                        key={reg.address}
                        className="flex items-center justify-between gap-3 border border-[#242C3D]/80 bg-[#121722] px-3 py-2 font-mono text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="tabular-nums font-semibold text-[#D4AF37]">
                            {reg.address}
                          </span>
                          <span className="truncate text-[#E2E8F0]">{reg.name}</span>
                        </div>
                        <AccessBadge access={reg.access} />
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 font-mono text-[11px] text-[#94A3B8]">
                    Switch to <span className="text-[#E5C158]">Engineer View</span> for
                    full bit-field spec &amp; interactive timer register bench.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="flagship-engineer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-6"
            >
              {/* Engineer Technical Overview */}
              <div className="border-l-2 border-[#D4AF37] bg-[#0B0E14]/80 px-4 py-3">
                <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                  RTL SPECIFICATION OVERVIEW
                </div>
                <p className="text-sm leading-[1.6] text-[#CBD5E1] sm:text-[15px]">
                  {project.engineerDetails.overview}
                </p>
              </div>

              {/* 16-Bit I/O Register Map Table */}
              <div className="border border-[#242C3D] bg-[#0B0E14]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] bg-[#121722] px-4 py-3">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C158]">
                    <Database className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    16-Bit I/O Register Map (0x70–0x74)
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
                    SCOMP IN/OUT BUS // 10 HZ DOMAIN
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#242C3D] bg-[#0B0E14] font-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                        <th className="px-4 py-2.5 font-semibold">Addr</th>
                        <th className="px-4 py-2.5 font-semibold">Register</th>
                        <th className="px-4 py-2.5 font-semibold">Bits</th>
                        <th className="px-4 py-2.5 font-semibold">Access</th>
                        <th className="px-4 py-2.5 font-semibold">Purpose &amp; Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#242C3D]/80 text-sm">
                      {registers.map((reg) => (
                        <tr
                          key={reg.address}
                          className="transition-colors hover:bg-[#121722]/70"
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[#D4AF37]">
                            {reg.address}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-[#E2E8F0]">
                            {reg.name}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-[#94A3B8]">
                            {reg.bits ?? '[15:0]'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <AccessBadge access={reg.access} />
                          </td>
                          <td className="px-4 py-3 leading-[1.6] text-[#CBD5E1]">
                            <span className="font-medium text-[#E2E8F0]">
                              {reg.purpose}:
                            </span>{' '}
                            {reg.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mounted Interactive TimerRegisterWidget */}
              <div className="border border-[#D4AF37]/45 bg-[#0B0E14] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-2.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span className="flex items-center gap-2 text-[#E5C158]">
                    <Clock className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Interactive Peripheral Bench // 0x70–0x74
                  </span>
                  <span className="text-[#94A3B8]">MODULE: TimerRegisterWidget</span>
                </div>
                <TimerRegisterWidget className="w-full" />
              </div>

              {/* Expandable Architecture, VHDL Conventions & Reflections */}
              <div className="border border-[#242C3D] bg-[#0B0E14]/40">
                <button
                  type="button"
                  onClick={() => setNotesExpanded((prev) => !prev)}
                  aria-expanded={notesExpanded}
                  className="flex w-full items-center justify-between px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.12em] text-[#E2E8F0] transition-colors hover:bg-[#121722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Architecture, VHDL Conventions &amp; Engineering Reflections
                  </span>
                  {notesExpanded ? (
                    <ChevronUp className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {notesExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden border-t border-[#242C3D]"
                    >
                      <div className="grid gap-4 p-4 md:grid-cols-2">
                        <SchematicNoteBlock
                          title="Architecture & Bus Integration"
                          items={project.engineerDetails.architecture}
                          icon={Layers}
                        />
                        <SchematicNoteBlock
                          title="VHDL Naming & Design Decisions"
                          items={project.engineerDetails.engineeringDecisions}
                          icon={Code2}
                        />
                        <SchematicNoteBlock
                          title="Reliability & Optimization"
                          items={project.engineerDetails.optimizationTradeoffs}
                          icon={Gauge}
                        />
                        <SchematicNoteBlock
                          title="Challenges & Solutions"
                          items={project.engineerDetails.challengesAndSolutions}
                          icon={Wrench}
                        />
                        <div className="md:col-span-2">
                          <SchematicNoteBlock
                            title="Reflections & Milestones"
                            items={project.engineerDetails.reflections}
                            icon={Lightbulb}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {project.images && project.images.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {project.images.map((img) => (
                    <SilkscreenImage
                      key={`${project.id}-${img.url}`}
                      image={img}
                      compact
                    />
                  ))}
                </div>
              )}

              {/* Footer Row */}
              <div className="flex flex-col gap-4 border-t border-[#242C3D] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {project.links.map((link) => (
                    <EdaLinkButton key={`${project.id}-eng-${link.url}`} link={link} />
                  ))}
                  {onSelectProject && (
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1.5 border border-[#D4AF37] bg-[#D4AF37] px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0B0E14] transition-colors hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                    >
                      Open Schematic Dossier
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

function SchematicModuleCard({
  project,
  designator,
  index,
  mode,
  onModeChange,
  onSelectProject,
  highlighted,
  registerRef,
}: {
  project: Project;
  designator: string;
  index: number;
  mode: ViewMode;
  onModeChange: (next: ViewMode) => void;
  onSelectProject?: (project: Project) => void;
  highlighted: boolean;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const firstImage = project.images?.[0];

  return (
    <motion.article
      ref={registerRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 + index * 0.05 }}
      aria-labelledby={`sf-title-${project.id}`}
      className={`relative flex flex-col border bg-[#121722] transition-all duration-300 ${
        highlighted
          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/70 ring-offset-2 ring-offset-[#0B0E14]'
          : 'border-[#242C3D] hover:border-[#D4AF37]/70'
      }`}
    >
      <PinoutRails side="left" />
      <PinoutRails side="right" />

      {/* Top Designator Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] bg-[#0B0E14]/80 px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="border border-[#B87333] bg-[#B87333]/20 px-1.5 py-0.5 font-bold text-[#E5C158]">
            {designator}
          </span>
          <span className="text-[#CBD5E1]">{project.category}</span>
          {highlighted && (
            <span className="border border-[#D4AF37] bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0E14]">
              ACTIVE
            </span>
          )}
        </div>

        <ViewModeToggle
          mode={mode}
          onChange={onModeChange}
          layoutId={`toggle-${project.id}`}
          accentClassName="bg-[#D4AF37]"
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#94A3B8]">
          {project.courseOrContext && <span>{project.courseOrContext}</span>}
          {project.date && (
            <span className="tabular-nums text-[#CBD5E1]">{project.date}</span>
          )}
        </div>

        <h3
          id={`sf-title-${project.id}`}
          style={DISPLAY_FONT_STYLE}
          className="mt-2 text-xl font-bold tracking-[-0.02em] text-[#E2E8F0]"
        >
          {project.title}
        </h3>

        {project.subtitle && (
          <p className="mt-1 text-sm text-[#E6AC72]">{project.subtitle}</p>
        )}

        <AnimatePresence mode="wait">
          {mode === 'recruiter' ? (
            <motion.div
              key="mod-recruiter"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-4 flex flex-1 flex-col gap-4"
            >
              {firstImage && <SilkscreenImage image={firstImage} compact />}

              <p className="text-sm leading-[1.6] text-[#CBD5E1]">
                {project.recruiterSummary}
              </p>

              {project.metrics && project.metrics.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {project.metrics.map((metric) => (
                    <div
                      key={`${project.id}-${metric.label}`}
                      className="border border-[#242C3D] bg-[#0B0E14] px-2.5 py-1.5"
                    >
                      <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                        {metric.label}
                      </div>
                      <div className="font-mono text-xs font-semibold tabular-nums text-[#E5C158]">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {project.tags.slice(0, 6).map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#242C3D] bg-[#0B0E14] px-2 py-0.5 font-mono text-[10px] text-[#CBD5E1]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="mod-engineer"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-4 flex flex-1 flex-col gap-3.5"
            >
              <div className="border-l-2 border-[#D4AF37] bg-[#0B0E14]/80 px-3 py-2.5 text-sm leading-[1.6] text-[#CBD5E1]">
                {project.engineerDetails.overview}
              </div>

              <SchematicNoteBlock
                title="Architecture"
                items={project.engineerDetails.architecture}
                icon={Layers}
              />
              <SchematicNoteBlock
                title="Engineering Decisions"
                items={project.engineerDetails.engineeringDecisions}
                icon={Code2}
              />
              <SchematicNoteBlock
                title="Optimization & Challenges"
                items={[
                  ...(project.engineerDetails.optimizationTradeoffs ?? []),
                  ...(project.engineerDetails.challengesAndSolutions ?? []),
                ]}
                icon={Wrench}
              />
              <SchematicNoteBlock
                title="Reflections"
                items={project.engineerDetails.reflections}
                icon={Lightbulb}
              />

              {project.images && project.images.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.images.slice(0, 2).map((img) => (
                    <SilkscreenImage
                      key={`${project.id}-eng-${img.url}`}
                      image={img}
                      compact
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Card Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#242C3D] pt-4">
          <div className="flex flex-wrap gap-2">
            {project.links.map((link) => (
              <EdaLinkButton key={`${project.id}-lnk-${link.url}`} link={link} />
            ))}
          </div>

          {onSelectProject && (
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37]/80 bg-[#D4AF37]/10 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[#E5C158] transition-colors hover:bg-[#D4AF37] hover:text-[#0B0E14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
            >
              Open Schematic Dossier
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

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

  const [modes, setModes] = useState<Record<string, ViewMode>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = cardRefs.current[highlightedProjectId];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedProjectId, flagshipProject, otherProjects]);

  const getMode = (id: string): ViewMode => modes[id] ?? 'recruiter';
  const setMode = (id: string, next: ViewMode) => {
    setModes((prev) => ({ ...prev, [id]: next }));
  };

  return (
    <section
      aria-labelledby="silicon-fab-heading"
      className="cad-dot-grid relative min-h-[calc(100vh-3.5rem)] w-full overflow-x-hidden bg-[#0B0E14] text-[#E2E8F0]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(212, 175, 55, 0.16) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Subtle Copper/Gold Ambient Header Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#D4AF37]/8 via-[#B87333]/4 to-transparent"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* IC Schematic Title Block Header */}
        <header className="border-2 border-[#D4AF37]/50 bg-[#121722]/95">
          {/* Thin Copper Top Trace Bar */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#B87333] via-[#D4AF37] to-[#B87333]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Primary Title Cell */}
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
                FPGA bus integration, and electrical network modeling — documented
                like production schematics with full register maps and live bench
                inspection.
              </p>

              {onNavigate && (
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-2 border border-[#242C3D] bg-[#0B0E14] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#CBD5E1] transition-colors hover:border-[#D4AF37] hover:text-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Room View
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('datasheet')}
                    className="inline-flex items-center gap-2 border border-[#D4AF37]/60 bg-[#D4AF37]/10 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#E5C158] transition-colors hover:bg-[#D4AF37] hover:text-[#0B0E14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121722]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Datasheet &amp; Resume
                  </button>
                </div>
              )}
            </div>

            {/* Schematic Drafting Metadata Grid */}
            <div className="grid grid-cols-2 divide-x divide-y divide-[#242C3D] bg-[#0B0E14]/60 font-mono text-xs lg:col-span-4">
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
        </header>

        {/* Flagship Hero Card (U1: 16-Bit Multi-Channel Timer Peripheral) */}
        {flagshipProject && (
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              <span className="flex items-center gap-2 text-[#E5C158]">
                <Cpu className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                Primary Silicon Peripheral (U1)
              </span>
              <span className="tabular-nums">I/O MAP: 0x70–0x74</span>
            </div>
            <FlagshipTimerCard
              project={flagshipProject}
              mode={getMode(flagshipProject.id)}
              onModeChange={(next) => setMode(flagshipProject.id, next)}
              onSelectProject={onSelectProject}
              highlighted={highlightedProjectId === flagshipProject.id}
              registerRef={(el) => {
                cardRefs.current[flagshipProject.id] = el;
              }}
            />
          </div>
        )}

        {/* Remaining Station 2 Logic & Circuit Modules (U2..U5) */}
        {otherProjects.length > 0 && (
          <div className="mt-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#242C3D] pb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              <span className="flex items-center gap-2 text-[#E2E8F0]">
                <CircuitBoard className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                Combinational, Sequential &amp; Power Modules
              </span>
              <span className="tabular-nums">
                {otherProjects.map((_, i) => `U${i + 2}`).join(' · ')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {otherProjects.map((project, index) => (
                <SchematicModuleCard
                  key={project.id}
                  project={project}
                  designator={`U${flagshipProject ? index + 2 : index + 1}`}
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
              className="inline-flex items-center gap-2 text-[#CBD5E1] transition-colors hover:text-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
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
              className="inline-flex items-center gap-2 text-[#E5C158] transition-colors hover:text-[#FDE68A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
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
