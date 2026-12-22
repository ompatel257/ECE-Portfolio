import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  ExternalLink,
  Copy,
  Check,
  Mail,
  Linkedin,
  Github,
  FileText,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Layers,
  Wrench,
  Code2,
  Award,
  ArrowUpRight,
  AlertCircle,
  Eye,
  EyeOff,
  Compass,
  FolderOpen,
  X,
} from 'lucide-react';
import type {
  StationViewProps,
  Project,
  SkillLayerId,
  NavDestination,
  StationId,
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

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function projectReferencesSkill(project: Project, rawSkill: string): boolean {
  const skill = rawSkill.trim();
  if (!skill) return false;
  const skillLower = skill.toLowerCase();

  // Direct tag match (exact or clear delimiter match)
  for (const tag of project.tags) {
    const tagLower = tag.toLowerCase().trim();
    if (tagLower === skillLower) return true;
    if (skillLower.length >= 4 && tagLower.includes(skillLower)) return true;
    if (skillLower.length <= 3) {
      const tokens = tagLower.split(/[\s,/()]+/).filter(Boolean);
      if (tokens.includes(skillLower)) return true;
    }
  }

  // Search structured engineering text with safe word boundaries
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
  // Special handling for single-letter skills like "C" so we don't match C++ / C# / Circuit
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

export function DatasheetView({
  projects,
  profile,
  onSelectProject,
  onNavigate,
  highlightedProjectId,
}: StationViewProps) {
  // Resume preview states
  const [previewHeight, setPreviewHeight] = useState<'compact' | 'expanded'>('compact');
  const [previewVisible, setPreviewVisible] = useState(true);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [useRemotePdf, setUseRemotePdf] = useState(false);

  // Profile image fallback
  const [photoError, setPhotoError] = useState(false);

  // Skills stack interaction
  const [activeLayer, setActiveLayer] = useState<'all' | SkillLayerId>('all');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  // Copy email toast feedback
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Highlighted project banner (if navigated here from search for a specific project)
  const highlightedProject = useMemo(
    () =>
      highlightedProjectId
        ? projects.find((p) => p.id === highlightedProjectId) ?? null
        : null,
    [projects, highlightedProjectId]
  );

  // Reset photo error if URL changes
  useEffect(() => {
    setPhotoError(false);
  }, [profile.profilePhotoUrl]);

  // Clear toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Canonical ordered skill layers (Silicon & RTL -> FPGA & Embedded -> PCB & Hardware -> Software & Web)
  const orderedLayers = useMemo(() => {
    const map = new Map(profile.skillLayers.map((layer) => [layer.id, layer]));
    const ordered = LAYER_ORDER.map((id) => map.get(id)).filter(
      (layer): layer is NonNullable<typeof layer> => Boolean(layer)
    );
    // Append any unexpected custom layers cleanly
    for (const layer of profile.skillLayers) {
      if (!LAYER_ORDER.includes(layer.id)) {
        ordered.push(layer);
      }
    }
    return ordered;
  }, [profile.skillLayers]);

  // Map each skill string to matching projects for live cross-referencing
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

  const selectedSkillMatches = selectedSkill ? skillMatchMap.get(selectedSkill) ?? [] : [];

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

  // Resume source handling
  const primaryResumeHref = profile.resumeLocalPath || profile.resumeUrl;
  const previewSrc = useRemotePdf
    ? profile.resumeUrl
    : profile.resumeLocalPath || profile.resumeUrl;
  const resumeFilename = 'InternshipResume_OmPatel.pdf';

  const handleCopyEmail = async () => {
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
  };

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSkillClick = (skill: string) => {
    setSelectedSkill((prev) => (prev === skill ? null : skill));
  };

  const visibleLayers =
    activeLayer === 'all'
      ? orderedLayers
      : orderedLayers.filter((l) => l.id === activeLayer);

  const initials = getInitials(profile.name);
  const threadsDisplay =
    profile.threads.length > 0 ? profile.threads.join(' & ') : 'Robotics & Circuit Tech';
  const availabilityLabel = profile.availability.toUpperCase().startsWith('AVAILABLE')
    ? profile.availability.toUpperCase()
    : `AVAILABLE: ${profile.availability.toUpperCase()}`;

  const stationJumpTargets: { dest: NavDestination; code: string; label: string }[] = [
    { dest: 'room', code: 'HUB', label: 'Lab Room' },
    { dest: 'mission-control', code: 'STA-01', label: 'Mission Control' },
    { dest: 'silicon-fab', code: 'STA-02', label: 'Silicon Fab' },
    { dest: 'lab-bench', code: 'STA-03', label: 'Lab Bench' },
    { dest: 'corkboard', code: 'STA-05', label: 'Scratchpad' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111111] font-['Inter',system-ui,sans-serif] selection:bg-[#FF4F00] selection:text-[#111111]">
      {/* Accessible Live Toast Notification */}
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
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex items-center gap-2.5 border border-[#111111] bg-[#111111] px-4 py-3 text-[#FFFFFF] font-['JetBrains_Mono',monospace] text-xs tracking-wide uppercase"
            >
              <span className="inline-block h-2 w-2 bg-[#FF4F00]" aria-hidden="true" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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
                className="inline-flex items-center justify-center gap-1.5 border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-['JetBrains_Mono',monospace] font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-[#FF4F00] hover:text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                Open Dossier
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* =================================================================
            COMPONENT DATASHEET TITLE BLOCK HEADER
        ================================================================= */}
        <header
          aria-label="Component Datasheet Title Block"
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
                  download={resumeFilename}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-4 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume PDF
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('ds-contact')}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Direct Dispatch
                </button>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('room')}
                    className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#F4F4F0] px-3.5 py-2.5 text-xs font-['JetBrains_Mono',monospace] font-medium uppercase tracking-wider text-[#111111] hover:bg-[#E5E5DF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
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
                className="group shrink-0 inline-flex items-center gap-2 border-r border-[#111111] px-4 py-3 font-['JetBrains_Mono',monospace] text-xs font-semibold tracking-wider text-[#111111] hover:bg-[#FF4F00] hover:text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] tabular-nums"
              >
                <span className="text-[#B83700] font-bold group-hover:text-[#111111]">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </header>

        {/* =================================================================
            01 // RESUME PREVIEW & ONE-CLICK DOWNLOAD
        ================================================================= */}
        <section
          id="ds-resume"
          aria-labelledby="heading-resume"
          className="scroll-mt-20 border border-[#111111] bg-[#FFFFFF]"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#111111] p-5 sm:p-6 bg-[#FFFFFF]">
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
                  FILE: {resumeFilename} // FORMAT: PDF DOCUMENT
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={primaryResumeHref}
                download={resumeFilename}
                className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-4 py-2 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download PDF
              </a>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                Open Full PDF
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Preview Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] bg-[#F4F4F0] px-4 sm:px-6 py-2.5">
            <div className="flex items-center gap-2 font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider text-[#404040]">
              <FileText className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
              <span>
                SOURCE:{' '}
                <strong className="text-[#111111]">
                  {useRemotePdf ? 'REMOTE ARCHIVE' : profile.resumeLocalPath ? 'LOCAL BUNDLE' : 'REMOTE ARCHIVE'}
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {profile.resumeLocalPath && profile.resumeUrl && profile.resumeLocalPath !== profile.resumeUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setUseRemotePdf((prev) => !prev);
                    setPreviewFailed(false);
                  }}
                  className="border border-[#111111] bg-[#FFFFFF] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                >
                  {useRemotePdf ? 'Use Local Copy' : 'Use Hosted Copy'}
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setPreviewHeight((h) => (h === 'compact' ? 'expanded' : 'compact'))
                }
                disabled={!previewVisible}
                className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#FFFFFF] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                {previewHeight === 'expanded' ? (
                  <>
                    <Minimize2 className="h-3 w-3" aria-hidden="true" />
                    Compact
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" aria-hidden="true" />
                    Expand
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setPreviewVisible((v) => !v)}
                className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#FFFFFF] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                {previewVisible ? (
                  <>
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                    Collapse
                  </>
                ) : (
                  <>
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    Show Preview
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Embedded PDF Viewer with graceful fallback */}
          <AnimatePresence initial={false}>
            {previewVisible && (
              <motion.div
                key="pdf-preview"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="p-4 sm:p-6 bg-[#E9E9E3]">
                  {!previewFailed ? (
                    <div
                      className={`w-full border border-[#111111] bg-[#FFFFFF] transition-[height] duration-200 ${
                        previewHeight === 'expanded'
                          ? 'h-[760px] sm:h-[880px]'
                          : 'h-[420px] sm:h-[520px]'
                      }`}
                    >
                      <object
                        data={`${previewSrc}#view=FitH`}
                        type="application/pdf"
                        className="h-full w-full"
                        aria-label={`${profile.name} Resume PDF preview`}
                        onError={() => setPreviewFailed(true)}
                      >
                        <iframe
                          src={`${previewSrc}#view=FitH`}
                          title={`${profile.name} Resume PDF`}
                          className="h-full w-full border-0"
                          onError={() => setPreviewFailed(true)}
                        />
                        <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[#FFFFFF]">
                          <div className="mb-3 border border-[#111111] bg-[#FF4F00] p-2.5 text-[#111111]">
                            <FileText className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <p className="font-['Space_Grotesk','Inter',sans-serif] text-lg font-bold text-[#111111]">
                            Inline PDF preview unavailable in this browser
                          </p>
                          <p className="mt-1.5 max-w-md text-sm text-[#404040] leading-[1.6]">
                            Download the verified PDF directly or open it in a dedicated browser tab.
                          </p>
                          <div className="mt-5 flex flex-wrap justify-center gap-2">
                            <a
                              href={primaryResumeHref}
                              download={resumeFilename}
                              className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-4 py-2 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase text-[#111111]"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              Download PDF
                            </a>
                            <a
                              href={profile.resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase text-[#111111]"
                            >
                              Open Full PDF
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </object>
                    </div>
                  ) : (
                    <div className="border border-[#111111] bg-[#FFFFFF] p-8 sm:p-10 text-center">
                      <div className="mx-auto mb-4 inline-flex border border-[#111111] bg-[#FF4F00] p-3 text-[#111111]">
                        <AlertCircle className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h3 className="font-['Space_Grotesk','Inter',sans-serif] text-lg font-bold uppercase text-[#111111]">
                        Embedded Preview Blocked or Offline
                      </h3>
                      <p className="mx-auto mt-2 max-w-lg text-sm text-[#404040] leading-[1.6]">
                        Your browser declined to render the inline PDF stream. Use one of the direct dispatch options below to view or save <span className="font-['JetBrains_Mono',monospace] font-semibold text-[#111111]">{resumeFilename}</span>.
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                        <a
                          href={primaryResumeHref}
                          download={resumeFilename}
                          className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-4 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors"
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Download PDF
                        </a>
                        <a
                          href={profile.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors"
                        >
                          Open Full PDF
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setUseRemotePdf((prev) => !prev);
                            setPreviewFailed(false);
                          }}
                          className="border border-[#111111] bg-[#F4F4F0] px-4 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#E5E5DF] transition-colors"
                        >
                          Retry Alternate Source
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Footer caption row */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-['JetBrains_Mono',monospace] text-[11px] text-[#404040]">
                    <span>FIG 1.1 // INLINE DOCUMENT PREVIEW</span>
                    <span>
                      Preview not displaying?{' '}
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#B83700] underline underline-offset-2 hover:text-[#111111]"
                      >
                        Open {resumeFilename} directly
                      </a>
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* =================================================================
            02 // ABOUT ME & CAREER GOALS
        ================================================================= */}
        <section
          id="ds-profile"
          aria-labelledby="heading-profile"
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
                      className="h-full w-full object-cover object-top"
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
              {/* About Me Paragraphs */}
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

              {/* Career Goals */}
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

              {/* Editorial Pull Quotes */}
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
        </section>

        {/* =================================================================
            03 // INTERACTIVE LAYERED HARDWARE SKILLS STACK
        ================================================================= */}
        <section
          id="ds-skills"
          aria-labelledby="heading-skills"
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
              onClick={() => setActiveLayer('all')}
              className={`relative shrink-0 px-4 py-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                activeLayer === 'all'
                  ? 'text-[#111111]'
                  : 'text-[#404040] hover:bg-[#E7E7E0] hover:text-[#111111]'
              }`}
            >
              {activeLayer === 'all' && (
                <motion.span
                  layoutId="ds-skill-layer-tab"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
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
                  onClick={() => setActiveLayer(layer.id)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
                    isSelected
                      ? 'text-[#111111]'
                      : 'text-[#404040] hover:bg-[#E7E7E0] hover:text-[#111111]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="ds-skill-layer-tab"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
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

          {/* Stacked Layers Accordion / Matrix */}
          <div className="divide-y divide-[#111111]">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleLayers.map((layer) => {
                const meta = LAYER_META[layer.id];
                const Icon = meta?.icon ?? Layers;
                const isFocused = activeLayer === layer.id;

                return (
                  <motion.div
                    key={layer.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="bg-[#FFFFFF]"
                  >
                    {/* Layer Header Row */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveLayer((curr) => (curr === layer.id ? 'all' : layer.id))
                      }
                      aria-pressed={isFocused}
                      className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 sm:px-6 py-4 bg-[#F4F4F0] hover:bg-[#ECECE5] border-b border-[#111111] text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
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

                    {/* Skill Matrix Cells */}
                    <div className="overflow-hidden">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 bg-[#FFFFFF] -mr-px -mb-px">
                      {layer.skills.map((skill) => {
                        const matchCount = (skillMatchMap.get(skill) ?? []).length;
                        const isSkillSelected = selectedSkill === skill;
                        return (
                          <button
                            key={`${layer.id}-${skill}`}
                            type="button"
                            onClick={() => handleSkillClick(skill)}
                            aria-pressed={isSkillSelected}
                            className={`group flex flex-col justify-between gap-2 border-b border-r border-[#111111] p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111] ${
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
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Inline Cross-Reference Drawer when a skill is clicked */}
          <AnimatePresence>
            {selectedSkill && (
              <motion.div
                key="skill-xref-drawer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-[#111111] bg-[#111111] text-[#FFFFFF]"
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
                      onClick={() => setSelectedSkill(null)}
                      aria-label="Close skill cross-reference panel"
                      className="inline-flex items-center gap-1.5 border border-[#525252] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider text-[#FFFFFF] hover:border-[#FF4F00] hover:bg-[#FF4F00] hover:text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]"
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
                                  className="inline-flex items-center gap-1 border border-[#FF4F00] bg-[#FF4F00] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase text-[#111111] hover:bg-[#FFFFFF] hover:border-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                                >
                                  Dossier
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              {onNavigate && (
                                <button
                                  type="button"
                                  onClick={() => onNavigate(project.station)}
                                  className="inline-flex items-center gap-1 border border-[#666666] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] uppercase text-[#FFFFFF] hover:border-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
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
          {profile.additionalSkills.length > 0 && (
            <div className="border-t border-[#111111] bg-[#F4F4F0] p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-['JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  ADDITIONAL TOOLS &amp; DISCIPLINES
                </span>
                <span className="font-['JetBrains_Mono',monospace] text-[10px] text-[#525252] tabular-nums">
                  {profile.additionalSkills.length} ITEMS
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.additionalSkills.map((skill) => {
                  const matchCount = (skillMatchMap.get(skill) ?? []).length;
                  const isSelected = selectedSkill === skill;
                  return (
                    <button
                      key={`extra-${skill}`}
                      type="button"
                      onClick={() => handleSkillClick(skill)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 border border-[#111111] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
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
        </section>

        {/* =================================================================
            04 // CERTIFICATIONS & ACHIEVEMENTS
        ================================================================= */}
        <section
          id="ds-certs"
          aria-labelledby="heading-certs"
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
                  VERIFIED REGISTRY // {profile.certifications.length} ENTRIES
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 border border-[#111111] bg-[#F4F4F0] px-3 py-1.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              <Award className="h-3.5 w-3.5 text-[#B83700]" aria-hidden="true" />
              CERT-01 .. CERT-{String(Math.max(profile.certifications.length, 1)).padStart(2, '0')}
            </div>
          </div>

          {profile.certifications.length > 0 ? (
            <>
              {/* Desktop Spec Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#111111] bg-[#F4F4F0] font-['JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#404040]">
                      <th scope="col" className="py-3 pl-6 pr-3 border-r border-[#111111] w-[104px]">
                        INDEX
                      </th>
                      <th scope="col" className="py-3 px-4 border-r border-[#111111]">
                        CREDENTIAL / ACHIEVEMENT
                      </th>
                      <th scope="col" className="py-3 px-4 border-r border-[#111111]">
                        ISSUING BODY
                      </th>
                      <th scope="col" className="py-3 px-4 border-r border-[#111111] w-[132px]">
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
                    {profile.certifications.map((cert, idx) => {
                      const code = `CERT-${String(idx + 1).padStart(2, '0')}`;
                      return (
                        <tr
                          key={cert.id || code}
                          className="bg-[#FFFFFF] hover:bg-[#F9F9F6] transition-colors"
                        >
                          <td className="py-4 pl-6 pr-3 border-r border-[#111111] font-['JetBrains_Mono',monospace] text-xs font-bold text-[#B83700] tabular-nums whitespace-nowrap align-top">
                            {code}
                          </td>
                          <td className="py-4 px-4 border-r border-[#111111] align-top">
                            <div className="font-['Space_Grotesk','Inter',sans-serif] text-[15px] font-bold text-[#111111] leading-snug">
                              {cert.title}
                            </div>
                          </td>
                          <td className="py-4 px-4 border-r border-[#111111] text-sm text-[#222222] align-top">
                            {cert.issuer}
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
                                className="inline-flex h-8 w-8 items-center justify-center border border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FF4F00] hover:text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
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
                {profile.certifications.map((cert, idx) => {
                  const code = `CERT-${String(idx + 1).padStart(2, '0')}`;
                  return (
                    <div key={cert.id || code} className="p-4 bg-[#FFFFFF] space-y-2">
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
                          className="mt-1 inline-flex items-center gap-1.5 border border-[#111111] bg-[#F4F4F0] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold uppercase text-[#111111]"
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
        </section>

        {/* =================================================================
            05 // CONTACT & DIRECT DISPATCH
        ================================================================= */}
        <section
          id="ds-contact"
          aria-labelledby="heading-contact"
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
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FF4F00] px-5 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Send Email
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-[#B83700]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Email
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* External Links Column */}
            <div className="lg:col-span-5 divide-y divide-[#111111] flex flex-col">
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-5 hover:bg-[#F4F4F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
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
                <ExternalLink className="h-4 w-4 text-[#111111]" aria-hidden="true" />
              </a>

              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 p-5 hover:bg-[#F4F4F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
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
                  <ExternalLink className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                </a>
              )}

              {profile.oldPortfolioUrl && (
                <a
                  href={profile.oldPortfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 p-5 hover:bg-[#F4F4F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                      <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-['Space_Grotesk','Inter',sans-serif] text-sm font-bold uppercase text-[#111111]">
                        Legacy ECE Portfolio
                      </div>
                      <div className="font-['JetBrains_Mono',monospace] text-[11px] text-[#525252]">
                        Original Archive Site
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                </a>
              )}

              <a
                href={primaryResumeHref}
                download={resumeFilename}
                className="flex items-center justify-between gap-4 p-5 mt-auto bg-[#F4F4F0] hover:bg-[#FF4F00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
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
                      {resumeFilename}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#111111]" aria-hidden="true" />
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
                {stationJumpTargets.map((target) => (
                  <button
                    key={target.dest}
                    type="button"
                    onClick={() => onNavigate(target.dest)}
                    className="flex items-center justify-between gap-2 border border-[#111111] bg-[#FFFFFF] px-3 py-2.5 text-left hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                  >
                    <div className="min-w-0">
                      <div className="font-['JetBrains_Mono',monospace] text-[10px] font-bold text-[#B83700] group-hover:text-[#FF7A3D]">
                        {target.code}
                      </div>
                      <div className="truncate font-['Space_Grotesk','Inter',sans-serif] text-xs font-bold">
                        {target.label}
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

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
