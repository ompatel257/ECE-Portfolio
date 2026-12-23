import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, type MotionStyle } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Radio,
  Sparkles,
} from 'lucide-react';
import type { Project, StationViewProps } from '../../types/portfolio';
import { ProjectHeroVisual } from '../MediaViewer';
import {
  ARCHITECTURAL_EASE,
  TACTILE_SPRING,
  usePointerSheen,
  useVisibilityGate,
} from '../../lib/motion';

type ChannelKey = 'CH1' | 'CH2' | 'CH3';
type ChannelFilter = 'ALL' | ChannelKey;

interface ChannelTheme {
  key: ChannelKey;
  hex: string;
  sheenRgba: string;
  label: string;
  probeText: string;
  textClass: string;
  borderClass: string;
  softBgClass: string;
  ctaClass: string;
  ringClass: string;
  activeFilterBg: string;
}

const CHANNEL_THEMES: Record<ChannelKey, ChannelTheme> = {
  CH1: {
    key: 'CH1',
    hex: '#4ADE80',
    sheenRgba: 'rgba(74, 222, 128, 0.14)',
    label: 'REAL-TIME & CTRL',
    probeText: '10× DC 1MΩ',
    textClass: 'text-[#4ADE80]',
    borderClass: 'border-[#4ADE80]/45',
    softBgClass: 'bg-[#4ADE80]/10',
    ctaClass: 'bg-[#4ADE80] text-[#0B0E10] hover:bg-[#6EE7B7]',
    ringClass: 'ring-[#4ADE80]',
    activeFilterBg: 'bg-[#4ADE80]',
  },
  CH2: {
    key: 'CH2',
    hex: '#FBBF24',
    sheenRgba: 'rgba(251, 191, 36, 0.14)',
    label: 'DIGITAL LOGIC',
    probeText: '10× DC 1MΩ',
    textClass: 'text-[#FBBF24]',
    borderClass: 'border-[#FBBF24]/45',
    softBgClass: 'bg-[#FBBF24]/10',
    ctaClass: 'bg-[#FBBF24] text-[#0B0E10] hover:bg-[#FCD34D]',
    ringClass: 'ring-[#FBBF24]',
    activeFilterBg: 'bg-[#FBBF24]',
  },
  CH3: {
    key: 'CH3',
    hex: '#22D3EE',
    sheenRgba: 'rgba(34, 211, 238, 0.14)',
    label: 'ROBOTICS & MOTION',
    probeText: '1× DIFF 50Ω',
    textClass: 'text-[#22D3EE]',
    borderClass: 'border-[#22D3EE]/45',
    softBgClass: 'bg-[#22D3EE]/10',
    ctaClass: 'bg-[#22D3EE] text-[#0B0E10] hover:bg-[#67E8F9]',
    ringClass: 'ring-[#22D3EE]',
    activeFilterBg: 'bg-[#22D3EE]',
  },
};

const CHANNEL_ORDER: ChannelKey[] = ['CH1', 'CH2', 'CH3'];
const STAGGER_AUTOPLAY_MS = [4400, 5300, 6100, 6900];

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

const GRATICULE_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(74, 222, 128, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(74, 222, 128, 0.045) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.025) 1px, transparent 1px)',
  backgroundSize: '64px 64px, 64px 64px, 16px 16px, 16px 16px',
};

const CARD_CV_STYLE: MotionStyle = {
  contentVisibility: 'auto',
  containIntrinsicSize: 'auto 420px',
};

/**
 * Live multi-channel header oscilloscope canvas (CH1 #4ADE80, CH2 #FBBF24, CH3 #22D3EE).
 * Uses an offscreen cached graticule backdrop + cached Path2D traces shifted on X,
 * strictly gated by IntersectionObserver + document.hidden + prefers-reduced-motion.
 */
