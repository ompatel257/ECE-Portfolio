import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  FileText,
  Gauge,
  Layers,
  Radio,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import type { Project, StationViewProps, ViewMode } from '../../types/portfolio';
import { ViewModeToggle } from '../ViewModeToggle';

type ChannelKey = 'CH1' | 'CH2' | 'CH3';
type ChannelFilter = 'ALL' | ChannelKey;

interface ChannelTheme {
  key: ChannelKey;
  hex: string;
  label: string;
  probeText: string;
  textClass: string;
  borderClass: string;
  softBgClass: string;
  bezelBgClass: string;
  activePillClass: string;
  toggleAccentClass: string;
  ringClass: string;
  glowShadow: string;
}

const CHANNEL_THEMES: Record<ChannelKey, ChannelTheme> = {
  CH1: {
    key: 'CH1',
    hex: '#4ADE80',
    label: 'REAL-TIME & CTRL',
    probeText: '10× DC 1MΩ',
    textClass: 'text-[#4ADE80]',
    borderClass: 'border-[#4ADE80]/45',
    softBgClass: 'bg-[#4ADE80]/10',
    bezelBgClass: 'bg-[#4ADE80]',
    activePillClass: 'bg-[#4ADE80]/15 text-[#4ADE80] border-[#4ADE80]/60',
    toggleAccentClass: 'bg-[#4ADE80]',
    ringClass: 'ring-[#4ADE80]',
    glowShadow: '0 0 0 2px rgba(74, 222, 128, 0.55), 0 18px 40px -16px rgba(74, 222, 128, 0.3)',
  },
  CH2: {
    key: 'CH2',
    hex: '#FBBF24',
    label: 'DIGITAL LOGIC',
    probeText: '10× DC 1MΩ',
    textClass: 'text-[#FBBF24]',
    borderClass: 'border-[#FBBF24]/45',
    softBgClass: 'bg-[#FBBF24]/10',
    bezelBgClass: 'bg-[#FBBF24]',
    activePillClass: 'bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/60',
    toggleAccentClass: 'bg-[#FBBF24]',
    ringClass: 'ring-[#FBBF24]',
    glowShadow: '0 0 0 2px rgba(251, 191, 36, 0.55), 0 18px 40px -16px rgba(251, 191, 36, 0.28)',
  },
  CH3: {
    key: 'CH3',
    hex: '#22D3EE',
    label: 'ROBOTICS & MOTION',
    probeText: '1× DIFF 50Ω',
    textClass: 'text-[#22D3EE]',
    borderClass: 'border-[#22D3EE]/45',
    softBgClass: 'bg-[#22D3EE]/10',
    bezelBgClass: 'bg-[#22D3EE]',
    activePillClass: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/60',
    toggleAccentClass: 'bg-[#22D3EE]',
    ringClass: 'ring-[#22D3EE]',
    glowShadow: '0 0 0 2px rgba(34, 211, 238, 0.55), 0 18px 40px -16px rgba(34, 211, 238, 0.28)',
  },
};

const CHANNEL_ORDER: ChannelKey[] = ['CH1', 'CH2', 'CH3'];

function resolveChannel(project: Project, index: number): ChannelKey {
  const raw = project.channelLabel?.toUpperCase().trim() ?? '';
  if (raw.startsWith('CH1')) return 'CH1';
  if (raw.startsWith('CH2')) return 'CH2';
  if (raw.startsWith('CH3')) return 'CH3';
  return CHANNEL_ORDER[index % CHANNEL_ORDER.length];
}

function isFlagshipBenchProject(project: Project): boolean {
  if (project.isFlagship) return true;
  const hay = `${project.id} ${project.title}`.toLowerCase();
  return hay.includes('conveyor') || hay.includes('esp32');
}

