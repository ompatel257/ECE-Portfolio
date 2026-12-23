import { memo, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Film,
  Play,
  Radio,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ARCHITECTURAL_EASE, useVisibilityGate } from '../lib/motion';
import type { Project, ProjectImage, ProjectVideo, StationId } from '../types/portfolio';

export interface ProjectVideoPlayerProps {
  video: ProjectVideo;
  theme?: StationId;
  className?: string;
}

export interface ProjectHeroVisualProps {
  project: Project;
  theme?: StationId;
  aspectClassName?: string;
  priority?: boolean;
  autoPlayMs?: number;
  autoPlay?: boolean;
  showManualControlsOnHover?: boolean;
  showVideoBadge?: boolean;
  onOpenVideo?: () => void;
}

export interface FramedProjectImageProps {
  image: ProjectImage;
  fallbackIndex?: number;
  theme?: StationId;
  priority?: boolean;
  className?: string;
  onError?: () => void;
  showPlateCaption?: boolean;
}

const THEME_PALETTE: Record<
  StationId,
  {
    bg: string;
    panel: string;
    border: string;
    accent: string;
    accent2: string;
    text: string;
    muted: string;
  }
> = {
  'mission-control': {
    bg: '#090E17',
    panel: '#101827',
    border: '#1E293B',
    accent: '#38BDF8',
    accent2: '#22C55E',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
  'silicon-fab': {
    bg: '#0A0D12',
    panel: '#121722',
    border: '#263044',
    accent: '#D4AF37',
    accent2: '#B87333',
    text: '#E2E8F0',
    muted: '#94A3B8',
  },
  'lab-bench': {
    bg: '#0B0E10',
    panel: '#14191D',
    border: '#262F36',
    accent: '#4ADE80',
    accent2: '#22D3EE',
    text: '#F1F5F9',
    muted: '#94A3B8',
  },
  datasheet: {
    bg: '#141414',
    panel: '#1D1D1D',
    border: '#383838',
    accent: '#FF4F00',
    accent2: '#F4F4F0',
    text: '#F4F4F0',
    muted: '#A3A3A3',
  },
  corkboard: {
    bg: '#1B2D45',
    panel: '#1E3A5F',
    border: '#3A5F8F',
    accent: '#FDE68A',
    accent2: '#D97706',
    text: '#FAF6EE',
    muted: '#CBD5E1',
  },
};

/**
 * Smart media framer shared by station cards and the modal sticky visual plate.
 * Uses full-fit `object-contain` on ALL project images so hardware edges, cutouts,
 * breadboards, CAD assemblies, and schematics are never cropped or zoomed.
 */
export const FramedProjectImage = memo(function FramedProjectImage({
  image,
  fallbackIndex = 0,
  theme = 'mission-control',
  priority = false,
  className = '',
  onError,
  showPlateCaption = true,
}: FramedProjectImageProps) {
  const isSchematic = image.presentation === 'schematic';
  const p = THEME_PALETTE[theme];
  const plateLabel =
    image.figLabel || `FIG ${String(fallbackIndex + 1).padStart(2, '0')} // SCHEMATIC`;

  if (isSchematic) {
    return (
      <div
        className={`flex h-full w-full flex-col overflow-hidden bg-[#EFEFE9] ${className}`}
        style={{ boxShadow: 'inset 0 0 0 1px rgba(17, 17, 17, 0.14)' }}
      >
        <div className="flex min-h-0 flex-1 items-center justify-center bg-[#F8FAFC] p-2.5 sm:p-3">
          <img
            src={image.url}
            alt={image.alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={onError}
            className="h-full w-full object-contain"
          />
        </div>
        {showPlateCaption && (
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#111111]/12 bg-[#EFEFE9] px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-wider text-[#334155]">
            <span className="truncate">{plateLabel}</span>
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: p.accent === '#FDE68A' ? '#D97706' : p.accent }}
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden p-2 ring-1 ring-inset ring-white/10 sm:p-2.5 ${className}`}
      style={{ backgroundColor: p.bg }}
    >
      <img
        src={image.url}
        alt={image.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={onError}
        className="h-full w-full rounded-[2px] object-contain"
      />
    </div>
  );
});

function ChapterMapDiagram() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#090E17] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-[#38BDF8]">
        <span className="inline-flex items-center gap-1.5">
          <Radio className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>CHAPTERMAP // SPINE GRAPH</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-1.5 py-0.5 text-[9px] text-[#4ADE80]">
          <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
          GTID STRIPPED
        </span>
      </div>

      <svg
        viewBox="0 0 480 185"
        className="my-1 w-full flex-1"
        role="img"
        aria-label="ChapterMap semester-spine graph and client-side DegreeWorks PDF sanitizer diagram"
      >
        <defs>
          <pattern id="cm-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#38BDF8" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="480" height="185" fill="url(#cm-grid)" />

        <line x1="48" y1="62" x2="432" y2="62" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="2" />
        <line x1="145" y1="62" x2="240" y2="108" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="240" y1="62" x2="335" y2="108" stroke="#22C55E" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="335" y1="62" x2="420" y2="108" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.5" />

        {[
          { x: 64, label: 'FA24', sub: 'ECE 1100', color: '#38BDF8' },
          { x: 145, label: 'SP25', sub: 'ECE 2020', color: '#38BDF8' },
          { x: 240, label: 'FA25', sub: 'ECE 2031', color: '#22C55E' },
          { x: 335, label: 'SP26', sub: 'ECE 2035', color: '#38BDF8' },
          { x: 420, label: 'FA26', sub: 'THREADS', color: '#FBBF24' },
        ].map((n) => (
          <g key={n.label} transform={`translate(${n.x}, 62)`}>
            <circle r="16" fill="#0B1320" stroke={n.color} strokeWidth="1.5" />
            <circle r="4" fill={n.color} />
            <text y="-22" textAnchor="middle" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="600">
              {n.label}
            </text>
            <text y="30" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8">
              {n.sub}
            </text>
          </g>
        ))}

        {[
          { x: 240, y: 112, label: 'CIRCUIT TECH', c: '#38BDF8' },
          { x: 335, y: 112, label: 'ROBOTICS', c: '#22C55E' },
          { x: 420, y: 112, label: 'CONSTELLATION', c: '#FBBF24' },
        ].map((b) => (
          <g key={b.label} transform={`translate(${b.x}, ${b.y})`}>
            <rect x="-40" y="-10" width="80" height="20" rx="3" fill="#101827" stroke={b.c} strokeOpacity="0.65" />
            <text y="3" textAnchor="middle" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
              {b.label}
            </text>
          </g>
        ))}

        <g transform="translate(22, 144)">
          <rect width="128" height="28" rx="4" fill="#101827" stroke="#38BDF8" strokeOpacity="0.5" />
          <text x="64" y="12" textAnchor="middle" fill="#7DD3FC" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700">
            DegreeWorks PDF
          </text>
          <text x="64" y="22" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7">
            Client-Side pdf.js
          </text>

          <line x1="128" y1="14" x2="156" y2="14" stroke="#38BDF8" strokeWidth="1.5" />
          <polygon points="154,10 162,14 154,18" fill="#38BDF8" />

          <rect x="162" width="116" height="28" rx="4" fill="#0F1F18" stroke="#22C55E" strokeOpacity="0.7" />
          <text x="220" y="12" textAnchor="middle" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700">
            PII Sanitizer
          </text>
          <text x="220" y="22" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7">
            Strip GTID before DB
          </text>

          <line x1="278" y1="14" x2="306" y2="14" stroke="#22C55E" strokeWidth="1.5" />
          <polygon points="304,10 312,14 304,18" fill="#22C55E" />

          <rect x="312" width="124" height="28" rx="4" fill="#101827" stroke="#38BDF8" strokeOpacity="0.5" />
          <text x="374" y="12" textAnchor="middle" fill="#F8FAFC" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700">
            Supabase RLS DB
          </text>
          <text x="374" y="22" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7">
            Live Sync + OAuth
          </text>
        </g>
      </svg>

      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-slate-400">
        <span>NEXT.JS · SUPABASE · VERCEL</span>
        <span className="tabular text-[#38BDF8]">CHAPTERMAP.VERCEL.APP</span>
      </div>
    </div>
  );
}

function TouchScreenTesterDiagram() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#090E17] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-[#38BDF8]">
        <span>TELEMETRY // XY GANTRY PROBE</span>
        <span className="tabular rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-1.5 py-0.5 text-[9px] text-[#4ADE80]">
          94% FASTER QA
        </span>
      </div>

      <svg
        viewBox="0 0 480 185"
        className="my-1 w-full flex-1"
        role="img"
        aria-label="Automated XY gantry touch-screen probe path and 8 hour to 30 minute QA benchmark"
      >
        <defs>
          <pattern id="tst-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#38BDF8" strokeOpacity="0.09" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="20" y="16" width="218" height="150" rx="6" fill="url(#tst-grid)" stroke="#38BDF8" strokeOpacity="0.4" />
        <text x="32" y="34" fill="#7DD3FC" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600">
          DUT TOUCH MATRIX (G-CODE)
        </text>
        <polyline
          points="44,54 212,54 212,80 44,80 44,106 212,106 212,132 44,132 44,152 162,152"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 4"
        />
        {[
          [44, 54],
          [128, 54],
          [212, 54],
          [212, 80],
          [128, 80],
          [44, 80],
          [44, 106],
          [128, 106],
          [212, 106],
          [212, 132],
          [44, 132],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="#22C55E" />
        ))}
        <g transform="translate(162, 152)">
          <circle r="9" fill="#38BDF8" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="1.5" />
          <circle r="2.8" fill="#FFFFFF" />
        </g>

        <g transform="translate(260, 16)">
          <rect width="200" height="150" rx="6" fill="#101827" stroke="#1E293B" />
          <text x="16" y="24" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600">
            CYCLE TIME BENCHMARK
          </text>

          <text x="16" y="54" fill="#CBD5E1" fontFamily="JetBrains Mono, monospace" fontSize="9">
            Manual QA
          </text>
          <text x="184" y="54" textAnchor="end" fill="#F8FAFC" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">
            8.0 hrs
          </text>
          <rect x="16" y="62" width="168" height="12" rx="2" fill="#1E293B" />
          <rect x="16" y="62" width="168" height="12" rx="2" fill="#64748B" />

          <text x="16" y="100" fill="#7DD3FC" fontFamily="JetBrains Mono, monospace" fontSize="9">
            Automated Rig
          </text>
          <text x="184" y="100" textAnchor="end" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">
            0.5 hrs
          </text>
          <rect x="16" y="108" width="168" height="12" rx="2" fill="#1E293B" />
          <rect x="16" y="108" width="11" height="12" rx="2" fill="#22C55E" />

          <text x="16" y="138" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
            Δ −94% across 600+ units
          </text>
        </g>
      </svg>

      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-slate-400">
        <span>C · PYTHON · G-CODE · FLASK</span>
        <span>NDA SAFE SCHEMATIC</span>
      </div>
    </div>
  );
}

const TIMER_REG_ROWS = [
  { addr: '0x70', name: 'CH0_STOPWATCH', note: 'run / pause / clr', rw: 'R/W', color: '#4ADE80' },
  { addr: '0x71', name: 'CH1_COUNTDOWN', note: 'sat. decrement → 0', rw: 'R/W', color: '#D4AF37' },
  { addr: '0x72', name: 'CH2_PERIOD', note: 'interval reload', rw: 'R/W', color: '#D4AF37' },
  { addr: '0x73', name: 'CH2_EVENTS', note: 'auto-clear latch', rw: 'R', color: '#38BDF8' },
  { addr: '0x74', name: 'TIMER_STATUS', note: 'flags / rst all', rw: 'R/W', color: '#B87333' },
] as const;

/**
 * Rebuilt U1 Timer diagram using real CSS Grid columns so address, register name,
 * description, and R/W badge NEVER collide at any card width or alongside DEMO VIDEO badge.
 */
function TimerBusDiagram({
  label = 'SCOMP BUS ↔ 0x70–0x74',
  reserveVideoOverlaySpace = false,
}: {
  label?: string;
  reserveVideoOverlaySpace?: boolean;
}) {
  return (
    <div
      className={`cad-dot-grid relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0D12] px-3.5 py-3 sm:px-4 sm:py-3.5 ${
        reserveVideoOverlaySpace ? 'pb-11' : ''
      }`}
    >
      {/* Clean top silkscreen bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[#242C3D] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#D4AF37]">
        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold">
          <Cpu className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 rounded border border-[#B87333]/60 bg-[#B87333]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#FBBF24]">
          CLK_10HZ
        </span>
      </div>

      {/* Main 2-column bus diagram */}
      <div className="my-2 grid min-h-0 flex-1 grid-cols-[1fr] items-center gap-2.5 sm:grid-cols-[88px_minmax(0,1fr)]">
        {/* SCOMP Soft-Core CPU Block */}
        <div className="hidden h-full flex-col items-center justify-center rounded border border-[#D4AF37]/70 bg-[#121722] px-2 py-2.5 text-center sm:flex">
          <span className="font-mono text-xs font-bold tracking-wider text-[#D4AF37]">SCOMP</span>
          <span className="mt-0.5 font-mono text-[8px] uppercase text-[#E2E8F0]">Soft-Core</span>
          <div className="my-2 h-px w-full bg-[#242C3D]" />
          <span className="font-mono text-[8px] text-[#94A3B8]">IN / OUT</span>
          <span className="font-mono text-[8px] text-[#94A3B8]">BUS[15:0]</span>
          <span className="mt-1.5 rounded bg-[#B87333]/20 px-1.5 py-0.5 font-mono text-[7px] font-semibold text-[#FBBF24]">
            DE10-LITE
          </span>
        </div>

        {/* 5 Memory-mapped registers — guaranteed non-overlapping CSS Grid */}
        <div className="flex flex-col gap-1.5" role="list" aria-label="SCOMP Timer Registers 0x70 to 0x74">
          {TIMER_REG_ROWS.map((r) => (
            <div
              key={r.addr}
              role="listitem"
              className="grid grid-cols-[40px_minmax(0,1fr)_36px] items-center gap-2 rounded border bg-[#121722] px-2.5 py-1.5"
              style={{ borderColor: `${r.color}55` }}
            >
              <span className="tabular font-mono text-[10px] font-bold text-[#D4AF37]">
                {r.addr}
              </span>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                <span className="truncate font-mono text-[9.5px] font-semibold text-[#F8FAFC]">
                  {r.name}
                </span>
                <span className="hidden truncate font-mono text-[8.5px] text-[#94A3B8] md:inline">
                  {r.note}
                </span>
              </div>
              <span
                className="flex h-4 w-9 items-center justify-center rounded font-mono text-[8px] font-bold"
                style={{
                  color: r.color,
                  backgroundColor: `${r.color}1F`,
                  border: `1px solid ${r.color}55`,
                }}
              >
                {r.rw}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer silkscreen line */}
      <div className="flex items-center justify-between gap-2 border-t border-[#242C3D]/80 pt-1.5 font-mono text-[9px] uppercase tracking-wider text-slate-400">
        <span className="truncate">VHDL · QUARTUS PRIME · MODELSIM</span>
        <span className="shrink-0 text-[#D4AF37]/90">REV 2.6 // U1</span>
      </div>
    </div>
  );
}

function Esp32PipelineDiagram({
  label = 'ESP32-C6 // main.c ↔ conveyor.c',
  reserveVideoOverlaySpace = false,
}: {
  label?: string;
  reserveVideoOverlaySpace?: boolean;
}) {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0E10] p-4 sm:p-5 ${
        reserveVideoOverlaySpace ? 'pb-12' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-[#4ADE80]">
        <span className="inline-flex items-center gap-1.5">
          <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
        <span className="rounded border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-1.5 py-0.5 text-[9px] text-[#22D3EE]">
          CH1 // REAL-TIME
        </span>
      </div>

      <svg
        viewBox="0 0 480 185"
        className="my-1 w-full flex-1"
        role="img"
        aria-label="ESP32-C6 main.c and conveyor.c prevOcc dirty-cell caching pipeline for uLCD display"
      >
        <defs>
          <pattern id="esp-grat" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#4ADE80" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="480" height="185" fill="url(#esp-grat)" />

        <rect x="20" y="24" width="130" height="90" rx="4" fill="#14191D" stroke="#4ADE80" strokeWidth="1.5" />
        <text x="85" y="46" textAnchor="middle" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
          main.c
        </text>
        <text x="85" y="64" textAnchor="middle" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace" fontSize="8">
          Game State FSM
        </text>
        <text x="85" y="80" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
          Input Polling
        </text>
        <text x="85" y="96" textAnchor="middle" fill="#FBBF24" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
          Non-Blocking SFX
        </text>

        <line x1="150" y1="68" x2="176" y2="68" stroke="#4ADE80" strokeWidth="1.5" />
        <polygon points="174,64 182,68 174,72" fill="#4ADE80" />

        <rect x="182" y="24" width="142" height="90" rx="4" fill="#14191D" stroke="#22D3EE" strokeWidth="1.5" />
        <text x="253" y="46" textAnchor="middle" fill="#22D3EE" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">
          conveyor.c
        </text>
        <text x="253" y="64" textAnchor="middle" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace" fontSize="8">
          Belt Physics
        </text>
        <rect x="196" y="74" width="114" height="28" rx="3" fill="#0B1A1E" stroke="#4ADE80" strokeOpacity="0.6" />
        <text x="253" y="86" textAnchor="middle" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="7.8" fontWeight="700">
          prevOcc Diff Cache
        </text>
        <text x="253" y="96" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="6.8">
          Dirty cells only
        </text>

        <line x1="324" y1="68" x2="350" y2="68" stroke="#22D3EE" strokeWidth="1.5" />
        <polygon points="348,64 356,68 348,72" fill="#22D3EE" />

        <rect x="356" y="24" width="104" height="90" rx="4" fill="#080B0D" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="408" y="40" textAnchor="middle" fill="#FBBF24" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700">
          uLCD_BLIT
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={368 + i * 16}
            y="62"
            width="13"
            height="13"
            rx="1.5"
            fill={i === 1 || i === 3 ? '#4ADE80' : '#1E293B'}
            fillOpacity={i === 1 || i === 3 ? 0.85 : 0.8}
          />
        ))}
        <rect x="400" y="46" width="11" height="11" rx="1" fill="#22D3EE" />
        <text x="408" y="92" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7">
          11×11 Piskel Sprites
        </text>
        <text x="408" y="104" textAnchor="middle" fill="#4ADE80" fontFamily="JetBrains Mono, monospace" fontSize="6.8">
          Zero UART Stall
        </text>

        <polyline
          points="20,152 60,152 60,132 108,132 108,152 162,152 162,138 184,138 184,152 246,152 246,130 296,130 296,152 356,152 356,134 388,134 388,152 460,152"
          fill="none"
          stroke="#4ADE80"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text x="20" y="170" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
          CH1 = RENDER_BURST (CHANGED CELLS)  |  CH2 = AUDIO_IRQ (NON-BLOCKING)
        </text>
      </svg>

      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-slate-400">
        <span>EMBEDDED C · ESP-IDF · ESP32-C6</span>
        <span>MELTDOWN + LEADERBOARD</span>
      </div>
    </div>
  );
}

function DefaultSchematicCard({
  project,
  theme,
}: {
  project: Project;
  theme: StationId;
}) {
  const p = THEME_PALETTE[theme];
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5"
      style={{ backgroundColor: p.bg, color: p.text }}
    >
      <div
        className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest"
        style={{ color: p.accent }}
      >
        <span>{project.category}</span>
        {project.date && <span className="tabular opacity-80">{project.date}</span>}
      </div>
      <div>
        <p className="font-display text-lg font-bold leading-tight">{project.title}</p>
        {project.subtitle && (
          <p className="mt-1 line-clamp-2 text-xs" style={{ color: p.muted }}>
            {project.subtitle}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {project.tags.slice(0, 4).map((tag) => (
          <span
            key={tag}
            className="rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider"
            style={{ borderColor: p.border, color: p.muted, backgroundColor: p.panel }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export const ProjectVideoPlayer = memo(function ProjectVideoPlayer({
  video,
  theme = 'silicon-fab',
  className = '',
}: ProjectVideoPlayerProps) {
  const [failed, setFailed] = useState(false);
  const [ytLoaded, setYtLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setYtLoaded(false);
  }, [video.src, video.youtubeId]);

  const p = THEME_PALETTE[theme];
  const descriptor = `${video.title} ${video.expectedFilePath} ${video.src ?? ''}`.toLowerCase();
  const isTimer = descriptor.includes('timer') || descriptor.includes('0x70');
  const isEsp32 =
    descriptor.includes('esp32') || descriptor.includes('conveyor') || descriptor.includes('game');

  const isYoutube = Boolean(video.youtubeId);
  const showFallback = !isYoutube && (!video.src || failed);
  const isSideways = video.rotateDeg === -90 || video.rotateDeg === 90;
  const youtubeWatchUrl = video.youtubeId ? `https://youtu.be/${video.youtubeId}` : null;
  const youtubeThumbUrl = video.youtubeId
    ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
    : null;
  const youtubeEmbedUrl = video.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1&autoplay=1`
    : null;

  return (
    <div
      className={`overflow-hidden rounded-lg border ${className}`}
      style={{ borderColor: p.border, backgroundColor: p.panel }}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {isYoutube && youtubeEmbedUrl ? (
          ytLoaded ? (
            isSideways ? (
              <iframe
                src={youtubeEmbedUrl}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute left-1/2 top-1/2 border-0"
                style={{
                  width: '56.25%',
                  height: '56.25%',
                  transform: `translate(-50%, -50%) rotate(${video.rotateDeg}deg)`,
                }}
              />
            ) : (
              <iframe
                src={youtubeEmbedUrl}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            )
          ) : (
            <button
              type="button"
              onClick={() => setYtLoaded(true)}
              aria-label={`Play ${video.title}`}
              className="group relative flex h-full w-full items-center justify-center overflow-hidden bg-black text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8]"
            >
              {youtubeThumbUrl && (
                <img
                  src={youtubeThumbUrl}
                  alt={video.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-80 transition-transform duration-200 group-hover:scale-[1.03] group-hover:opacity-95"
                  style={isSideways ? { transform: `rotate(${video.rotateDeg}deg)` } : undefined}
                />
              )}
              <span
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"
                aria-hidden="true"
              />
              <span
                className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 bg-black/75 transition-transform duration-150 group-hover:scale-110"
                style={{ borderColor: p.accent, color: p.accent }}
                aria-hidden="true"
              >
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 px-3 py-2.5">
                <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                  {video.title}
                </span>
                <span
                  className="shrink-0 rounded border bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider"
                  style={{ borderColor: `${p.accent}66`, color: p.accent }}
                >
                  Click to play
                </span>
              </span>
            </button>
          )
        ) : !showFallback ? (
          <video
            controls
            preload="metadata"
            playsInline
            poster={video.poster}
            src={video.src}
            onError={() => setFailed(true)}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="relative h-full w-full">
            {isTimer ? (
              <TimerBusDiagram label="DE10-LITE FPGA // VIDEO SLOT" reserveVideoOverlaySpace />
            ) : isEsp32 ? (
              <Esp32PipelineDiagram
                label="ESP32-C6 uLCD // VIDEO SLOT"
                reserveVideoOverlaySpace
              />
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 pb-12 text-center"
                style={{ backgroundColor: p.bg }}
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full border"
                  style={{ borderColor: `${p.accent}66`, color: p.accent }}
                >
                  <Film className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="font-display text-sm font-semibold" style={{ color: p.text }}>
                  {video.title}
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B0F17]/95 px-3 py-2 font-mono text-[10px]">
              <span
                className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider"
                style={{ color: p.accent }}
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                DEMO VIDEO SLOT READY
              </span>
              <code className="rounded border border-white/15 bg-black/50 px-1.5 py-0.5 text-[10px] text-slate-300">
                {video.expectedFilePath}
              </code>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold text-white">{video.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{video.caption}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {video.durationLabel && (
            <span className="tabular rounded border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {video.durationLabel}
            </span>
          )}
          {youtubeWatchUrl && (
            <a
              href={youtubeWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-slate-200 transition-transform duration-150 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              YouTube
              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
});

export const ProjectHeroVisual = memo(function ProjectHeroVisual({
  project,
  theme,
  aspectClassName = 'aspect-[16/10]',
  priority = false,
  autoPlayMs = 5200,
  autoPlay = true,
  showManualControlsOnHover = false,
  showVideoBadge = true,
  onOpenVideo,
}: ProjectHeroVisualProps) {
  const activeTheme: StationId = theme ?? project.station;
  const p = THEME_PALETTE[activeTheme];
  const images = project.images ?? [];

  const containerRef = useRef<HTMLDivElement>(null);
  const canAnimate = useVisibilityGate(containerRef, '40px');

  const [index, setIndex] = useState(0);
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFailedMap({});
  }, [project.id]);

  const validIndices = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < images.length; i++) {
      if (!failedMap[i]) out.push(i);
    }
    return out;
  }, [images.length, failedMap]);
  const hasMultiple = validIndices.length > 1;
  const autoPlayActive = autoPlay && hasMultiple && canAnimate && !isPaused && autoPlayMs > 0;

  // Staggered auto-cycling timer — disabled when `autoPlay={false}`; strictly pauses on hover, focus, offscreen, hidden tab, or reduced motion
  useEffect(() => {
    if (!autoPlayActive) return;
    const id = window.setInterval(() => {
      setIndex((prev) => {
        const pos = validIndices.indexOf(prev);
        if (pos === -1) return validIndices[0] ?? 0;
        return validIndices[(pos + 1) % validIndices.length];
      });
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayActive, autoPlayMs, validIndices]);

  const currentImage = images[index];
  const hasAnyUsableImage = validIndices.length > 0;
  const hasVideo = showVideoBadge && Boolean(project.videos && project.videos.length > 0);

  const handleStep = (e: MouseEvent<HTMLButtonElement>, delta: number) => {
    e.stopPropagation();
    if (!hasMultiple) return;
    const pos = validIndices.indexOf(index);
    const nextPos =
      pos === -1 ? 0 : (pos + delta + validIndices.length) % validIndices.length;
    setIndex(validIndices[nextPos]);
  };

  const renderFallback = () => {
    switch (project.id) {
      case 'chaptermap':
        return <ChapterMapDiagram />;
      case 'touch-screen-tester':
        return <TouchScreenTesterDiagram />;
      case 'multi-channel-timer-peripheral':
        return <TimerBusDiagram />;
      case 'esp32-conveyor-factory-game':
        return <Esp32PipelineDiagram />;
      default:
        return <DefaultSchematicCard project={project} theme={activeTheme} />;
    }
  };

  const showImage = Boolean(currentImage && hasAnyUsableImage && !failedMap[index]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className={`group/media relative w-full overflow-hidden border-b ${aspectClassName}`}
      style={{ backgroundColor: p.bg, borderColor: p.border }}
    >
      {showImage && currentImage ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${project.id}-img-${index}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: ARCHITECTURAL_EASE }}
            className="h-full w-full"
          >
            <FramedProjectImage
              image={currentImage}
              fallbackIndex={index}
              theme={activeTheme}
              priority={priority && index === 0}
              onError={() => setFailedMap((prev) => ({ ...prev, [index]: true }))}
            />
          </motion.div>
        </AnimatePresence>
      ) : (
        renderFallback()
      )}

      {/* Clickable Demo Video Badge — opens the project dossier straight to the pinned video stage */}
      {hasVideo &&
        (onOpenVideo ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenVideo();
            }}
            aria-label={`Watch demo video for ${project.title}`}
            className={`absolute z-10 inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-white transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              showImage ? 'left-2.5 top-2.5' : 'bottom-2.5 right-2.5'
            }`}
            style={{
              backgroundColor: 'rgba(11, 15, 23, 0.92)',
              borderColor: `${p.accent}AA`,
            }}
          >
            <Play
              className="h-2.5 w-2.5 fill-current"
              style={{ color: p.accent }}
              aria-hidden="true"
            />
            DEMO VIDEO
          </button>
        ) : (
          <span
            className={`pointer-events-none absolute inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-white ${
              showImage ? 'left-2.5 top-2.5' : 'bottom-2.5 right-2.5'
            }`}
            style={{
              backgroundColor: 'rgba(11, 15, 23, 0.92)',
              borderColor: `${p.accent}88`,
            }}
          >
            <Play
              className="h-2.5 w-2.5 fill-current"
              style={{ color: p.accent }}
              aria-hidden="true"
            />
            DEMO VIDEO
          </span>
        ))}

      {/* Subtle Prev/Next hit zones revealed on hover/focus */}
      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={(e) => handleStep(e, -1)}
            aria-label={`Previous image for ${project.title}`}
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B0F17]/88 p-1.5 text-white opacity-0 transition-opacity duration-150 group-hover/media:opacity-100 group-focus-within/media:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => handleStep(e, 1)}
            aria-label={`Next image for ${project.title}`}
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B0F17]/88 p-1.5 text-white opacity-0 transition-opacity duration-150 group-hover/media:opacity-100 group-focus-within/media:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {/* Calm manual dot indicators when autoPlay={false}, or animated progress bar when autoPlay={true} */}
          {!autoPlay ? (
            <div
              className={`absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-1.5 bg-[#0B0F17]/75 px-2.5 py-1.5 transition-opacity duration-150 ${
                showManualControlsOnHover
                  ? 'opacity-0 group-hover/media:opacity-100 group-focus-within/media:opacity-100'
                  : 'opacity-100'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {validIndices.map((imgIdx) => {
                const isCurrent = imgIdx === index;
                return (
                  <button
                    key={imgIdx}
                    type="button"
                    aria-label={`Show slide ${validIndices.indexOf(imgIdx) + 1} of ${validIndices.length}`}
                    aria-pressed={isCurrent}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIndex(imgIdx);
                    }}
                    className={`h-1.5 rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                      isCurrent ? 'w-4 scale-105' : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                    style={isCurrent ? { backgroundColor: p.accent } : undefined}
                  />
                );
              })}
            </div>
          ) : (
            <div
              className="absolute inset-x-0 bottom-0 z-10 flex gap-1 bg-[#0B0F17]/55 px-2 py-1"
              onClick={(e) => e.stopPropagation()}
            >
              {validIndices.map((imgIdx) => {
                const isCurrent = imgIdx === index;
                const isPast = validIndices.indexOf(imgIdx) < validIndices.indexOf(index);
                return (
                  <button
                    key={imgIdx}
                    type="button"
                    aria-label={`Show slide ${validIndices.indexOf(imgIdx) + 1} of ${validIndices.length}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIndex(imgIdx);
                    }}
                    className="relative h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/25 focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    {isPast && (
                      <span
                        className="block h-full w-full"
                        style={{ backgroundColor: p.accent }}
                      />
                    )}
                    {isCurrent && (
                      <span
                        key={`${project.id}-bar-${index}`}
                        className={`block h-full w-full ${
                          autoPlayMs > 0 && canAnimate ? 'carousel-bar-active' : ''
                        } ${isPaused || !canAnimate ? 'carousel-paused' : ''}`}
                        style={{
                          backgroundColor: p.accent,
                          animationDuration: `${autoPlayMs}ms`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
});
