import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  FileText,
  GitBranch,
  Globe,
  ImageOff,
  Lightbulb,
  Wrench,
  X,
} from 'lucide-react';
import type { Project, ProjectLink, StationId, ViewMode } from '../types/portfolio';
import { ViewModeToggle } from './ViewModeToggle';

export interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  theme?: StationId;
}

const THEME_CONFIG: Record<
  StationId,
  { accent: string; surface: string; border: string; pillBg: string; label: string }
> = {
  'mission-control': {
    accent: '#38BDF8',
    surface: '#0F1623',
    border: '#1E293B',
    pillBg: 'bg-[#38BDF8]/20 border border-[#38BDF8]/60 text-[#E0F2FE]',
    label: 'MISSION CONTROL // STA-01',
  },
  'silicon-fab': {
    accent: '#D4AF37',
    surface: '#111620',
    border: '#2B3345',
    pillBg: 'bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-[#FEF3C7]',
    label: 'SILICON FAB // STA-02',
  },
  'lab-bench': {
    accent: '#4ADE80',
    surface: '#12181C',
    border: '#262F36',
    pillBg: 'bg-[#4ADE80]/20 border border-[#4ADE80]/60 text-[#DCFCE7]',
    label: 'LAB BENCH // STA-03',
  },
  datasheet: {
    accent: '#FF4F00',
    surface: '#141414',
    border: '#333333',
    pillBg: 'bg-[#FF4F00]/20 border border-[#FF4F00]/70 text-[#FFEDD5]',
    label: 'DATASHEET // STA-04',
  },
  corkboard: {
    accent: '#D97706',
    surface: '#231D18',
    border: '#5C4A38',
    pillBg: 'bg-[#D97706]/25 border border-[#D97706]/70 text-[#FEF3C7]',
    label: 'SCRATCHPAD // STA-05',
  },
};

function getLinkIcon(kind?: ProjectLink['kind']) {
  switch (kind) {
    case 'live':
      return Globe;
    case 'repo':
      return GitBranch;
    case 'document':
    case 'reflection':
    case 'portfolio':
      return FileText;
    default:
      return ExternalLink;
  }
}

