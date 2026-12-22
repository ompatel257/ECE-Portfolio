import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CornerDownLeft,
  Cpu,
  Download,
  FileText,
  FolderKanban,
  Home,
  Mail,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import type {
  NavDestination,
  ProfileData,
  Project,
  StationMeta,
} from '../types/portfolio';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  stations: StationMeta[];
  profile: ProfileData;
  onNavigate: (dest: NavDestination) => void;
  onSelectProject: (project: Project) => void;
}

type ResultGroup = 'Quick Actions' | 'Stations' | 'Projects' | 'Skills' | 'Certifications';

interface PaletteItem {
  id: string;
  group: ResultGroup;
  title: string;
  subtitle: string;
  badge?: string;
  accentHex?: string;
  searchText: string;
  icon: typeof Search;
  action: () => void;
}

function fuzzyScore(text: string, query: string): number {
  const hay = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (hay.includes(q)) {
    const idx = hay.indexOf(q);
    return 100 - Math.min(idx, 50) + (q.length / Math.max(hay.length, 1)) * 20;
  }
  // Subsequence fuzzy match
  let qi = 0;
  let score = 0;
  let streak = 0;
  for (let i = 0; i < hay.length && qi < q.length; i++) {
    if (hay[i] === q[qi]) {
      qi++;
      streak++;
      score += streak * 2;
    } else {
      streak = 0;
    }
  }
  return qi === q.length ? score : 0;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  stations,
  profile,
  onNavigate,
  onSelectProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const stationMap = useMemo(() => {
    const m = new Map<string, StationMeta>();
    for (const s of stations) m.set(s.id, s);
    return m;
  }, [stations]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];

    // Quick Actions
    items.push(
      {
        id: 'action-room',
        group: 'Quick Actions',
        title: 'Go to Room View (Lab Hub)',
        subtitle: 'Interactive 5-station laboratory overview',
        badge: 'HUB',
        accentHex: '#94A3B8',
        searchText: 'room view lab hub home overview isometric',
        icon: Home,
        action: () => {
          onNavigate('room');
          onClose();
        },
      },
      {
        id: 'action-resume-download',
        group: 'Quick Actions',
        title: 'Download Resume (PDF)',
        subtitle: 'InternshipResume_OmPatel.pdf',
        badge: 'PDF',
        accentHex: '#FF4F00',
        searchText: 'download resume cv pdf internship om patel',
        icon: Download,
        action: () => {
          const link = document.createElement('a');
          link.href = profile.resumeLocalPath || profile.resumeUrl;
          link.download = 'InternshipResume_OmPatel.pdf';
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          onClose();
        },
      },
      {
        id: 'action-datasheet',
        group: 'Quick Actions',
        title: 'Open Datasheet & Resume',
        subtitle: 'Embedded PDF preview, skills stack, certs & contact',
        badge: 'STA-04',
        accentHex: '#FF4F00',
        searchText: 'datasheet resume about contact skills certifications',
        icon: FileText,
        action: () => {
          onNavigate('datasheet');
          onClose();
        },
      },
      {
        id: 'action-email',
        group: 'Quick Actions',
        title: `Copy Email: ${profile.email}`,
        subtitle: 'Copy direct contact email to clipboard',
        badge: 'MAIL',
        accentHex: '#38BDF8',
        searchText: `email contact mail copy ${profile.email}`,
        icon: Mail,
        action: () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(profile.email).catch(() => {});
          }
          setCopiedNotice(true);
          window.setTimeout(() => {
            setCopiedNotice(false);
            onClose();
          }, 550);
        },
      }
    );

    // Stations
    for (const st of stations) {
      items.push({
        id: `station-${st.id}`,
        group: 'Stations',
        title: st.label,
        subtitle: `${st.themeName} — ${st.description}`,
        badge: st.code,
        accentHex: st.accentHex,
        searchText: `${st.label} ${st.shortLabel} ${st.themeName} ${st.code} ${st.description}`,
        icon: FolderKanban,
        action: () => {
          onNavigate(st.id);
          onClose();
        },
      });
    }

    // Projects
    for (const proj of projects) {
      const st = stationMap.get(proj.station);
      items.push({
        id: `project-${proj.id}`,
        group: 'Projects',
        title: proj.title,
        subtitle: proj.subtitle || proj.category,
        badge: proj.isNew ? 'NEW' : st?.shortLabel.toUpperCase() || proj.station,
        accentHex: st?.accentHex ?? '#38BDF8',
        searchText: [
          proj.title,
          proj.subtitle ?? '',
          proj.category,
          proj.courseOrContext ?? '',
          proj.recruiterSummary,
          proj.tags.join(' '),
          st?.label ?? '',
        ].join(' '),
        icon: Cpu,
        action: () => {
          onSelectProject(proj);
          onClose();
        },
      });
    }

    // Skills (deduped)
    const seenSkills = new Set<string>();
    for (const layer of profile.skillLayers) {
      for (const skill of layer.skills) {
        const key = skill.toLowerCase();
        if (seenSkills.has(key)) continue;
        seenSkills.add(key);
        items.push({
          id: `skill-${key}`,
          group: 'Skills',
          title: skill,
          subtitle: `${layer.title} — View in Datasheet`,
          badge: layer.levelLabel,
          accentHex: '#FF4F00',
          searchText: `${skill} ${layer.title} ${layer.subtitle} skill stack`,
          icon: Wrench,
          action: () => {
            onNavigate('datasheet');
            onClose();
          },
        });
      }
    }
    for (const skill of profile.additionalSkills) {
      const key = skill.toLowerCase();
      if (seenSkills.has(key)) continue;
      seenSkills.add(key);
      items.push({
        id: `skill-add-${key}`,
        group: 'Skills',
        title: skill,
        subtitle: 'Additional Skill — View in Datasheet',
        badge: 'SKILL',
        accentHex: '#94A3B8',
        searchText: `${skill} additional skill`,
        icon: Wrench,
        action: () => {
          onNavigate('datasheet');
          onClose();
        },
      });
    }

    // Certifications
    for (const cert of profile.certifications) {
      items.push({
        id: `cert-${cert.id}`,
        group: 'Certifications',
        title: cert.title,
        subtitle: `${cert.issuer}${cert.date ? ` · ${cert.date}` : ''}`,
        badge: 'CERT',
        accentHex: '#D4AF37',
        searchText: `${cert.title} ${cert.issuer} ${cert.date} ${cert.credentialNote ?? ''} certification achievement`,
        icon: Award,
        action: () => {
          onNavigate('datasheet');
          onClose();
        },
      });
    }

    return items;
  }, [projects, stations, profile, stationMap, onNavigate, onSelectProject, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) {
      // Show compact curated overview when query is empty
      const actions = allItems.filter((i) => i.group === 'Quick Actions');
      const stationItems = allItems.filter((i) => i.group === 'Stations');
      const projectItems = allItems.filter((i) => i.group === 'Projects').slice(0, 6);
      return [...actions, ...stationItems, ...projectItems];
    }

    return allItems
      .map((item) => ({
        item,
        score:
          fuzzyScore(item.title, q) * 1.6 +
          fuzzyScore(item.searchText, q),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 24)
      .map(({ item }) => item);
  }, [allItems, query]);

  // Reset state & handle focus on open/close
  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActiveIndex(0);
      setCopiedNotice(false);
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = prevOverflow;
      };
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus?.();
      prevFocusRef.current = null;
    }
  }, [open]);

  // Keep active index within bounds
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  // Group results preserving order
  const grouped = useMemo(() => {
    const map = new Map<ResultGroup, { item: PaletteItem; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const bucket = map.get(item.group) ?? [];
      bucket.push({ item, flatIndex });
      map.set(item.group, bucket);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[10vh] backdrop-blur-sm sm:pt-[12vh]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Global portfolio command palette"
        >
          <motion.div
            key="cmd-panel"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-white/15 bg-[#0F141E] text-slate-100 shadow-2xl shadow-black/60"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stations, projects, skills, certifications, or resume..."
                aria-label="Search portfolio"
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {copiedNotice && (
                <span className="shrink-0 rounded bg-[#22C55E]/20 px-2 py-0.5 font-mono text-[10px] font-medium text-[#4ADE80]">
                  COPIED
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search palette"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results List */}
            <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2" role="listbox">
              {grouped.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    No matching nodes found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Try searching &ldquo;VHDL&rdquo;, &ldquo;ESP32&rdquo;, &ldquo;ChapterMap&rdquo;, &ldquo;Resume&rdquo;, or &ldquo;KiCAD&rdquo;.
                  </p>
                </div>
              ) : (
                grouped.map(([groupName, entries]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                      {groupName}
                    </div>
                    {entries.map(({ item, flatIndex }) => {
                      const Icon = item.icon;
                      const isActive = flatIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          data-idx={flatIndex}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.action}
                          className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors focus:outline-none ${
                            isActive
                              ? 'bg-[#38BDF8]/15 text-white'
                              : 'text-slate-300 hover:bg-white/5'
                          }`}
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/30"
                            style={{ color: item.accentHex ?? '#94A3B8' }}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium leading-tight">
                              {item.title}
                            </div>
                            <div className="truncate text-xs text-slate-400">{item.subtitle}</div>
                          </div>
                          {item.badge && (
                            <span
                              className="hidden shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider sm:inline-block"
                              style={{
                                borderColor: `${item.accentHex ?? '#64748B'}44`,
                                color: item.accentHex ?? '#94A3B8',
                                backgroundColor: `${item.accentHex ?? '#64748B'}14`,
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isActive && (
                            <CornerDownLeft
                              className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[10px] text-slate-400">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="rounded border border-white/15 bg-white/5 px-1 py-0.5">↑↓</kbd>{' '}
                  Navigate
                </span>
                <span>
                  <kbd className="rounded border border-white/15 bg-white/5 px-1 py-0.5">↵</kbd>{' '}
                  Select
                </span>
                <span>
                  <kbd className="rounded border border-white/15 bg-white/5 px-1 py-0.5">ESC</kbd>{' '}
                  Close
                </span>
              </div>
              <span className="tabular text-slate-500">
                {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
