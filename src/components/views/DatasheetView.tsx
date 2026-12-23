import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, type MotionStyle } from 'framer-motion';
import {
  Download,
  ExternalLink,
  Copy,
  Check,
  Mail,
  Linkedin,
  Github,
  FileText,
  ZoomIn,
  ChevronDown,
  ChevronRight,
  Cpu,
  Layers,
  Wrench,
  Code2,
  Award,
  ArrowUpRight,
  AlertCircle,
  Compass,
  BookOpen,
  X,
} from 'lucide-react';
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from '../../lib/motion';
import type {
  StationViewProps,
  Project,
  ProfileData,
  SkillLayer,
  SkillLayerId,
  NavDestination,
  StationId,
  Certification,
} from '../../types/portfolio';

const LAYER_ORDER: SkillLayerId[] = [
  'silicon-rtl',
  'fpga-embedded',
  'pcb-hardware',
  'software-web',
];

const LAYER_META: Record<
  SkillLayerId,
  { code: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'silicon-rtl': { code: 'L1', shortLabel: 'SILICON & RTL', icon: Cpu },
  'fpga-embedded': { code: 'L2', shortLabel: 'FPGA & EMBEDDED', icon: Layers },
  'pcb-hardware': { code: 'L3', shortLabel: 'PCB & HARDWARE', icon: Wrench },
  'software-web': { code: 'L4', shortLabel: 'SOFTWARE & WEB', icon: Code2 },
};

const STATION_LABELS: Record<StationId, { code: string; label: string }> = {
  'mission-control': { code: 'STA-01', label: 'Mission Control' },
  'silicon-fab': { code: 'STA-02', label: 'Silicon Fab' },
  'lab-bench': { code: 'STA-03', label: 'Lab Bench' },
  datasheet: { code: 'STA-04', label: 'Datasheet & Resume' },
  corkboard: { code: 'STA-05', label: 'Scratchpad' },
};

const ANCHOR_LINKS = [
  { id: 'ds-resume', num: '01', label: 'RESUME' },
  { id: 'ds-profile', num: '02', label: 'PROFILE' },
  { id: 'ds-skills', num: '03', label: 'SKILLS' },
  { id: 'ds-certs', num: '04', label: 'CERTS' },
  { id: 'ds-contact', num: '05', label: 'CONTACT' },
];

const STATION_JUMP_TARGETS: { dest: NavDestination; code: string; label: string }[] = [
  { dest: 'room', code: 'HUB', label: 'Lab Room' },
  { dest: 'mission-control', code: 'STA-01', label: 'Mission Control' },
  { dest: 'silicon-fab', code: 'STA-02', label: 'Silicon Fab' },
  { dest: 'lab-bench', code: 'STA-03', label: 'Lab Bench' },
  { dest: 'corkboard', code: 'STA-05', label: 'Scratchpad' },
];

const RESUME_FILENAME = 'InternshipResume_OmPatel.pdf';
const FULL_PORTFOLIO_FILENAME = 'Om_Patel_Engineering_Portfolio.pdf';
const RESUME_PREVIEW_SOURCES = ['./assets/resume_preview.webp', './assets/resume_preview.png'];

const BELOW_FOLD_STYLE: MotionStyle = {
  contentVisibility: 'auto',
  containIntrinsicSize: 'auto 480px',
};

const getEntranceProps = (step: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.28,
    delay: step * 0.045,
    ease: ARCHITECTURAL_EASE,
  },
});