export function ProjectModal({ project, onClose, theme }: ProjectModalProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('recruiter');
  const [imageIndex, setImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const activeThemeKey: StationId = theme ?? project?.station ?? 'mission-control';
  const cfg = THEME_CONFIG[activeThemeKey];

  useEffect(() => {
    if (project) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setViewMode('recruiter');
      setImageIndex(0);
      setFailedImages({});
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const t = window.setTimeout(() => closeBtnRef.current?.focus(), 30);

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
          return;
        }
        // Simple focus trap inside modal
        if (e.key === 'Tab' && dialogRef.current) {
          const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = prevOverflow;
        prevFocusRef.current?.focus?.();
      };
    }
  }, [project, onClose]);

  const currentImage = project?.images?.[imageIndex];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            ref={dialogRef}
            key={project.id}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border text-slate-100 shadow-2xl shadow-black/70"
            style={{ backgroundColor: cfg.surface, borderColor: cfg.border }}
          >
            {/* Header Bar */}
            <div
              className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6"
              style={{ borderColor: cfg.border }}
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                  <span style={{ color: cfg.accent }}>{cfg.label}</span>
                  {project.isNew && (
                    <span
                      className="rounded px-1.5 py-0.5 font-semibold text-[#0B0F17]"
                      style={{ backgroundColor: cfg.accent }}
                    >
                      NEW
                    </span>
                  )}
                  {project.isFlagship && (
                    <span className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-slate-200">
                      FLAGSHIP
                    </span>
                  )}
                  {project.channelLabel && (
                    <span className="rounded border border-white/15 bg-black/30 px-1.5 py-0.5 text-slate-300">
                      {project.channelLabel}
                    </span>
                  )}
                  {project.date && (
                    <span className="tabular text-slate-400">· {project.date}</span>
                  )}
                </div>
                <h2
                  id="project-modal-title"
                  className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  {project.title}
                </h2>
                {project.subtitle && (
                  <p className="mt-1 text-sm text-slate-300">{project.subtitle}</p>
                )}
                {(project.category || project.courseOrContext) && (
                  <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                    {project.category}
                    {project.courseOrContext ? ` // ${project.courseOrContext}` : ''}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 sm:flex-col sm:items-end">
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project dossier"
                  className="rounded-md border border-white/15 bg-white/5 p-1.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <X className="h-4 w-4" />
                </button>
                <ViewModeToggle
                  mode={viewMode}
                  onChange={setViewMode}
                  layoutId="modal-view-mode"
                  accentClassName={cfg.pillBg}
                />
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Image Gallery */}
              {project.images && project.images.length > 0 && (
                <div className="mb-6">
                  <div
                    className="relative overflow-hidden rounded-lg border bg-black/40"
                    style={{ borderColor: cfg.border }}
                  >
                    {currentImage && !failedImages[imageIndex] ? (
                      <img
                        src={currentImage.url}
                        alt={currentImage.alt}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [imageIndex]: true }))
                        }
                        className="max-h-[340px] w-full object-contain bg-black/50"
                      />
                    ) : (
                      <div className="flex h-44 flex-col items-center justify-center gap-2 text-slate-400">
                        <ImageOff className="h-6 w-6 opacity-60" />
                        <span className="font-mono text-xs">
                          Preview unavailable offline — see external links below
                        </span>
                      </div>
                    )}

                    {project.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex(
                              (prev) => (prev - 1 + project.images.length) % project.images.length
                            )
                          }
                          aria-label="Previous image"
                          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-1.5 text-white hover:bg-black/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex((prev) => (prev + 1) % project.images.length)
                          }
                          aria-label="Next image"
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-1.5 text-white hover:bg-black/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                  {(currentImage?.caption || project.images.length > 1) && (
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <p className="text-xs text-slate-400">
                        {currentImage?.caption || currentImage?.alt}
                      </p>
                      {project.images.length > 1 && (
                        <span className="tabular shrink-0 font-mono text-[10px] text-slate-400">
                          {imageIndex + 1} / {project.images.length}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Metrics Strip */}
              {project.metrics && project.metrics.length > 0 && (
                <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-lg border bg-black/25 px-3 py-2.5"
                      style={{ borderColor: cfg.border }}
                    >
                      <div
                        className="tabular font-mono text-base font-bold"
                        style={{ color: cfg.accent }}
                      >
                        {metric.value}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Mode-switched Content */}
              <AnimatePresence mode="wait">
                {viewMode === 'recruiter' ? (
                  <motion.div
                    key="recruiter-body"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-5"
                  >
                    <section>
                      <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                        Executive Impact Summary
                      </h3>
                      <p className="text-[15px] leading-relaxed text-slate-200">
                        {project.recruiterSummary}
                      </p>
                    </section>

                    {project.tags.length > 0 && (
                      <section>
                        <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                          Tools &amp; Stack
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200"
                              style={{ borderColor: cfg.border }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}

                    {project.engineerDetails.reflections &&
                      project.engineerDetails.reflections.length > 0 && (
                        <section
                          className="rounded-lg border bg-black/20 p-4"
                          style={{ borderColor: cfg.border }}
                        >
                          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                            <Lightbulb className="h-3.5 w-3.5" style={{ color: cfg.accent }} />
                            Key Takeaway
                          </h3>
                          <p className="text-sm leading-relaxed text-slate-300">
                            {project.engineerDetails.reflections[0]}
                          </p>
                        </section>
                      )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="engineer-body"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-5"
                  >
                    <section>
                      <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                        <Cpu className="h-3.5 w-3.5" style={{ color: cfg.accent }} />
                        Technical Overview
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-200">
                        {project.engineerDetails.overview}
                      </p>
                    </section>

                    {project.engineerDetails.registerMap &&
                      project.engineerDetails.registerMap.length > 0 && (
                        <section>
                          <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                            Memory-Mapped I/O Register Map
                          </h3>
                          <div
                            className="overflow-x-auto rounded-lg border"
                            style={{ borderColor: cfg.border }}
                          >
                            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                              <thead className="bg-black/40 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                <tr>
                                  <th className="px-3 py-2">Addr</th>
                                  <th className="px-3 py-2">Register</th>
                                  <th className="px-3 py-2">Access</th>
                                  <th className="px-3 py-2">Purpose &amp; Behavior</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/10">
                                {project.engineerDetails.registerMap.map((reg) => (
                                  <tr key={reg.address} className="hover:bg-white/[0.03]">
                                    <td
                                      className="tabular whitespace-nowrap px-3 py-2.5 font-mono font-semibold"
                                      style={{ color: cfg.accent }}
                                    >
                                      {reg.address}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-white">
                                      {reg.name}
                                      {reg.bits && (
                                        <span className="ml-1.5 text-[10px] text-slate-400">
                                          [{reg.bits}]
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono">
                                      <span className="rounded border border-white/15 bg-black/30 px-1.5 py-0.5 text-[10px] text-slate-200">
                                        {reg.access}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-300">
                                      <span className="font-medium text-white">{reg.purpose}:</span>{' '}
                                      {reg.details}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </section>
                      )}

                    <DetailBulletList
                      title="Architecture"
                      items={project.engineerDetails.architecture}
                      accent={cfg.accent}
                    />
                    <DetailBulletList
                      title="Engineering Decisions"
                      items={project.engineerDetails.engineeringDecisions}
                      accent={cfg.accent}
                    />
                    <DetailBulletList
                      title="Optimization & Trade-offs"
                      items={project.engineerDetails.optimizationTradeoffs}
                      accent={cfg.accent}
                    />
                    <DetailBulletList
                      title="Challenges & Solutions"
                      items={project.engineerDetails.challengesAndSolutions}
                      accent={cfg.accent}
                      icon={Wrench}
                    />
                    <DetailBulletList
                      title="Reflections"
                      items={project.engineerDetails.reflections}
                      accent={cfg.accent}
                      icon={Lightbulb}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Links */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t bg-black/30 px-5 py-3.5 sm:px-6"
              style={{ borderColor: cfg.border }}
            >
              <div className="flex flex-wrap items-center gap-2">
                {project.links.map((link) => {
                  const Icon = getLinkIcon(link.kind);
                  return (
                    <a
                      key={`${link.label}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] font-medium text-slate-100 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                      style={{ borderColor: `${cfg.accent}66` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: cfg.accent }} />
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                Close [Esc]
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DetailBulletList({
  title,
  items,
  accent,
  icon: Icon,
}: {
  title: string;
  items?: string[];
  accent: string;
  icon?: typeof Cpu;
}) {
  if (!items || items.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        {Icon && <Icon className="h-3.5 w-3.5" style={{ color: accent }} />}
        {title}
      </h3>
      <ul className="space-y-1.5 text-sm leading-relaxed text-slate-300">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2.5">
            <span
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ProjectModal;