const LiveScopeCanvas = React.memo(function LiveScopeCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isActive = useVisibilityGate(containerRef, '60px');

  const cacheRef = useRef<{
    width: number;
    height: number;
    dpr: number;
    backdrop: HTMLCanvasElement;
    ch1: Path2D;
    ch2: Path2D;
    ch3: Path2D;
    period: number;
  } | null>(null);
  const phaseRef = useRef(0);

  const buildCache = useCallback((width: number, height: number, dpr: number) => {
    const backdrop = document.createElement('canvas');
    backdrop.width = Math.max(1, Math.round(width * dpr));
    backdrop.height = Math.max(1, Math.round(height * dpr));
    const bctx = backdrop.getContext('2d');
    if (bctx) {
      bctx.scale(dpr, dpr);
      bctx.fillStyle = '#090C0E';
      bctx.fillRect(0, 0, width, height);

      // Fine graticule
      bctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      bctx.lineWidth = 1;
      const cols = 10;
      const rows = 4;
      for (let c = 1; c < cols; c += 1) {
        const x = Math.round((width / cols) * c) + 0.5;
        bctx.beginPath();
        bctx.moveTo(x, 0);
        bctx.lineTo(x, height);
        bctx.stroke();
      }
      for (let r = 1; r < rows; r += 1) {
        const y = Math.round((height / rows) * r) + 0.5;
        bctx.beginPath();
        bctx.moveTo(0, y);
        bctx.lineTo(width, y);
        bctx.stroke();
      }

      // Center trigger crosshair
      bctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      bctx.beginPath();
      bctx.moveTo(0, Math.round(height / 2) + 0.5);
      bctx.lineTo(width, Math.round(height / 2) + 0.5);
      bctx.moveTo(Math.round(width / 2) + 0.5, 0);
      bctx.lineTo(Math.round(width / 2) + 0.5, height);
      bctx.stroke();
    }

    // Build seamless periodic Path2D waveforms spanning width + 1 full period
    const period = 240;
    const totalW = width + period * 2;

    // CH1 (#4ADE80): ESP32 delta-cell burst / PWM logic trace
    const ch1 = new Path2D();
    const ch1Base = height * 0.34;
    const ch1Amp = height * 0.17;
    ch1.moveTo(0, ch1Base);
    for (let x = 0; x < totalW; x += period) {
      ch1.lineTo(x + 18, ch1Base);
      ch1.lineTo(x + 18, ch1Base - ch1Amp);
      ch1.lineTo(x + 48, ch1Base - ch1Amp);
      ch1.lineTo(x + 48, ch1Base);
      ch1.lineTo(x + 84, ch1Base);
      ch1.lineTo(x + 84, ch1Base - ch1Amp * 0.65);
      ch1.lineTo(x + 104, ch1Base - ch1Amp * 0.65);
      ch1.lineTo(x + 104, ch1Base);
      ch1.lineTo(x + 148, ch1Base);
      ch1.lineTo(x + 148, ch1Base - ch1Amp * 1.1);
      ch1.lineTo(x + 186, ch1Base - ch1Amp * 1.1);
      ch1.lineTo(x + 186, ch1Base);
      ch1.lineTo(x + period, ch1Base);
    }

    // CH2 (#FBBF24): Clean digital clock square wave
    const ch2 = new Path2D();
    const ch2Base = height * 0.62;
    const ch2Amp = height * 0.11;
    const step = 30;
    ch2.moveTo(0, ch2Base);
    for (let x = 0; x < totalW; x += step * 2) {
      ch2.lineTo(x, ch2Base - ch2Amp);
      ch2.lineTo(x + step, ch2Base - ch2Amp);
      ch2.lineTo(x + step, ch2Base);
      ch2.lineTo(x + step * 2, ch2Base);
    }

    // CH3 (#22D3EE): Smooth sinusoidal control / servo envelope
    const ch3 = new Path2D();
    const ch3Mid = height * 0.78;
    const ch3Amp = height * 0.13;
    for (let x = 0; x <= totalW; x += 4) {
      const theta = (x / period) * Math.PI * 2;
      const y = ch3Mid + Math.sin(theta) * ch3Amp;
      if (x === 0) ch3.moveTo(x, y);
      else ch3.lineTo(x, y);
    }

    cacheRef.current = { width, height, dpr, backdrop, ch1, ch2, ch3, period };
  }, []);

  const drawFrame = useCallback((phasePx: number) => {
    const canvas = canvasRef.current;
    const cache = cacheRef.current;
    if (!canvas || !cache) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr, backdrop, ch1, ch2, ch3, period } = cache;
    const offset = phasePx % period;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(backdrop, 0, 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'square';

    // CH3 cyan smooth trace
    ctx.save();
    ctx.translate(-offset * 0.75, 0);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.lineWidth = 4;
    ctx.stroke(ch3);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke(ch3);
    ctx.restore();

    // CH2 amber clock trace
    ctx.save();
    ctx.translate(-offset * 0.5, 0);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
    ctx.lineWidth = 3.5;
    ctx.stroke(ch2);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.35;
    ctx.stroke(ch2);
    ctx.restore();

    // CH1 green flagship phosphor trace
    ctx.save();
    ctx.translate(-offset, 0);
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.22)';
    ctx.lineWidth = 5;
    ctx.stroke(ch1);
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 1.85;
    ctx.stroke(ch1);
    ctx.restore();

    // Vertical trigger line marker
    const tx = Math.round(width * 0.5) + 0.5;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx, height);
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  // Resize observer keeps canvas crisp and rebuilds cached Path2Ds only on resize
  useEffect(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const resize = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(76, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      buildCache(width, height, dpr);
      drawFrame(phaseRef.current);
    };

    resize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [buildCache, drawFrame]);

  // Visibility-gated rAF animation loop
  useEffect(() => {
    if (!isActive) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTs, 50);
      lastTs = now;
      phaseRef.current += dt * 0.042;
      drawFrame(phaseRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isActive, drawFrame]);

  return (
    <div
      ref={containerRef}
      className="relative h-[88px] w-full overflow-hidden rounded-lg border border-[#262F36] bg-[#090C0E] sm:h-[96px]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute inset-x-2.5 bottom-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider tabular-nums">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#090C0E]/90 px-1.5 py-0.5 text-[#4ADE80]">
            CH1 3.3V/div
          </span>
          <span className="rounded bg-[#090C0E]/90 px-1.5 py-0.5 text-[#FBBF24]">
            CH2 5.0V/div
          </span>
          <span className="hidden rounded bg-[#090C0E]/90 px-1.5 py-0.5 text-[#22D3EE] sm:inline">
            CH3 1.0V/div
          </span>
        </div>
        <span className="rounded bg-[#090C0E]/90 px-1.5 py-0.5 text-[#94A3B8]">
          {isActive ? 'ACQ: LIVE' : 'ACQ: HOLD'}
        </span>
      </div>
    </div>
  );
});