const KINETIC_ARROW_CLS =
  'transition-transform duration-150 ease-out group-hover:translate-x-[3px] group-hover:-translate-y-[3px]';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function projectReferencesSkill(project: Project, rawSkill: string): boolean {
  const skill = rawSkill.trim();
  if (!skill) return false;
  const skillLower = skill.toLowerCase();

  for (const tag of project.tags) {
    const tagLower = tag.toLowerCase().trim();
    if (tagLower === skillLower) return true;
    if (skillLower.length >= 4 && tagLower.includes(skillLower)) return true;
    if (skillLower.length <= 3) {
      const tokens = tagLower.split(/[\s,/()]+/).filter(Boolean);
      if (tokens.includes(skillLower)) return true;
    }
  }

  const corpus = [
    project.title,
    project.subtitle ?? '',
    project.category,
    project.courseOrContext ?? '',
    project.recruiterSummary,
    project.engineerDetails.overview,
    ...(project.engineerDetails.architecture ?? []),
    ...(project.engineerDetails.engineeringDecisions ?? []),
    ...(project.engineerDetails.optimizationTradeoffs ?? []),
    ...(project.engineerDetails.challengesAndSolutions ?? []),
    ...(project.engineerDetails.reflections ?? []),
  ].join(' \n ');

  const escaped = escapeRegExp(skill);
  if (skillLower === 'c') {
    return /(?:^|[^A-Za-z0-9_+#-])C(?:[^A-Za-z0-9_+#-]|$)/.test(corpus);
  }
  const regex = new RegExp(`(?:^|[^A-Za-z0-9_])${escaped}(?:[^A-Za-z0-9_]|$)`, 'i');
  return regex.test(corpus);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/* =====================================================================
   MEMOIZED RESUME LIGHTBOX (GPU opacity/transform only, Esc to close)
===================================================================== */
interface ResumeLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  downloadHref: string;
  openHref: string;
  onClose: () => void;
}

const ResumeLightbox = React.memo(function ResumeLightbox({
  open,
  src,
  alt,
  downloadHref,
  openHref,
  onClose,
}: ResumeLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="resume-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed resume preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col bg-[#111111]/95 p-3 sm:p-6"
        >
          {/* Top toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto mb-3 flex w-full max-w-[1000px] flex-wrap items-center justify-between gap-2 border border-[#404040] bg-[#1A1A1A] px-4 py-2.5 text-[#FFFFFF]"
          >
            <div className="flex items-center gap-2 font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider">
              <span className="h-2 w-2 bg-[#FF4F00]" aria-hidden="true" />
              <span className="font-semibold text-[#FF7A3D]">FIG 1.1</span>
              <span className="hidden sm:inline text-[#D4D4D4]">
                // {RESUME_FILENAME}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={downloadHref}
                download={RESUME_FILENAME}
                className="inline-flex items-center gap-1.5 border border-[#FF4F00] bg-[#FF4F00] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#FFFFFF] hover:border-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download PDF
              </a>
              <a
                href={openHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#666666] bg-[#111111] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:border-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
              >
                New Tab
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close zoomed resume preview"
                className="inline-flex items-center gap-1.5 border border-[#FFFFFF] bg-[#111111] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#FF4F00] hover:border-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Close (Esc)
              </button>
            </div>
          </div>

          {/* Scrollable zoomed sheet */}
          <div className="flex-1 overflow-auto flex justify-center items-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[920px] border border-[#525252] bg-[#FFFFFF]"
            >
              <img
                src={src}
                alt={alt}
                className="block h-auto w-full select-none"
                decoding="async"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

/* =====================================================================
   MEMOIZED SECTION 03 — INTERACTIVE LAYERED HARDWARE SKILLS STACK
===================================================================== */
interface SkillsStackSectionProps {
  orderedLayers: SkillLayer[];
  additionalSkills: string[];
  skillMatchMap: Map<string, Project[]>;
  totalSkillsCount: number;
  activeLayer: 'all' | SkillLayerId;
  selectedSkill: string | null;
  onSelectLayer: (layer: 'all' | SkillLayerId) => void;
  onToggleLayer: (layerId: SkillLayerId) => void;
  onSkillClick: (skill: string) => void;
  onClearSkill: () => void;
  onSelectProject?: (project: Project) => void;
  onNavigate?: (destination: NavDestination) => void;
}

const SkillsStackSection = React.memo(function SkillsStackSection({
  orderedLayers,
  additionalSkills,
  skillMatchMap,
  totalSkillsCount,
  activeLayer,
  selectedSkill,
  onSelectLayer,
  onToggleLayer,
  onSkillClick,
  onClearSkill,
  onSelectProject,
  onNavigate,
}: SkillsStackSectionProps) {
  const visibleLayers =
    activeLayer === 'all'
      ? orderedLayers
      : orderedLayers.filter((l) => l.id === activeLayer);

  const selectedSkillMatches = selectedSkill ? skillMatchMap.get(selectedSkill) ?? [] : [];

  return (
    <motion.section
      id="ds-skills"
      aria-labelledby="heading-skills"
      style={BELOW_FOLD_STYLE}
      {...getEntranceProps(3)}
      className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#111111] p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span
            className="shrink-0 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-sm font-bold text-[#111111] tabular-nums"
            aria-hidden="true"
          >
            03
          </span>
          <div>
            <h2
              id="heading-skills"
              className="font-['Space_Grotesk','Inter',sans-serif] text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#111111]"
            >
              Layered Hardware-to-Software Skills Stack
            </h2>
            <p className="mt-0.5 text-sm text-[#404040] leading-[1.5]">
              Select a stack layer to isolate it, or click any skill to cross-reference matching portfolio builds.
            </p>
          </div>
        </div>

        <div className="font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider text-[#525252] tabular-nums">
          {orderedLayers.length} LAYERS // {totalSkillsCount} UNIQUE SPECS
        </div>
      </div>

      {/* Interactive Layer Selector Tabs */}
      <div
        role="tablist"
        aria-label="Filter skills by hardware-to-software layer"
        className="flex items-stretch overflow-x-auto border-b border-[#111111] bg-[#F4F4F0]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeLayer === 'all'}
          onClick={() => onSelectLayer('all')}
          className={`relative shrink-0 px-4 py-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
            activeLayer === 'all'
              ? 'text-[#111111]'
              : 'text-[#404040] hover:bg-[#E7E7E0] hover:text-[#111111]'
          }`}
        >
          {activeLayer === 'all' && (
            <motion.span
              layoutId="ds-skill-layer-tab"
              transition={TACTILE_SPRING}
              className="absolute inset-0 bg-[#FF4F00]"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">ALL LAYERS</span>
        </button>

        {orderedLayers.map((layer) => {
          const meta = LAYER_META[layer.id];
          const isSelected = activeLayer === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectLayer(layer.id)}
              className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                isSelected
                  ? 'text-[#111111]'
                  : 'text-[#404040] hover:bg-[#E7E7E0] hover:text-[#111111]'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="ds-skill-layer-tab"
                  transition={TACTILE_SPRING}
                  className="absolute inset-0 bg-[#FF4F00]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 opacity-80">{meta?.code ?? 'LX'}</span>
              <span className="relative z-10">{meta?.shortLabel ?? layer.title}</span>
            </button>
          );
        })}
      </div>

      {/* Architectural Flow Indicator */}
      <div className="hidden md:flex items-center justify-between border-b border-[#111111] bg-[#FFFFFF] px-6 py-2 font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-widest text-[#525252]">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 bg-[#111111]" aria-hidden="true" />
          SILICON &amp; RTL
        </span>
        <span aria-hidden="true">→</span>
        <span>FPGA &amp; EMBEDDED</span>
        <span aria-hidden="true">→</span>
        <span>PCB &amp; HARDWARE</span>
        <span aria-hidden="true">→</span>
        <span className="flex items-center gap-2">
          SOFTWARE &amp; WEB
          <span className="h-1.5 w-1.5 bg-[#FF4F00]" aria-hidden="true" />
        </span>
      </div>

      {/* Stacked Layers Matrix (compositor opacity/transform only, no layout thrash) */}
      <div className="divide-y divide-[#111111]">
        {visibleLayers.map((layer) => {
          const meta = LAYER_META[layer.id];
          const Icon = meta?.icon ?? Layers;
          const isFocused = activeLayer === layer.id;

          return (
            <div key={layer.id} className="bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => onToggleLayer(layer.id)}
                aria-pressed={isFocused}
                className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 sm:px-6 py-4 bg-[#F4F4F0] hover:bg-[#ECECE5] border-b border-[#111111] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#111111] ${
                      isFocused
                        ? 'bg-[#FF4F00] text-[#111111]'
                        : 'bg-[#111111] text-[#FFFFFF]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-['JetBrains_Mono',monospace] text-[11px] font-bold text-[#B83700] tabular-nums">
                        {meta?.code ?? 'LX'}
                      </span>
                      <h3 className="font-['Space_Grotesk','Inter',sans-serif] text-base sm:text-lg font-bold uppercase tracking-[-0.01em] text-[#111111]">
                        {layer.title}
                      </h3>
                      <span className="border border-[#111111] bg-[#FFFFFF] px-1.5 py-0.5 font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase text-[#111111]">
                        {layer.levelLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#404040] mt-0.5">{layer.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase text-[#525252] tabular-nums">
                  <span>{layer.skills.length} ITEMS</span>
                  {isFocused ? (
                    <ChevronDown className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  )}
                </div>
              </button>

              <div className="overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 bg-[#FFFFFF] -mr-px -mb-px">
                  {layer.skills.map((skill) => {
                    const matchCount = (skillMatchMap.get(skill) ?? []).length;
                    const isSkillSelected = selectedSkill === skill;
                    return (
                      <button
                        key={`${layer.id}-${skill}`}
                        type="button"
                        onClick={() => onSkillClick(skill)}
                        aria-pressed={isSkillSelected}
                        className={`flex flex-col justify-between gap-2 border-b border-r border-[#111111] p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                          isSkillSelected
                            ? 'bg-[#111111] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#F4F4F0]'
                        }`}
                      >
                        <span className="font-['Space_Grotesk','Inter',sans-serif] text-sm font-semibold leading-tight">
                          {skill}
                        </span>
                        <div className="flex items-center justify-between gap-1 font-['JetBrains_Mono',monospace] text-[10px] tabular-nums">
                          <span
                            className={
                              isSkillSelected
                                ? 'text-[#FF7A3D] font-bold'
                                : matchCount > 0
                                ? 'text-[#B83700] font-semibold'
                                : 'text-[#525252]'
                            }
                          >
                            {matchCount > 0
                              ? `${matchCount} ${matchCount === 1 ? 'PROJ' : 'PROJS'}`
                              : 'CORE'}
                          </span>
                          {matchCount > 0 && (
                            <span
                              className={`h-1.5 w-1.5 ${
                                isSkillSelected ? 'bg-[#FF4F00]' : 'bg-[#111111]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Cross-Reference Drawer (GPU opacity + translateY only) */}
      <AnimatePresence mode="wait">
        {selectedSkill && (
          <motion.div
            key={`xref-${selectedSkill}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="border-t border-[#111111] bg-[#111111] text-[#FFFFFF]"
          >
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#FF7A3D]">
                    CROSS-REFERENCE LOOKUP
                  </div>
                  <h3 className="mt-1 font-['Space_Grotesk','Inter',sans-serif] text-lg font-bold text-[#FFFFFF]">
                    {selectedSkill}{' '}
                    <span className="font-['JetBrains_Mono',monospace] text-sm font-normal text-[#D4D4D4] tabular-nums">
                      — {selectedSkillMatches.length} matching{' '}
                      {selectedSkillMatches.length === 1 ? 'project' : 'projects'}
                    </span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClearSkill}
                  aria-label="Close skill cross-reference panel"
                  className="inline-flex items-center gap-1.5 border border-[#525252] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider text-[#FFFFFF] hover:border-[#FF4F00] hover:bg-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>

              {selectedSkillMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {selectedSkillMatches.map((project) => {
                    const stMeta = STATION_LABELS[project.station];
                    return (
                      <div
                        key={project.id}
                        className="flex flex-col justify-between gap-3 border border-[#404040] bg-[#1C1C1C] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono',monospace] text-[10px] uppercase tracking-wider">
                            <span className="text-[#FF7A3D] font-semibold">
                              {stMeta?.code ?? project.station} // {stMeta?.label ?? ''}
                            </span>
                            {project.isNew && (
                              <span className="bg-[#FF4F00] px-1.5 py-0.5 font-bold text-[#111111]">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 font-['Space_Grotesk','Inter',sans-serif] text-base font-bold text-[#FFFFFF]">
                            {project.title}
                          </div>
                          <p className="mt-1 text-xs text-[#D4D4D4] line-clamp-2 leading-[1.5]">
                            {project.recruiterSummary}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {onSelectProject && (
                            <button
                              type="button"
                              onClick={() => onSelectProject(project)}
                              className="group inline-flex items-center gap-1 border border-[#FF4F00] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase text-[#111111] hover:bg-[#FFFFFF] hover:border-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                            >
                              Dossier
                              <ArrowUpRight className={`h-3 w-3 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
                            </button>
                          )}
                          {onNavigate && (
                            <button
                              type="button"
                              onClick={() => onNavigate(project.station)}
                              className="inline-flex items-center gap-1 border border-[#666666] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] uppercase text-[#FFFFFF] hover:border-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                            >
                              Go to Station
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#D4D4D4] leading-[1.6]">
                  No indexed portfolio card explicitly cites{' '}
                  <strong className="text-[#FFFFFF]">{selectedSkill}</strong> yet — listed under core engineering toolkit / coursework.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Additional Skills Strip */}
      {additionalSkills.length > 0 && (
        <div className="border-t border-[#111111] bg-[#F4F4F0] p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#111111]">
              ADDITIONAL TOOLS &amp; DISCIPLINES
            </span>
            <span className="font-['JetBrains_Mono',monospace] text-[10px] text-[#525252] tabular-nums">
              {additionalSkills.length} ITEMS
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {additionalSkills.map((skill) => {
              const matchCount = (skillMatchMap.get(skill) ?? []).length;
              const isSelected = selectedSkill === skill;
              return (
                <button
                  key={`extra-${skill}`}
                  type="button"
                  onClick={() => onSkillClick(skill)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 border border-[#111111] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                    isSelected
                      ? 'bg-[#FF4F00] text-[#111111] font-bold'
                      : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>{skill}</span>
                  {matchCount > 0 && (
                    <span
                      className={`text-[10px] tabular-nums ${
                        isSelected ? 'text-[#111111]' : 'text-[#B83700]'
                      }`}
                    >
                      [{matchCount}]
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.section>
  );
});

/* =====================================================================
   MEMOIZED SECTION 04 — CERTIFICATIONS & ACHIEVEMENTS TABLE
===================================================================== */
interface CertificationsSectionProps {
  certifications: Certification[];
}

const CertificationsSection = React.memo(function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  return (
    <motion.section
      id="ds-certs"
      aria-labelledby="heading-certs"
      style={BELOW_FOLD_STYLE}
      {...getEntranceProps(4)}
      className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#111111] p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span
            className="shrink-0 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-sm font-bold text-[#111111] tabular-nums"
            aria-hidden="true"
          >
            04
          </span>
          <div>
            <h2
              id="heading-certs"
              className="font-['Space_Grotesk','Inter',sans-serif] text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#111111]"
            >
              Certifications &amp; Achievements
            </h2>
            <p className="mt-0.5 font-['JetBrains_Mono',monospace] text-xs text-[#525252] tabular-nums">
              VERIFIED REGISTRY // {certifications.length} ENTRIES
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 border border-[#111111] bg-[#F4F4F0] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
          <Award className="h-3.5 w-3.5 text-[#B83700]" aria-hidden="true" />
          CERT-01 .. CERT-{String(Math.max(certifications.length, 1)).padStart(2, '0')}
        </div>
      </div>

      {certifications.length > 0 ? (
        <>
          {/* Desktop Spec Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#111111] bg-[#F4F4F0] font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#404040]">
                  <th
                    scope="col"
                    className="py-3 pl-6 pr-3 border-r border-[#111111] w-[104px]"
                  >
                    INDEX
                  </th>
                  <th scope="col" className="py-3 px-4 border-r border-[#111111]">
                    CREDENTIAL / ACHIEVEMENT
                  </th>
                  <th scope="col" className="py-3 px-4 border-r border-[#111111]">
                    ISSUING BODY
                  </th>
                  <th
                    scope="col"
                    className="py-3 px-4 border-r border-[#111111] w-[132px]"
                  >
                    DATE
                  </th>
                  <th scope="col" className="py-3 px-4 border-r border-[#111111]">
                    CREDENTIAL NOTE
                  </th>
                  <th scope="col" className="py-3 px-4 text-center w-[76px]">
                    REF
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111111]">
                {certifications.map((cert, idx) => {
                  const code = `CERT-${String(idx + 1).padStart(2, '0')}`;
                  return (
                    <tr
                      key={cert.id || code}
                      className="group bg-[#FFFFFF] hover:bg-[#F9F9F6]"
                    >
                      <td className="py-4 pl-6 pr-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold text-[#B83700] tabular-nums whitespace-nowrap align-top">
                        <span className="inline-block transition-transform duration-150 ease-out group-hover:translate-x-[3px]">
                          {code}
                        </span>
                      </td>
                      <td className="py-4 px-4 border-r border-[#111111] align-top">
                        <div className="font-['Space_Grotesk','Inter',sans-serif] text-[15px] font-bold text-[#111111] leading-snug transition-transform duration-150 ease-out group-hover:translate-x-[3px]">
                          {cert.title}
                        </div>
                      </td>
                      <td className="py-4 px-4 border-r border-[#111111] text-sm text-[#222222] align-top">
                        <span className="inline-block transition-transform duration-150 ease-out group-hover:translate-x-[3px]">
                          {cert.issuer}
                        </span>
                      </td>
                      <td className="py-4 px-4 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs text-[#222222] tabular-nums whitespace-nowrap align-top">
                        {cert.date || '—'}
                      </td>
                      <td className="py-4 px-4 border-r border-[#111111] text-xs text-[#404040] leading-[1.55] align-top">
                        {cert.credentialNote || '—'}
                      </td>
                      <td className="py-4 px-4 text-center align-top">
                        {cert.url ? (
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open credential link for ${cert.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center border border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                          >
                            <ExternalLink className={`h-3.5 w-3.5 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="font-['JetBrains_Mono',monospace] text-xs text-[#525252]">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Spec Cards */}
          <div className="md:hidden divide-y divide-[#111111]">
            {certifications.map((cert, idx) => {
              const code = `CERT-${String(idx + 1).padStart(2, '0')}`;
              return (
                <div
                  key={cert.id || code}
                  className="p-4 bg-[#FFFFFF] space-y-2 transition-transform duration-150 ease-out hover:translate-x-[3px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-['JetBrains_Mono',monospace] text-[11px] font-bold text-[#B83700] tabular-nums">
                      {code}
                    </span>
                    <span className="font-['JetBrains_Mono',monospace] text-[11px] text-[#404040] tabular-nums">
                      {cert.date || '—'}
                    </span>
                  </div>
                  <h3 className="font-['Space_Grotesk','Inter',sans-serif] text-base font-bold text-[#111111] leading-snug">
                    {cert.title}
                  </h3>
                  <p className="text-xs font-medium text-[#222222]">{cert.issuer}</p>
                  {cert.credentialNote && (
                    <p className="text-xs text-[#404040] leading-[1.55]">
                      {cert.credentialNote}
                    </p>
                  )}
                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 border border-[#111111] bg-[#F4F4F0] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                    >
                      Verify
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="p-8 text-center text-sm text-[#404040]">
          No certifications listed in current datasheet revision.
        </div>
      )}
    </motion.section>
  );
});

/* =====================================================================
   MEMOIZED SECTION 05 — CONTACT & DIRECT DISPATCH
===================================================================== */
interface ContactDispatchSectionProps {
  profile: ProfileData;
  availabilityLabel: string;
  primaryResumeHref: string;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onNavigate?: (destination: NavDestination) => void;
}

const ContactDispatchSection = React.memo(function ContactDispatchSection({
  profile,
  availabilityLabel,
  primaryResumeHref,
  copiedEmail,
  onCopyEmail,
  onNavigate,
}: ContactDispatchSectionProps) {
  return (
    <motion.section
      id="ds-contact"
      aria-labelledby="heading-contact"
      style={BELOW_FOLD_STYLE}
      {...getEntranceProps(5)}
      className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
    >
      <div className="flex items-start gap-4 border-b border-[#111111] p-5 sm:p-6">
        <span
          className="shrink-0 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-sm font-bold text-[#111111] tabular-nums"
          aria-hidden="true"
        >
          05
        </span>
        <div>
          <h2
            id="heading-contact"
            className="font-['Space_Grotesk','Inter',sans-serif] text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#111111]"
          >
            Contact &amp; Direct Dispatch
          </h2>
          <p className="mt-0.5 font-['JetBrains_Mono',monospace] text-xs text-[#525252]">
            STATUS: {availabilityLabel} // DIRECT RECRUITER CHANNELS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Primary Email Dispatch Cell */}
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#111111] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#B83700]">
              PRIMARY DISPATCH // EMAIL
            </div>
            <p className="mt-2 text-sm text-[#404040] leading-[1.6] max-w-[54ch]">
              Open to <strong className="text-[#111111]">{profile.availability}</strong> electrical engineering, embedded systems, FPGA/RTL, and hardware-software internships. Reach out directly for interviews or technical deep dives.
            </p>
            <div className="mt-4 border border-[#111111] bg-[#F4F4F0] px-4 py-3 font-['JetBrains_Mono',monospace] text-sm sm:text-base font-bold text-[#111111] break-all select-all">
              {profile.email}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-5 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Send Email
            </a>
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copiedEmail ? (
                  <motion.span
                    key="copy-check"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.14, ease: ARCHITECTURAL_EASE }}
                    className="inline-flex items-center gap-2"
                  >
                    <Check className="h-4 w-4 text-[#B83700]" aria-hidden="true" />
                    Copied
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy-idle"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.14, ease: ARCHITECTURAL_EASE }}
                    className="inline-flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Email
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* External Links Column (Balanced without legacy portfolio link) */}
        <div className="lg:col-span-5 divide-y divide-[#111111] flex flex-col">
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex-1 flex items-center justify-between gap-4 p-5 hover:bg-[#F4F4F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center border border-[#111111] bg-[#111111] text-[#FFFFFF]">
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold uppercase text-[#111111]">
                  LinkedIn
                </div>
                <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#525252]">
                  Connect &amp; Message
                </div>
              </div>
            </div>
            <ExternalLink className={`h-4 w-4 text-[#111111] ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
          </a>

          {profile.githubUrl && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex-1 flex items-center justify-between gap-4 p-5 hover:bg-[#F4F4F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center border border-[#111111] bg-[#111111] text-[#FFFFFF]">
                  <Github className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold uppercase text-[#111111]">
                    GitHub
                  </div>
                  <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#525252]">
                    Source Repositories
                  </div>
                </div>
              </div>
              <ExternalLink className={`h-4 w-4 text-[#111111] ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
            </a>
          )}

          <a
            href={primaryResumeHref}
            download={RESUME_FILENAME}
            className="group flex-1 flex items-center justify-between gap-4 p-5 bg-[#F4F4F0] hover:bg-[#FF4F00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                <Download className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold uppercase text-[#111111]">
                  Resume PDF
                </div>
                <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#222222]">
                  {RESUME_FILENAME}
                </div>
              </div>
            </div>
            <ArrowUpRight className={`h-4 w-4 text-[#111111] ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Quick Jump Back to Stations */}
      {onNavigate && (
        <div className="border-t border-[#111111] bg-[#F4F4F0] p-4 sm:p-5">
          <div className="mb-3 font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#525252]">
            JUMP TO LAB STATION
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {STATION_JUMP_TARGETS.map((target) => (
              <button
                key={target.dest}
                type="button"
                onClick={() => onNavigate(target.dest)}
                className="group flex items-center justify-between gap-2 border border-[#111111] bg-[#FFFFFF] px-3 py-2.5 text-left hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                <div className="min-w-0">
                  <div className="font-['JetBrains_Mono',monospace] text-[10px] font-bold text-[#B83700] group-hover:text-[#FF7A3D]">
                    {target.code}
                  </div>
                  <div className="truncate font-['Space_Grotesk','Inter',sans-serif] text-xs font-bold">
                    {target.label}
                  </div>
                </div>
                <ArrowUpRight className={`h-3.5 w-3.5 shrink-0 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
});

/* =====================================================================
   MAIN DATASHEET VIEW
===================================================================== */
export function DatasheetView({
  projects,
  profile,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  // Fast WebP resume preview state (no eager PDF plugin embed)
  const [previewSrcIdx, setPreviewSrcIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const zoomTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Full compiled portfolio PDF availability probe
  const fullPortfolioUrl =
    profile.fullPortfolioUrl || './Om_Patel_Engineering_Portfolio.pdf';
  const [fullPortfolioReady, setFullPortfolioReady] = useState<boolean>(false);

  // Profile image fallback
  const [photoError, setPhotoError] = useState(false);

  // Skills stack interaction
  const [activeLayer, setActiveLayer] = useState<'all' | SkillLayerId>('all');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  // Copy email toast feedback
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const previewFailed = previewSrcIdx >= RESUME_PREVIEW_SOURCES.length;
  const activePreviewSrc = previewFailed ? '' : RESUME_PREVIEW_SOURCES[previewSrcIdx];

  // Probe full compiled portfolio PDF once via HEAD
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch(fullPortfolioUrl, { method: 'HEAD', signal: controller.signal })
      .then((res) => {
        if (!active) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        // Reject SPA HTML fallbacks returned with 200 OK
        setFullPortfolioReady(res.ok && !ct.includes('text/html'));
      })
      .catch(() => {
        if (!active) return;
        setFullPortfolioReady(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fullPortfolioUrl]);

  const highlightedProject = useMemo(
    () =>
      highlightedProjectId
        ? projects.find((p) => p.id === highlightedProjectId) ?? null
        : null,
    [projects, highlightedProjectId]
  );

  useEffect(() => {
    setPhotoError(false);
  }, [profile.profilePhotoUrl]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const orderedLayers = useMemo(() => {
    const map = new Map(profile.skillLayers.map((layer) => [layer.id, layer]));
    const ordered = LAYER_ORDER.map((id) => map.get(id)).filter(
      (layer): layer is NonNullable<typeof layer> => Boolean(layer)
    );
    for (const layer of profile.skillLayers) {
      if (!LAYER_ORDER.includes(layer.id)) {
        ordered.push(layer);
      }
    }
    return ordered;
  }, [profile.skillLayers]);

  const skillMatchMap = useMemo(() => {
    const map = new Map<string, Project[]>();
    const allSkills = [
      ...profile.skillLayers.flatMap((l) => l.skills),
      ...profile.additionalSkills,
    ];
    for (const skill of allSkills) {
      if (!map.has(skill)) {
        map.set(
          skill,
          projects.filter((project) => projectReferencesSkill(project, skill))
        );
      }
    }
    return map;
  }, [profile.skillLayers, profile.additionalSkills, projects]);

  const totalSkillsCount = useMemo(() => {
    const set = new Set<string>([
      ...profile.skillLayers.flatMap((l) => l.skills),
      ...profile.additionalSkills,
    ]);
    return set.size;
  }, [profile.skillLayers, profile.additionalSkills]);

  const flagshipCount = useMemo(
    () => projects.filter((p) => p.isFlagship).length,
    [projects]
  );

  const primaryResumeHref = profile.resumeLocalPath || profile.resumeUrl;
  const openResumeHref = profile.resumeLocalPath || profile.resumeUrl;

  const handleCopyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const el = document.createElement('textarea');
        el.value = profile.email;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedEmail(true);
      showToast(`COPIED TO CLIPBOARD: ${profile.email}`);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      showToast(`COPY FAILED — SELECT: ${profile.email}`);
    }
  }, [profile.email, showToast]);

  const handleToggleLayer = useCallback((layerId: SkillLayerId) => {
    setActiveLayer((curr) => (curr === layerId ? 'all' : layerId));
  }, []);

  const handleSkillClick = useCallback((skill: string) => {
    setSelectedSkill((prev) => (prev === skill ? null : skill));
  }, []);

  const handleClearSkill = useCallback(() => {
    setSelectedSkill(null);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxOpen(false);
    // Restore keyboard focus cleanly to the preview trigger button
    window.requestAnimationFrame(() => {
      zoomTriggerRef.current?.focus();
    });
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const initials = getInitials(profile.name);
  const threadsDisplay =
    profile.threads.length > 0 ? profile.threads.join(' & ') : 'Robotics & Circuit Tech';
  const availabilityLabel = profile.availability.toUpperCase().startsWith('AVAILABLE')
    ? profile.availability.toUpperCase()
    : `AVAILABLE: ${profile.availability.toUpperCase()}`;

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111111] font-['Inter',system-ui,sans-serif] selection:bg-[#FF4F00] selection:text-[#111111]">
      {/* Accessible Live Toast Notification (GPU opacity/transform only) */}
      <div
        aria-live="polite"
        role="status"
        className="fixed bottom-5 right-5 z-50 pointer-events-none"
      >
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="pointer-events-auto flex items-center gap-2.5 border border-[#111111] bg-[#111111] px-4 py-3 text-[#FFFFFF] font-['JetBrains_Mono',monospace] text-xs tracking-wide uppercase"
            >
              <span className="inline-block h-2 w-2 bg-[#FF4F00]" aria-hidden="true" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Click-to-zoom WebP resume lightbox */}
      {!previewFailed && (
        <ResumeLightbox
          open={lightboxOpen}
          src={activePreviewSrc}
          alt={`${profile.name} 1-page resume full resolution preview`}
          downloadHref={primaryResumeHref}
          openHref={openResumeHref}
          onClose={handleCloseLightbox}
        />
      )}

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10 space-y-10">
        {/* Highlighted project cross-reference notice */}
        {highlightedProject && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-[#111111] bg-[#FFFFFF] p-4">
            <div className="flex items-start gap-3">
              <span className="bg-[#FF4F00] px-2 py-0.5 text-[#111111] font-['JetBrains_Mono',monospace] text-[11px] font-bold tracking-wider">
                REF
              </span>
              <p className="text-sm text-[#111111]">
                Cross-referenced build:{' '}
                <strong className="font-semibold">{highlightedProject.title}</strong>
              </p>
            </div>
            {onSelectProject && (
              <button
                type="button"
                onClick={() => onSelectProject(highlightedProject)}
                className="group inline-flex items-center justify-center gap-1.5 border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-['JetBrains_Mono',monospace] font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                Open Dossier
                <ArrowUpRight className={`h-3.5 w-3.5 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* =================================================================
            COMPONENT DATASHEET TITLE BLOCK HEADER
        ================================================================= */}
        <motion.header
          aria-label="Component Datasheet Title Block"
          {...getEntranceProps(0)}
          className="border border-[#111111] bg-[#FFFFFF]"
        >
          {/* Document Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] bg-[#111111] px-4 py-2 text-[#FFFFFF] font-['JetBrains_Mono',monospace] text-[11px] tracking-wider uppercase">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FF7A3D]">
                <span className="h-2 w-2 bg-[#FF4F00]" aria-hidden="true" />
                STA-04 // DATASHEET &amp; RESUME
              </span>
              <span className="hidden sm:inline text-[#A3A3A3]">|</span>
              <span className="tabular-nums">DOC: DS-OP-2026-04</span>
              <span className="hidden md:inline text-[#A3A3A3]">|</span>
              <span className="hidden md:inline tabular-nums">REV 2.6</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-[#E5E5E5]">PART: GT-EE-2027-OP</span>
              <span className="border border-[#FF7A3D] bg-[#FF4F00] px-2 py-0.5 font-bold text-[#111111]">
                ACTIVE
              </span>
            </div>
          </div>

          {/* Main Identity Block */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#111111]">
            <div className="lg:col-span-8 p-6 sm:p-8 lg:border-r lg:border-[#111111] flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-3">
                  <span className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-bold tracking-wider text-[#111111] uppercase">
                    <span
                      className="h-2 w-2 rounded-full bg-[#111111]"
                      aria-hidden="true"
                    />
                    {availabilityLabel}
                  </span>
                  <span className="border border-[#111111] bg-[#F4F4F0] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold tracking-wider text-[#111111] uppercase">
                    PART NO: GT-EE-2027-OP
                  </span>
                </div>

                <h1 className="font-['Space_Grotesk','Inter',sans-serif] text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.03em] leading-[0.98] text-[#111111]">
                  {profile.name.toUpperCase()}
                </h1>

                <p className="mt-3 text-base sm:text-lg font-medium text-[#111111] leading-[1.45]">
                  {profile.degree} —{' '}
                  <span className="text-[#B83700] font-semibold">{threadsDisplay}</span>
                </p>

                <p className="mt-2 max-w-[66ch] text-sm sm:text-[15px] text-[#404040] leading-[1.6]">
                  {profile.headline || profile.tagline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={primaryResumeHref}
                  download={RESUME_FILENAME}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-4 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume PDF
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('ds-contact')}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Direct Dispatch
                </button>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#F4F4F0] px-3.5 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-medium uppercase tracking-wider text-[#111111] hover:bg-[#E5E5DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Lab Room
                  </button>
                )}
              </div>
            </div>

            {/* Technical Parameter Matrix */}
            <div className="lg:col-span-4 border-t border-[#111111] lg:border-t-0 grid grid-cols-2 gap-px bg-[#111111]">
              <div className="p-4 bg-[#FFFFFF]">
                <div className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  INSTITUTION
                </div>
                <div className="mt-1.5 font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold leading-snug text-[#111111]">
                  {profile.university}
                </div>
                {profile.location && (
                  <div className="mt-0.5 font-['JetBrains_Mono',monospace] text-[11px] text-[#525252]">
                    {profile.location}
                  </div>
                )}
              </div>

              <div className="p-4 bg-[#FFFFFF]">
                <div className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  THREADS
                </div>
                <div className="mt-1.5 font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold leading-snug text-[#111111]">
                  {threadsDisplay}
                </div>
                <div className="mt-0.5 font-['JetBrains_Mono',monospace] text-[11px] text-[#B83700] font-semibold">
                  B.S. EE TRACK
                </div>
              </div>

              <div className="p-4 bg-[#FFFFFF]">
                <div className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  PORTFOLIO BUILDS
                </div>
                <div className="mt-1 font-['JetBrains_Mono',monospace] text-2xl font-bold tabular-nums text-[#111111]">
                  {String(projects.length).padStart(2, '0')}
                </div>
                <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#525252] tabular-nums">
                  {flagshipCount} FLAGSHIP
                </div>
              </div>

              <div className="p-4 bg-[#FFFFFF]">
                <div className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  CREDENTIALS
                </div>
                <div className="mt-1 font-['JetBrains_Mono',monospace] text-2xl font-bold tabular-nums text-[#111111]">
                  {String(profile.certifications.length).padStart(2, '0')}
                </div>
                <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#525252] tabular-nums">
                  {totalSkillsCount} TECH SPECS
                </div>
              </div>

              <div className="col-span-2 p-4 bg-[#FFFFFF]">
                <div className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  REVISION / CLASSIFICATION
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 font-['JetBrains_Mono',monospace] text-xs text-[#111111] tabular-nums">
                  <span>REV 2.6 — FALL 2026</span>
                  <span className="font-semibold text-[#B83700]">RECRUITER READY</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Jump Section Anchor Bar */}
          <nav
            aria-label="Datasheet sections"
            className="flex items-center gap-0 overflow-x-auto bg-[#F4F4F0]"
          >
            <span className="hidden sm:inline-flex shrink-0 items-center px-4 py-3 font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#525252] border-r border-[#111111]">
              INDEX
            </span>
            {ANCHOR_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="group shrink-0 inline-flex items-center gap-2 border-r border-[#111111] px-4 py-3 font-['JetBrains_Mono',monospace] text-xs font-semibold tracking-wider text-[#111111] hover:bg-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] tabular-nums"
              >
                <span className="text-[#B83700] font-bold group-hover:text-[#111111]">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </motion.header>

        {/* =================================================================
            01 // RESUME PREVIEW (FAST WEBP) & DOCUMENT DISPATCH
        ================================================================= */}
        <motion.section
          id="ds-resume"
          aria-labelledby="heading-resume"
          {...getEntranceProps(1)}
          className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#111111] p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span
                className="shrink-0 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-sm font-bold text-[#111111] tabular-nums"
                aria-hidden="true"
              >
                01
              </span>
              <div>
                <h2
                  id="heading-resume"
                  className="font-['Space_Grotesk','Inter',sans-serif] text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#111111]"
                >
                  Resume Preview &amp; One-Click Download
                </h2>
                <p className="mt-0.5 font-['JetBrains_Mono',monospace] text-xs text-[#525252]">
                  FILE: {RESUME_FILENAME} // ZERO-LAG WEBP SHEET PREVIEW
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 border border-[#111111] bg-[#F4F4F0] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              <FileText className="h-3.5 w-3.5 text-[#B83700]" aria-hidden="true" />
              1-PAGE SPEC SHEET
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Crisp WebP Resume Preview with Click-to-Zoom */}
            <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#111111] bg-[#E9E9E3] p-5 sm:p-6 flex flex-col items-center">
              <div className="mb-3 flex w-full max-w-[520px] items-center justify-between gap-2 font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#404040]">
                <span>FIG 1.1 // 1-PAGE RESUME RENDER</span>
                {!previewFailed && (
                  <span className="inline-flex items-center gap-1 text-[#111111]">
                    <ZoomIn className="h-3 w-3" aria-hidden="true" />
                    CLICK TO ZOOM
                  </span>
                )}
              </div>

              {!previewFailed ? (
                <button
                  ref={zoomTriggerRef}
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full-resolution zoomed view of resume"
                  className="group relative w-full max-w-[520px] aspect-[8.5/11] overflow-hidden border border-[#111111] bg-[#FFFFFF] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <img
                    src={activePreviewSrc}
                    alt={`${profile.name} 1-page engineering resume preview`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setPreviewSrcIdx((idx) => idx + 1)}
                    className="h-full w-full object-cover object-top transition-transform duration-200 ease-out group-hover:scale-[1.015]"
                  />
                  <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[#111111] bg-[#111111] px-2.5 py-1.5 font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-wider text-[#FFFFFF] opacity-90 group-hover:bg-[#FF4F00] group-hover:text-[#111111]">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect Full Sheet
                  </span>
                </button>
              ) : (
                <div className="flex w-full max-w-[520px] aspect-[8.5/11] flex-col items-center justify-center border border-[#111111] bg-[#FFFFFF] p-8 text-center">
                  <div className="mb-4 inline-flex border border-[#111111] bg-[#FF4F00] p-3 text-[#111111]">
                    <AlertCircle className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-['Space_Grotesk','Inter',sans-serif] text-lg font-bold uppercase text-[#111111]">
                    Resume Image Preview Unavailable
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-[#404040] leading-[1.6]">
                    Download or open{' '}
                    <span className="font-['JetBrains_Mono',monospace] font-semibold text-[#111111]">
                      {RESUME_FILENAME}
                    </span>{' '}
                    directly using the dispatch controls.
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: 3 Swiss Industrial Document Action Buttons + Specs */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-[#FFFFFF]">
              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <div className="font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#B83700]">
                    1.1 // DIRECT DOCUMENT DISPATCH
                  </div>
                  <p className="mt-2 text-sm text-[#404040] leading-[1.6]">
                    Instant high-DPI WebP preview replaces slow browser PDF plugins. Use the dispatch buttons below for clean offline PDF downloads.
                  </p>
                </div>

                {/* 3 Required Swiss Industrial Action Buttons */}
                <div className="flex flex-col gap-3">
                  <a
                    href={primaryResumeHref}
                    download={RESUME_FILENAME}
                    className="group flex items-center justify-between gap-3 border border-[#111111] bg-[#FF4F00] px-4 py-3.5 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Download 1-Page Resume (PDF)
                    </span>
                    <ArrowUpRight className={`h-4 w-4 shrink-0 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
                  </a>

                  <a
                    href={openResumeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 border border-[#111111] bg-[#FFFFFF] px-4 py-3.5 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Open Resume in New Tab
                    </span>
                    <ArrowUpRight className={`h-4 w-4 shrink-0 ${KINETIC_ARROW_CLS}`} aria-hidden="true" />
                  </a>

                  {fullPortfolioReady ? (
                    <a
                      href={fullPortfolioUrl}
                      download={FULL_PORTFOLIO_FILENAME}
                      className="group flex items-center justify-between gap-3 border border-[#111111] bg-[#111111] px-4 py-3.5 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#FF4F00] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Download Full Compiled Portfolio (PDF)
                      </span>
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="flex items-center justify-between gap-3 border border-dashed border-[#525252] bg-[#F4F4F0] px-4 py-3.5 text-left font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#525252] cursor-not-allowed"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Full Portfolio PDF (Compile via portfolio-to-pdf)
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Technical Document Metadata */}
              <dl className="border-t border-[#111111] divide-y divide-[#111111] bg-[#F4F4F0] text-xs">
                <div className="flex items-center justify-between gap-3 px-6 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                    PRIMARY FILE
                  </dt>
                  <dd className="font-['JetBrains_Mono',monospace] text-[11px] font-semibold text-[#111111] truncate">
                    {RESUME_FILENAME}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 px-6 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                    COMPILED BOOK
                  </dt>
                  <dd
                    className={`font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase ${
                      fullPortfolioReady ? 'text-[#B83700]' : 'text-[#525252]'
                    }`}
                  >
                    {fullPortfolioReady ? 'READY TO DOWNLOAD' : 'PENDING DROP-IN'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 px-6 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                    PREVIEW ENGINE
                  </dt>
                  <dd className="font-['JetBrains_Mono',monospace] text-[11px] font-semibold text-[#111111]">
                    STATIC WEBP // NO PLUGIN
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </motion.section>

        {/* =================================================================
            02 // ABOUT ME & CAREER GOALS
        ================================================================= */}
        <motion.section
          id="ds-profile"
          aria-labelledby="heading-profile"
          style={BELOW_FOLD_STYLE}
          {...getEntranceProps(2)}
          className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
        >
          <div className="flex items-start gap-4 border-b border-[#111111] p-5 sm:p-6">
            <span
              className="shrink-0 border border-[#111111] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-sm font-bold text-[#111111] tabular-nums"
              aria-hidden="true"
            >
              02
            </span>
            <div>
              <h2
                id="heading-profile"
                className="font-['Space_Grotesk','Inter',sans-serif] text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#111111]"
              >
                About Me &amp; Career Goals
              </h2>
              <p className="mt-0.5 font-['JetBrains_Mono',monospace] text-xs text-[#525252]">
                SECTION: ENGINEER BIOGRAPHY, OPERATIONAL OBJECTIVES &amp; ETHOS
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Column: Portrait + Quick Dossier Spec Card */}
            <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#111111] bg-[#F4F4F0] flex flex-col">
              <div className="p-5 sm:p-6">
                <div className="mb-2 flex items-center justify-between font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252]">
                  <span>FIG 2.1 // PORTRAIT</span>
                  <span>1:1</span>
                </div>
                <div className="relative aspect-square w-full overflow-hidden border border-[#111111] bg-[#FFFFFF]">
                  {!photoError && profile.profilePhotoUrl ? (
                    <img
                      src={profile.profilePhotoUrl}
                      alt={`${profile.name} portrait`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_38%]"
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col items-center justify-center bg-[#111111] text-[#FFFFFF] p-6"
                      aria-label={`${profile.name} initials badge`}
                    >
                      <span className="border-2 border-[#FF4F00] px-5 py-3 font-['Space_Grotesk','Inter',sans-serif] text-4xl font-bold tracking-tight text-[#FFFFFF]">
                        {initials}
                      </span>
                      <span className="mt-3 font-['JetBrains_Mono',monospace] text-[10px] uppercase tracking-widest text-[#FF7A3D]">
                        GT-EE-2027-OP
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Spec Summary Rows */}
              <dl className="mt-auto border-t border-[#111111] divide-y divide-[#111111] bg-[#FFFFFF] text-xs">
                <div className="flex items-start justify-between gap-3 px-5 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252] shrink-0">
                    CANDIDATE
                  </dt>
                  <dd className="text-right font-semibold text-[#111111]">{profile.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-3 px-5 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252] shrink-0">
                    DEGREE
                  </dt>
                  <dd className="text-right font-medium text-[#111111]">{profile.degree}</dd>
                </div>
                <div className="flex items-start justify-between gap-3 px-5 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252] shrink-0">
                    THREADS
                  </dt>
                  <dd className="text-right font-medium text-[#111111]">{threadsDisplay}</dd>
                </div>
                <div className="flex items-start justify-between gap-3 px-5 py-3">
                  <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252] shrink-0">
                    STATUS
                  </dt>
                  <dd className="text-right font-['JetBrains_Mono',monospace] font-bold text-[#B83700] uppercase">
                    {profile.availability}
                  </dd>
                </div>
                {profile.location && (
                  <div className="flex items-start justify-between gap-3 px-5 py-3">
                    <dt className="font-['JetBrains_Mono',monospace] text-[10px] font-semibold uppercase tracking-wider text-[#525252] shrink-0">
                      LOCATION
                    </dt>
                    <dd className="text-right font-medium text-[#111111]">
                      {profile.location}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Right Column: Narrative, Career Goals, Pull Quotes */}
            <div className="md:col-span-8 flex flex-col divide-y divide-[#111111]">
              <div className="p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-2 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#B83700]">
                  <span>2.1 //</span>
                  <span className="text-[#111111]">Engineering Profile</span>
                </div>
                <div className="space-y-4 max-w-[68ch]">
                  {profile.aboutMe.length > 0 ? (
                    profile.aboutMe.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-[15px] text-[#222222] leading-[1.65]"
                      >
                        {paragraph}
                      </p>
                    ))
                  ) : (
                    <p className="text-[15px] text-[#404040] leading-[1.65]">
                      {profile.tagline}
                    </p>
                  )}
                </div>
              </div>

              {profile.careerGoals.length > 0 && (
                <div className="p-6 sm:p-8 bg-[#FFFFFF]">
                  <div className="mb-4 flex items-center gap-2 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#B83700]">
                    <span>2.2 //</span>
                    <span className="text-[#111111]">Career Objectives</span>
                  </div>
                  <ol className="space-y-3 border-t border-[#111111]">
                    {profile.careerGoals.map((goal, idx) => (
                      <li
                        key={idx}
                        className="grid grid-cols-[auto_1fr] gap-4 border-b border-[#E0E0DA] py-3"
                      >
                        <span className="font-['JetBrains_Mono',monospace] text-xs font-bold tabular-nums text-[#B83700] pt-0.5">
                          G-{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[15px] text-[#222222] leading-[1.6]">
                          {goal}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {profile.quotes.length > 0 && (
                <div className="p-6 sm:p-8 bg-[#F4F4F0]">
                  <div className="mb-4 flex items-center gap-2 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#B83700]">
                    <span>2.3 //</span>
                    <span className="text-[#111111]">Guiding Principles</span>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {profile.quotes.map((quote, idx) => (
                      <blockquote
                        key={idx}
                        className="border border-[#111111] border-l-[4px] border-l-[#FF4F00] bg-[#FFFFFF] px-5 py-4"
                      >
                        <p className="font-['Space_Grotesk','Inter',sans-serif] text-base sm:text-lg font-medium leading-[1.5] text-[#111111]">
                          &ldquo;{quote.text}&rdquo;
                        </p>
                        {quote.author && (
                          <footer className="mt-2 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#525252]">
                            — {quote.author}
                          </footer>
                        )}
                      </blockquote>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* =================================================================
            03 // INTERACTIVE LAYERED HARDWARE SKILLS STACK (MEMOIZED)
        ================================================================= */}
        <SkillsStackSection
          orderedLayers={orderedLayers}
          additionalSkills={profile.additionalSkills}
          skillMatchMap={skillMatchMap}
          totalSkillsCount={totalSkillsCount}
          activeLayer={activeLayer}
          selectedSkill={selectedSkill}
          onSelectLayer={setActiveLayer}
          onToggleLayer={handleToggleLayer}
          onSkillClick={handleSkillClick}
          onClearSkill={handleClearSkill}
          onSelectProject={onSelectProject}
          onNavigate={onNavigate}
        />

        {/* =================================================================
            04 // CERTIFICATIONS & ACHIEVEMENTS (MEMOIZED)
        ================================================================= */}
        <CertificationsSection certifications={profile.certifications} />

        {/* =================================================================
            05 // CONTACT & DIRECT DISPATCH (MEMOIZED)
        ================================================================= */}
        <ContactDispatchSection
          profile={profile}
          availabilityLabel={availabilityLabel}
          primaryResumeHref={primaryResumeHref}
          copiedEmail={copiedEmail}
          onCopyEmail={handleCopyEmail}
          onNavigate={onNavigate}
        />

        {/* Datasheet Sign-off Footer */}
        <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border border-[#111111] bg-[#111111] px-5 py-3 text-[#E5E5E5] font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider">
          <span>END OF DATASHEET // DS-OP-2026-04</span>
          <span className="tabular-nums text-[#FF7A3D]">
            {profile.name.toUpperCase()} — {threadsDisplay.toUpperCase()}
          </span>
        </footer>
      </div>
    </div>
  );
}