function ScopeWaveform({
  color,
  variant = 'flagship',
  labelLeft,
  labelRight,
}: {
  color: string;
  variant?: 'flagship' | 'mini';
  labelLeft?: string;
  labelRight?: string;
}) {
  const reducedMotion = useReducedMotion();

  if (variant === 'mini') {
    return (
      <div
        className="relative h-10 w-full overflow-hidden rounded border border-[#262F36] bg-[#0B0E10]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)',
            backgroundSize: '16px 10px',
          }}
        />
        <svg viewBox="0 0 240 40" className="relative h-full w-full" preserveAspectRatio="none">
          <path
            d="M0 28 L24 28 L24 12 L52 12 L52 28 L76 28 L76 16 L104 16 L104 28 L130 28 L130 10 L166 10 L166 28 L192 28 L192 14 L218 14 L218 28 L240 28"
            fill="none"
            stroke={color}
            strokeWidth="1.75"
            strokeOpacity="0.85"
            strokeLinejoin="miter"
          />
          <line x1="0" y1="20" x2="240" y2="20" stroke={color} strokeWidth="0.6" strokeDasharray="3 4" strokeOpacity="0.3" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-[#262F36] bg-[#090C0E] p-3"
      aria-hidden="true"
    >
      {/* Top trace readout */}
      <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider text-[#94A3B8] tabular-nums">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
          {labelLeft ?? 'CH1: uLCD_BLIT // DIFF'}
        </span>
        <span>{labelRight ?? 'H: 20.0 ms/div'}</span>
      </div>

      {/* Graticule + decorative waveform */}
      <div className="relative h-32 w-full overflow-hidden rounded border border-[#1E262C] bg-[#0B0E10] sm:h-36">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
            backgroundSize: '36px 28px',
          }}
        />
        {/* Center crosshairs with tick feel */}
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#334155]/70" />
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#334155]/70" />

        <svg viewBox="0 0 420 120" className="relative h-full w-full" preserveAspectRatio="none">
          <defs>
            <filter id="scope-glow-ch1" x="-10%" y="-40%" width="120%" height="180%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Secondary subtle CH3 reference trace (input polling / non-blocking audio tick) */}
          <motion.path
            d="M0 92 L28 92 L28 74 L42 74 L42 92 L88 92 L88 74 L102 74 L102 92 L148 92 L148 74 L162 74 L162 92 L208 92 L208 74 L222 74 L222 92 L268 92 L268 74 L282 74 L282 92 L328 92 L328 74 L342 74 L342 92 L388 92 L388 74 L402 74 L402 92 L420 92"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="1.25"
            strokeOpacity="0.45"
            strokeDasharray="650"
            initial={reducedMotion ? false : { strokeDashoffset: 650, opacity: 0.2 }}
            animate={{ strokeDashoffset: 0, opacity: 0.55 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />

          {/* Primary phosphor CH1 trace (prevOcc burst / idle low overhead) */}
          <motion.path
            d="M0 54 L26 54 L26 24 L56 24 L56 54 L94 54 L94 34 L108 34 L108 54 L158 54 L158 18 L194 18 L194 54 L222 54 L222 38 L242 38 L242 54 L292 54 L292 22 L324 22 L324 54 L366 54 L366 30 L386 30 L386 54 L420 54"
            fill="none"
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="miter"
            filter="url(#scope-glow-ch1)"
            strokeDasharray="800"
            initial={reducedMotion ? false : { strokeDashoffset: 800, opacity: 0.4 }}
            animate={{ strokeDashoffset: 0, opacity: 1 }}
            transition={{ duration: 1.05, ease: 'easeOut' }}
          />

          {/* Trigger marker triangle on right edge */}
          <polygon points="410,38 420,32 420,44" fill={color} fillOpacity="0.9" />
          <line x1="210" y1="0" x2="210" y2="120" stroke="#FBBF24" strokeWidth="0.9" strokeDasharray="3 4" strokeOpacity="0.55" />
        </svg>

        {/* Bottom channel overlay pills */}
        <div className="pointer-events-none absolute bottom-1.5 left-2 right-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider tabular-nums">
          <span className="rounded bg-[#0B0E10]/85 px-1.5 py-0.5 text-[#4ADE80]">
            CH1 3.3V/div (prevOcc)
          </span>
          <span className="hidden rounded bg-[#0B0E10]/85 px-1.5 py-0.5 text-[#22D3EE] sm:inline">
            REF: Non-Blocking IRQ
          </span>
        </div>
      </div>

      {/* Decorative oscilloscope bottom metrics */}
      <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[10px] text-[#94A3B8] tabular-nums">
        <div className="rounded border border-[#1E262C] bg-[#0E1216] px-2 py-1">
          <span className="block text-[9px] uppercase tracking-wider text-[#64748B]">Sprite Grid</span>
          <span className="text-[#F1F5F9]">11×11 BLIT</span>
        </div>
        <div className="rounded border border-[#1E262C] bg-[#0E1216] px-2 py-1">
          <span className="block text-[9px] uppercase tracking-wider text-[#64748B]">Audio Loop</span>
          <span className="text-[#22D3EE]">Non-Blocking</span>
        </div>
        <div className="rounded border border-[#1E262C] bg-[#0E1216] px-2 py-1">
          <span className="block text-[9px] uppercase tracking-wider text-[#64748B]">UART Load</span>
          <span className="text-[#4ADE80]">Delta Only</span>
        </div>
      </div>
    </div>
  );
}

function ImageThumb({
  url,
  alt,
  caption,
  accentHex,
}: {
  url: string;
  alt: string;
  caption?: string;
  accentHex: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-36 w-full flex-col items-center justify-center rounded-md border border-[#262F36] bg-[#0B0E10] px-3 text-center">
        <Activity className="mb-1.5 h-5 w-5 opacity-70" style={{ color: accentHex }} />
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
          Capture offline
        </span>
      </div>
    );
  }

  return (
    <figure className="overflow-hidden rounded-md border border-[#262F36] bg-[#0B0E10]">
      <img
        src={url}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      {caption && (
        <figcaption className="truncate border-t border-[#1E262C] px-2 py-1 font-mono text-[10px] text-[#94A3B8]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function LabBenchView({
  projects,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>('ALL');
  const [viewModes, setViewModes] = useState<Record<string, ViewMode>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const indexedProjects = useMemo(() => {
    const mapped = projects.map((project, index) => ({
      project,
      channel: resolveChannel(project, index),
      isFlagship: isFlagshipBenchProject(project),
    }));
    // Keep flagship project(s) first while preserving original order otherwise
    return mapped.sort((a, b) => {
      if (a.isFlagship && !b.isFlagship) return -1;
      if (!a.isFlagship && b.isFlagship) return 1;
      return 0;
    });
  }, [projects]);

  const channelCounts = useMemo(() => {
    const counts: Record<ChannelFilter, number> = {
      ALL: indexedProjects.length,
      CH1: 0,
      CH2: 0,
      CH3: 0,
    };
    for (const item of indexedProjects) {
      counts[item.channel] += 1;
    }
    return counts;
  }, [indexedProjects]);

  const visibleProjects = useMemo(() => {
    if (channelFilter === 'ALL') return indexedProjects;
    return indexedProjects.filter((item) => item.channel === channelFilter);
  }, [indexedProjects, channelFilter]);

  // If a project is highlighted from search / deep link, ensure its channel is visible & scroll to it
  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = indexedProjects.find((p) => p.project.id === highlightedProjectId);
    if (!target) return;
    if (channelFilter !== 'ALL' && channelFilter !== target.channel) {
      setChannelFilter('ALL');
    }
    const timer = window.setTimeout(() => {
      const el = cardRefs.current[highlightedProjectId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedProjectId, indexedProjects, channelFilter]);

  const getMode = (projectId: string): ViewMode => viewModes[projectId] ?? 'recruiter';
  const setMode = (projectId: string, mode: ViewMode) => {
    setViewModes((prev) => ({ ...prev, [projectId]: mode }));
  };

  const nonFlagshipCount = visibleProjects.filter((item) => !item.isFlagship).length;
  const standardColSpan =
    nonFlagshipCount === 1
      ? 'lg:col-span-12'
      : nonFlagshipCount === 2
        ? 'lg:col-span-6'
        : 'lg:col-span-6 xl:col-span-4';

  const graticuleBgStyle = {
    backgroundImage:
      'linear-gradient(to right, rgba(74, 222, 128, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(74, 222, 128, 0.045) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.03) 1px, transparent 1px)',
    backgroundSize: '64px 64px, 64px 64px, 16px 16px, 16px 16px',
  };

  return (
    <section
      aria-label="Lab Bench — Embedded Systems and Robotics"
      className="scope-graticule relative min-h-screen w-full overflow-x-clip bg-[#0E1113] pb-16 pt-6 text-[#F1F5F9]"
      style={graticuleBgStyle}
    >
      {/* Subtle CRT vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(74,222,128,0.06),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Top Instrument Readout Bar (DSO Bezel) */}
        <header className="mb-6 overflow-hidden rounded-xl border border-[#262F36] bg-[#14191D]/95 shadow-2xl backdrop-blur">
          {/* Upper status strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262F36] bg-[#0B0E10] px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider tabular-nums">
              <span className="inline-flex items-center gap-1.5 rounded border border-[#4ADE80]/40 bg-[#4ADE80]/10 px-2 py-0.5 font-semibold text-[#4ADE80]">
                <Radio className="h-3 w-3" aria-hidden="true" />
                STA-03 // EMBEDDED BENCH
              </span>
              <span className="hidden text-[#64748B] sm:inline">|</span>
              <span className="text-[#94A3B8]">MSO-2035 · 100 MS/s · DC COUPLED</span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider tabular-nums">
              <span className="inline-flex items-center gap-1.5 rounded border border-[#4ADE80]/40 bg-[#4ADE80]/15 px-2 py-0.5 font-semibold text-[#4ADE80]">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4ADE80] opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4ADE80]" />
                </span>
                TRIG&apos;D
              </span>
              <span className="rounded border border-[#262F36] bg-[#14191D] px-2 py-0.5 text-[#CBD5E1]">
                RUN
              </span>
              <span className="hidden rounded border border-[#262F36] bg-[#14191D] px-2 py-0.5 text-[#FBBF24] sm:inline">
                T: 20.0 ms/div
              </span>
            </div>
          </div>

          {/* Main title row */}
          <div className="flex flex-col justify-between gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="mb-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#94A3B8]">
                Embedded Firmware · Real-Time Display · Robotics &amp; Actuation
              </p>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl">
                The Lab Bench
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-[1.6] text-[#CBD5E1] sm:text-[15px]">
                Hardware-in-the-loop projects probed across three channels — real-time ESP32-C6
                embedded systems, discrete digital logic builds, and competition robotics. Toggle
                any trace between Recruiter summary and Engineer diagnostics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#262F36] bg-[#0E1113] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#CBD5E1] transition hover:border-[#4ADE80]/50 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14191D]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Room View
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('datasheet')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#262F36] bg-[#0E1113] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#CBD5E1] transition hover:border-[#22D3EE]/50 hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14191D]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Datasheet &amp; Resume
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Interactive Channel Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262F36] bg-[#101418] px-4 py-3 sm:px-6">
            <div
              role="group"
              aria-label="Filter projects by oscilloscope channel"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setChannelFilter('ALL')}
                aria-pressed={channelFilter === 'ALL'}
                className={`relative inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-wider tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] ${
                  channelFilter === 'ALL'
                    ? 'border-[#F1F5F9]/60 bg-[#F1F5F9]/15 text-[#F8FAFC]'
                    : 'border-[#262F36] bg-[#0E1113] text-[#94A3B8] hover:border-[#3A4650] hover:text-[#F1F5F9]'
                }`}
              >
                <span>ALL</span>
                <span className="rounded bg-[#0B0E10] px-1.5 py-0.5 text-[10px]">
                  {channelCounts.ALL}
                </span>
              </button>

              {CHANNEL_ORDER.map((ch) => {
                const theme = CHANNEL_THEMES[ch];
                const isActive = channelFilter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelFilter(ch)}
                    aria-pressed={isActive}
                    className={`relative inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-wider tabular-nums transition focus-visible:outline-none focus-visible:ring-2 ${theme.ringClass} ${
                      isActive
                        ? theme.activePillClass
                        : 'border-[#262F36] bg-[#0E1113] text-[#94A3B8] hover:border-[#3A4650] hover:text-[#F1F5F9]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />
                    <span>{ch}</span>
                    <span className="hidden text-[10px] opacity-80 md:inline">{theme.label}</span>
                    <span className="rounded bg-[#0B0E10] px-1.5 py-0.5 text-[10px]">
                      {channelCounts[ch]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
              SHOWING <span className="font-semibold text-[#F1F5F9]">{visibleProjects.length}</span>{' '}
              / {indexedProjects.length} ACTIVE TRACES
            </div>
          </div>
        </header>

        {/* Bento Grid of Instrument Cards */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#262F36] bg-[#14191D]/80 px-6 py-14 text-center">
            <Activity className="mx-auto mb-3 h-7 w-7 text-[#64748B]" aria-hidden="true" />
            <p className="font-mono text-sm uppercase tracking-wider text-[#CBD5E1]">
              No signal detected on {channelFilter}
            </p>
            <button
              type="button"
              onClick={() => setChannelFilter('ALL')}
              className="mt-4 rounded-md border border-[#4ADE80]/50 bg-[#4ADE80]/15 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#4ADE80] transition hover:bg-[#4ADE80]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
            >
              Reset Channel Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map(({ project, channel, isFlagship }) => {
                const theme = CHANNEL_THEMES[channel];
                const mode = getMode(project.id);
                const isHighlighted = highlightedProjectId === project.id;
                const colSpan = isFlagship ? 'lg:col-span-12' : standardColSpan;
                const eng = project.engineerDetails;

                return (
                  <motion.article
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[project.id] = el;
                    }}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    data-highlighted={isHighlighted ? 'true' : undefined}
                    className={`group relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-[#14191D]/95 transition-shadow duration-300 ${colSpan} ${
                      isHighlighted
                        ? `${theme.borderClass} ring-2 ${theme.ringClass}`
                        : 'border-[#262F36] hover:border-[#3A4650]'
                    }`}
                    style={isHighlighted ? { boxShadow: theme.glowShadow } : undefined}
                  >
                    {/* Channel-coded top bezel bar */}
                    <div
                      className="h-1 w-full shrink-0"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />
                    {/* Channel-coded left bezel rail */}
                    <div
                      className="pointer-events-none absolute bottom-0 left-0 top-1 w-[3px] opacity-85"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />

                    <div className="flex flex-1 flex-col p-5 pl-6 sm:p-6 sm:pl-7">
                      {/* Card Instrument Header Strip */}
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-semibold ${theme.softBgClass} ${theme.borderClass} ${theme.textClass}`}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: theme.hex }}
                              aria-hidden="true"
                            />
                            {channel}
                          </span>
                          <span className="text-[#94A3B8]">{theme.probeText}</span>
                          {project.isNew && (
                            <span className="inline-flex items-center gap-1 rounded border border-[#4ADE80]/50 bg-[#4ADE80]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#86EFAC]">
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              NEW
                            </span>
                          )}
                          {isFlagship && (
                            <span className="rounded border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
                              FLAGSHIP
                            </span>
                          )}
                          {isHighlighted && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-bold text-[#0E1113]"
                              style={{ backgroundColor: theme.hex }}
                            >
                              PROBED
                            </span>
                          )}
                        </div>

                        {(project.courseOrContext || project.date) && (
                          <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                            {[project.courseOrContext, project.date].filter(Boolean).join(' · ')}
                          </span>
                        )}
                      </div>

                      {/* Title & ViewModeToggle */}
                      <div
                        className={`mb-4 flex flex-col gap-3 ${
                          isFlagship ? 'md:flex-row md:items-start md:justify-between' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-2xl">
                            {project.title}
                          </h2>
                          {project.subtitle && (
                            <p className="mt-1 text-sm text-[#94A3B8]">{project.subtitle}</p>
                          )}
                        </div>

                        <div className="shrink-0">
                          <ViewModeToggle
                            mode={mode}
                            onChange={(next) => setMode(project.id, next)}
                            layoutId={`lab-toggle-${project.id}`}
                            accentClassName={theme.toggleAccentClass}
                          />
                        </div>
                      </div>

                      {/* Mini waveform for secondary cards */}
                      {!isFlagship && (
                        <div className="mb-4">
                          <ScopeWaveform color={theme.hex} variant="mini" />
                        </div>
                      )}

                      {/* Flagship split grid vs standard card body */}
                      <div
                        className={`flex-1 ${
                          isFlagship
                            ? 'grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start'
                            : 'flex flex-col'
                        }`}
                      >
                        <div className={isFlagship ? 'lg:col-span-7' : 'flex-1'}>
                          <AnimatePresence mode="wait" initial={false}>
                            {mode === 'recruiter' ? (
                              <motion.div
                                key={`${project.id}-recruiter`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18 }}
                                className="space-y-4"
                              >
                                <p className="text-sm leading-[1.6] text-[#CBD5E1] sm:text-[15px]">
                                  {project.recruiterSummary}
                                </p>

                                {/* Quantified Metrics Readout Strip */}
                                {project.metrics && project.metrics.length > 0 && (
                                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {project.metrics.slice(0, isFlagship ? 4 : 3).map((m, i) => (
                                      <div
                                        key={`${project.id}-m-${m.label}`}
                                        className="rounded-md border border-[#262F36] bg-[#0B0E10] px-3 py-2"
                                      >
                                        <span className="block font-mono text-[9px] uppercase tracking-wider text-[#64748B] tabular-nums">
                                          M{i + 1} · {m.label}
                                        </span>
                                        <span
                                          className="mt-0.5 block font-mono text-sm font-semibold tabular-nums"
                                          style={{ color: theme.hex }}
                                        >
                                          {m.value}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Tech stack badges */}
                                {project.tags.length > 0 && (
                                  <ul
                                    className="flex flex-wrap gap-1.5"
                                    aria-label={`${project.title} technologies`}
                                  >
                                    {project.tags.map((tag) => (
                                      <li
                                        key={tag}
                                        className="rounded border border-[#262F36] bg-[#0E1113] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1]"
                                      >
                                        {tag}
                                      </li>
                                    ))}
                                  </ul>
                                )}

                                {/* Preview thumbnail in Recruiter view for standard cards if present */}
                                {!isFlagship && project.images[0] && (
                                  <ImageThumb
                                    url={project.images[0].url}
                                    alt={project.images[0].alt}
                                    caption={project.images[0].caption}
                                    accentHex={theme.hex}
                                  />
                                )}
                              </motion.div>
                            ) : (
                              <motion.div
                                key={`${project.id}-engineer`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18 }}
                                className="space-y-4"
                              >
                                <p className="text-sm leading-[1.6] text-[#CBD5E1]">
                                  {eng.overview}
                                </p>

                                {eng.architecture && eng.architecture.length > 0 && (
                                  <div className="rounded-lg border border-[#262F36] bg-[#0B0E10] p-3.5">
                                    <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F1F5F9]">
                                      <Layers
                                        className="h-3.5 w-3.5"
                                        style={{ color: theme.hex }}
                                        aria-hidden="true"
                                      />
                                      Architecture
                                    </h3>
                                    <ul className="space-y-1.5 text-xs leading-[1.55] text-[#CBD5E1]">
                                      {eng.architecture.map((item, idx) => (
                                        <li key={idx} className="flex gap-2">
                                          <span
                                            className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                                            style={{ backgroundColor: theme.hex }}
                                            aria-hidden="true"
                                          />
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {eng.optimizationTradeoffs && eng.optimizationTradeoffs.length > 0 && (
                                  <div
                                    className={`rounded-lg border p-3.5 ${theme.borderClass} ${theme.softBgClass}`}
                                  >
                                    <h3
                                      className={`mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${theme.textClass}`}
                                    >
                                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                                      Optimization &amp; Trade-Offs
                                    </h3>
                                    <ul className="space-y-1.5 text-xs leading-[1.55] text-[#E2E8F0]">
                                      {eng.optimizationTradeoffs.map((item, idx) => (
                                        <li key={idx} className="flex gap-2">
                                          <CheckCircle2
                                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                            style={{ color: theme.hex }}
                                            aria-hidden="true"
                                          />
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {eng.engineeringDecisions && eng.engineeringDecisions.length > 0 && (
                                  <div className="rounded-lg border border-[#262F36] bg-[#0B0E10] p-3.5">
                                    <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F1F5F9]">
                                      <Cpu
                                        className="h-3.5 w-3.5"
                                        style={{ color: theme.hex }}
                                        aria-hidden="true"
                                      />
                                      Engineering Decisions
                                    </h3>
                                    <ul className="space-y-1.5 text-xs leading-[1.55] text-[#CBD5E1]">
                                      {eng.engineeringDecisions.map((item, idx) => (
                                        <li key={idx} className="flex gap-2">
                                          <span
                                            className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#94A3B8]"
                                            aria-hidden="true"
                                          />
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {eng.challengesAndSolutions &&
                                  eng.challengesAndSolutions.length > 0 && (
                                    <div className="rounded-lg border border-[#262F36] bg-[#0B0E10] p-3.5">
                                      <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#FBBF24]">
                                        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                                        Challenges &amp; Solutions
                                      </h3>
                                      <ul className="space-y-1.5 text-xs leading-[1.55] text-[#CBD5E1]">
                                        {eng.challengesAndSolutions.map((item, idx) => (
                                          <li key={idx} className="flex gap-2">
                                            <span
                                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#FBBF24]"
                                              aria-hidden="true"
                                            />
                                            <span>{item}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                {eng.reflections && eng.reflections.length > 0 && (
                                  <div className="rounded-lg border border-[#262F36] bg-[#0E1216] p-3.5">
                                    <h3 className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                                      <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                                      Reflection Notes
                                    </h3>
                                    <ul className="space-y-1 text-xs leading-[1.55] text-[#CBD5E1]">
                                      {eng.reflections.map((item, idx) => (
                                        <li key={idx}>{item}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {/* Images inside Engineer View */}
                                {!isFlagship && project.images.length > 0 && (
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {project.images.slice(0, 2).map((img) => (
                                      <ImageThumb
                                        key={img.url}
                                        url={img.url}
                                        alt={img.alt}
                                        caption={img.caption}
                                        accentHex={theme.hex}
                                      />
                                    ))}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Right column for flagship card: live decorative waveform + image */}
                        {isFlagship && (
                          <div className="space-y-3 lg:col-span-5">
                            <ScopeWaveform
                              color={theme.hex}
                              variant="flagship"
                              labelLeft="CH1: uLCD_BLIT // prevOcc DIFF"
                              labelRight="ESP32-C6 · ESP-IDF"
                            />
                            {project.images.length > 0 && (
                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                                {project.images.slice(0, 2).map((img) => (
                                  <ImageThumb
                                    key={img.url}
                                    url={img.url}
                                    alt={img.alt}
                                    caption={img.caption}
                                    accentHex={theme.hex}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer Action Bar */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#262F36] pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {project.links.slice(0, 2).map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-[#262F36] bg-[#0B0E10] px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#CBD5E1] transition hover:border-[#4ADE80]/50 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
                            >
                              {link.label}
                              <ArrowUpRight className="h-3 w-3 opacity-75" aria-hidden="true" />
                            </a>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProject?.(project)}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 ${theme.ringClass} ${theme.borderClass} ${theme.softBgClass} ${theme.textClass} hover:brightness-110`}
                        >
                          <Search className="h-3.5 w-3.5" aria-hidden="true" />
                          Inspect Probe
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Bottom Soft-Key Bezel Hint Bar */}
        <footer
          aria-label="Oscilloscope soft-key bar"
          className="mt-8 overflow-hidden rounded-xl border border-[#262F36] bg-[#0B0E10]"
        >
          <div className="grid grid-cols-2 divide-x divide-y divide-[#262F36] font-mono text-[11px] uppercase tracking-wider tabular-nums sm:grid-cols-4 sm:divide-y-0">
            <div className="px-4 py-3">
              <span className="block text-[9px] text-[#64748B]">F1 · Traces Loaded</span>
              <span className="mt-0.5 block font-semibold text-[#4ADE80]">
                {visibleProjects.length} / {projects.length} Channels
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const cycle: ChannelFilter[] = ['ALL', 'CH1', 'CH2', 'CH3'];
                const next = cycle[(cycle.indexOf(channelFilter) + 1) % cycle.length];
                setChannelFilter(next);
              }}
              className="px-4 py-3 text-left transition hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FBBF24]"
            >
              <span className="block text-[9px] text-[#64748B]">F2 · Cycle Channel</span>
              <span className="mt-0.5 block font-semibold text-[#FBBF24]">
                Active: {channelFilter}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('datasheet')}
              className="px-4 py-3 text-left transition hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22D3EE]"
            >
              <span className="block text-[9px] text-[#64748B]">F3 · Spec &amp; Resume</span>
              <span className="mt-0.5 block font-semibold text-[#22D3EE]">
                Open Datasheet →
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('room')}
              className="px-4 py-3 text-left transition hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4ADE80]"
            >
              <span className="block text-[9px] text-[#64748B]">F4 · Navigation</span>
              <span className="mt-0.5 block font-semibold text-[#F1F5F9]">
                Return to Room →
              </span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

export default LabBenchView;