interface BenchProjectCardProps {
  project: Project;
  channel: ChannelKey;
  isFlagship: boolean;
  isHighlighted: boolean;
  index: number;
  autoPlayMs: number;
  colSpan: string;
  onSelect: (project: Project) => void;
  registerRef: (id: string, el: HTMLElement | null) => void;
}

const BenchProjectCard = React.memo(function BenchProjectCard({
  project,
  channel,
  isFlagship,
  isHighlighted,
  index,
  autoPlayMs,
  colSpan,
  onSelect,
  registerRef,
}: BenchProjectCardProps) {
  const theme = CHANNEL_THEMES[channel];
  const sheen = usePointerSheen<HTMLElement>();
  const isFirst = index === 0;
  const visibleTags = project.tags.slice(0, 4);
  const extraTagCount = Math.max(0, project.tags.length - visibleTags.length);
  const externalLinks = project.links.filter(
    (link) => link.kind === 'live' || link.kind === 'repo'
  );

  const setRefs = useCallback(
    (el: HTMLElement | null) => {
      sheen.ref.current = el;
      registerRef(project.id, el);
    },
    [project.id, registerRef, sheen.ref]
  );

  const cardStyle = useMemo<MotionStyle>(
    () =>
      ({
        '--sheen-color': theme.sheenRgba,
        ...(isFirst ? undefined : CARD_CV_STYLE),
      }) as MotionStyle,
    [isFirst, theme.sheenRgba]
  );

  return (
    <motion.article
      ref={setRefs}
      onPointerEnter={sheen.onPointerEnter}
      onPointerMove={sheen.onPointerMove}
      onPointerLeave={sheen.onPointerLeave}
      data-highlighted={isHighlighted ? 'true' : undefined}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.045, 0.36),
        ease: ARCHITECTURAL_EASE,
      }}
      style={cardStyle}
      className={`card-sheen card-lift group relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-[#14191D] ${
        isFirst ? '' : 'card-cv'
      } ${colSpan} ${
        isHighlighted
          ? `${theme.borderClass} ring-2 ${theme.ringClass}`
          : 'border-[#262F36]'
      }`}
    >
      {/* Channel-coded top bezel bar */}
      <div className="h-1 w-full shrink-0" style={{ backgroundColor: theme.hex }} aria-hidden="true" />
      {/* Channel-coded left bezel rail */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 top-1 w-[3px] opacity-90"
        style={{ backgroundColor: theme.hex }}
        aria-hidden="true"
      />

      <div
        className={`flex flex-1 flex-col p-4 pl-5 sm:p-5 sm:pl-6 ${
          isFlagship ? 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-6' : ''
        }`}
      >
        {/* Fixed 16:10 Media Lead */}
        <div className={isFlagship ? 'mb-4 lg:col-span-6 lg:mb-0' : 'mb-4'}>
          <div className="overflow-hidden rounded-lg border border-[#262F36] bg-[#0B0E10]">
            <ProjectHeroVisual
              project={project}
              theme="lab-bench"
              aspectClassName="aspect-[16/10]"
              priority={isFirst}
              autoPlayMs={autoPlayMs}
              onOpenVideo={() => onSelect(project)}
            />
          </div>
        </div>

        {/* Strict Symmetry Card Body */}
        <div className={`flex min-w-0 flex-1 flex-col ${isFlagship ? 'lg:col-span-6' : ''}`}>
          {/* Channel Readout Strip */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider tabular-nums">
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
              <span className="hidden text-[#94A3B8] sm:inline">{theme.probeText}</span>
              {project.isNew && (
                <span className="inline-flex items-center gap-1 rounded border border-[#4ADE80]/50 bg-[#4ADE80]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#86EFAC]">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  NEW
                </span>
              )}
              {isFlagship && (
                <span className="rounded border border-[#FBBF24]/45 bg-[#FBBF24]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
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
              <span className="font-mono text-[10px] text-[#94A3B8] tabular-nums">
                {[project.courseOrContext, project.date].filter(Boolean).join(' · ')}
              </span>
            )}
          </div>

          <h2
            className={`font-display font-bold tracking-[-0.02em] text-[#F8FAFC] ${
              isFlagship ? 'text-2xl sm:text-[28px] sm:leading-tight' : 'text-lg sm:text-xl'
            }`}
          >
            {project.title}
          </h2>

          {project.subtitle && (
            <p className="mt-1 truncate font-mono text-xs text-[#94A3B8]">{project.subtitle}</p>
          )}

          {/* Locked line-clamp-2 summary */}
          <p className="mt-2.5 line-clamp-2 text-sm leading-[1.6] text-[#CBD5E1]">
            {project.recruiterSummary}
          </p>

          {/* Compact Metric Strip (max 3) */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {project.metrics.slice(0, 3).map((m, idx) => (
                <div
                  key={`${project.id}-m-${m.label}`}
                  className="rounded-md border border-[#262F36] bg-[#0B0E10] px-2.5 py-1.5"
                >
                  <span className="block truncate font-mono text-[9px] uppercase tracking-wider text-[#94A3B8] tabular-nums">
                    M{idx + 1} · {m.label}
                  </span>
                  <span
                    className="mt-0.5 block truncate font-mono text-xs font-semibold tabular-nums"
                    style={{ color: theme.hex }}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Max 4 compact tech pills + +N overflow badge */}
          {visibleTags.length > 0 && (
            <ul
              className="mb-4 mt-3.5 flex flex-wrap gap-1.5"
              aria-label={`${project.title} technologies`}
            >
              {visibleTags.map((tag) => (
                <li
                  key={tag}
                  className="rounded border border-[#262F36] bg-[#0E1113] px-2 py-0.5 font-mono text-[10px] text-[#CBD5E1]"
                >
                  {tag}
                </li>
              ))}
              {extraTagCount > 0 && (
                <li className="rounded border border-[#262F36] bg-[#0B0E10] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8] tabular-nums">
                  +{extraTagCount}
                </li>
              )}
            </ul>
          )}

          {/* Bottom-aligned CTA with kinetic arrow */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-[#262F36] pt-4">
            <button
              type="button"
              onClick={() => onSelect(project)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-transform duration-100 ease-out active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#14191D] ${theme.ctaClass} ${theme.ringClass}`}
            >
              Open Project Dossier
              <ArrowUpRight className="cta-arrow h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {externalLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {externalLinks.slice(0, 2).map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[#262F36] bg-[#0B0E10] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#CBD5E1] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-75" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
});

export function LabBenchView({
  projects,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>('ALL');
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const registerRef = useCallback((id: string, el: HTMLElement | null) => {
    cardRefs.current[id] = el;
  }, []);

  const handleSelectProject = useCallback(
    (project: Project) => {
      onSelectProject?.(project);
    },
    [onSelectProject]
  );

  const indexedProjects = useMemo(() => {
    const mapped = projects.map((project, index) => ({
      project,
      channel: resolveChannel(project, index),
      isFlagship: isFlagshipBenchProject(project),
    }));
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

  useEffect(() => {
    if (!highlightedProjectId) return;
    const target = indexedProjects.find((p) => p.project.id === highlightedProjectId);
    if (!target) return;
    if (channelFilter !== 'ALL' && channelFilter !== target.channel) {
      setChannelFilter('ALL');
    }
    const timer = window.setTimeout(() => {
      cardRefs.current[highlightedProjectId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedProjectId, indexedProjects, channelFilter]);

  const nonFlagshipCount = visibleProjects.filter((item) => !item.isFlagship).length;
  const standardColSpan =
    nonFlagshipCount === 1
      ? 'lg:col-span-12'
      : nonFlagshipCount === 2
        ? 'lg:col-span-6'
        : 'lg:col-span-6 xl:col-span-4';

  const filterTabs: { id: ChannelFilter; label: string; sub?: string; dot?: string; activeBg: string }[] = [
    { id: 'ALL', label: 'ALL', activeBg: 'bg-[#F1F5F9]' },
    ...CHANNEL_ORDER.map((ch) => ({
      id: ch as ChannelFilter,
      label: ch,
      sub: CHANNEL_THEMES[ch].label,
      dot: CHANNEL_THEMES[ch].hex,
      activeBg: CHANNEL_THEMES[ch].activeFilterBg,
    })),
  ];

  return (
    <section
      aria-label="Lab Bench — Embedded Systems and Robotics"
      className="scope-graticule relative min-h-screen w-full overflow-x-clip bg-[#0E1113] pb-16 pt-6 text-[#F1F5F9]"
      style={GRATICULE_BG_STYLE}
    >
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Top Instrument Readout Bar */}
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
          className="mb-6 overflow-hidden rounded-xl border border-[#262F36] bg-[#14191D]"
        >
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
                <span className="inline-block h-2 w-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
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

          <div className="grid grid-cols-1 items-center gap-5 px-4 py-5 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="mb-1 font-mono text-xs uppercase tracking-[0.16em] text-[#94A3B8]">
                Embedded Firmware · Real-Time Display · Robotics &amp; Actuation
              </p>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl">
                The Lab Bench
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-[1.6] text-[#CBD5E1]">
                Hardware-in-the-loop builds probed across CH1–CH3. Open any project dossier for
                full visuals, video demos, architecture specs, and reflections.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-6">
              <LiveScopeCanvas />
              {onNavigate && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#262F36] bg-[#0E1113] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#CBD5E1] transition-transform duration-100 ease-out active:scale-[0.985] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Room View
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('datasheet')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#262F36] bg-[#0E1113] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#CBD5E1] transition-transform duration-100 ease-out active:scale-[0.985] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Datasheet &amp; Resume
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Channel Filter Bar with sliding layoutId pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262F36] bg-[#101418] px-4 py-3 sm:px-6">
            <div
              role="group"
              aria-label="Filter projects by oscilloscope channel"
              className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#262F36] bg-[#0B0E10] p-1"
            >
              {filterTabs.map((tab) => {
                const isActive = channelFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setChannelFilter(tab.id)}
                    aria-pressed={isActive}
                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] ${
                      isActive ? 'text-[#0B0E10]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="bench-channel-pill"
                        transition={TACTILE_SPRING}
                        className={`absolute inset-0 -z-10 rounded-md ${tab.activeBg}`}
                        aria-hidden="true"
                      />
                    )}
                    {tab.dot && (
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: isActive ? '#0B0E10' : tab.dot }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{tab.label}</span>
                    {tab.sub && (
                      <span className="hidden text-[10px] opacity-80 md:inline">{tab.sub}</span>
                    )}
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        isActive ? 'bg-black/15 text-[#0B0E10]' : 'bg-[#14191D] text-[#CBD5E1]'
                      }`}
                    >
                      {channelCounts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
              SHOWING <span className="font-semibold text-[#F1F5F9]">{visibleProjects.length}</span>{' '}
              / {indexedProjects.length} TRACES
            </div>
          </div>
        </motion.header>

        {/* Visual-First Bento Grid */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#262F36] bg-[#14191D] px-6 py-14 text-center">
            <Activity className="mx-auto mb-3 h-7 w-7 text-[#64748B]" aria-hidden="true" />
            <p className="font-mono text-sm uppercase tracking-wider text-[#CBD5E1]">
              No signal detected on {channelFilter}
            </p>
            <button
              type="button"
              onClick={() => setChannelFilter('ALL')}
              className="mt-4 rounded-md border border-[#4ADE80]/50 bg-[#4ADE80]/15 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#4ADE80] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
            >
              Reset Channel Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {visibleProjects.map(({ project, channel, isFlagship }, idx) => (
              <BenchProjectCard
                key={project.id}
                project={project}
                channel={channel}
                isFlagship={isFlagship}
                isHighlighted={highlightedProjectId === project.id}
                index={idx}
                autoPlayMs={STAGGER_AUTOPLAY_MS[idx % STAGGER_AUTOPLAY_MS.length]}
                colSpan={isFlagship ? 'lg:col-span-12' : standardColSpan}
                onSelect={handleSelectProject}
                registerRef={registerRef}
              />
            ))}
          </div>
        )}

        {/* Bottom Soft-Key Bezel Hint Bar */}
        <footer
          aria-label="Oscilloscope soft-key bar"
          className="mt-8 overflow-hidden rounded-xl border border-[#262F36] bg-[#0B0E10]"
        >
          <div className="grid grid-cols-2 divide-x divide-y divide-[#262F36] font-mono text-[11px] uppercase tracking-wider tabular-nums sm:grid-cols-4 sm:divide-y-0">
            <div className="px-4 py-3">
              <span className="block text-[9px] text-[#94A3B8]">F1 · Traces Loaded</span>
              <span className="mt-0.5 block font-semibold text-[#4ADE80]">
                {visibleProjects.length} / {projects.length} Channels
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const cycle: ChannelFilter[] = ['ALL', 'CH1', 'CH2', 'CH3'];
                setChannelFilter(cycle[(cycle.indexOf(channelFilter) + 1) % cycle.length]);
              }}
              className="px-4 py-3 text-left hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FBBF24]"
            >
              <span className="block text-[9px] text-[#94A3B8]">F2 · Cycle Channel</span>
              <span className="mt-0.5 block font-semibold text-[#FBBF24]">
                Active: {channelFilter}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('datasheet')}
              className="px-4 py-3 text-left hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22D3EE]"
            >
              <span className="block text-[9px] text-[#94A3B8]">F3 · Spec &amp; Resume</span>
              <span className="mt-0.5 block font-semibold text-[#22D3EE]">
                Open Datasheet →
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('room')}
              className="px-4 py-3 text-left hover:bg-[#14191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4ADE80]"
            >
              <span className="block text-[9px] text-[#94A3B8]">F4 · Navigation</span>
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
