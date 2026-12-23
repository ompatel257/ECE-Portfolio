import { memo } from 'react';
import { motion } from 'framer-motion';
import { Download, Search } from 'lucide-react';
import type { NavDestination } from '../types/portfolio';

export interface TopNavProps {
  active: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  onOpenCommand: () => void;
  resumeUrl: string;
  onPreloadStation?: (dest: NavDestination) => void;
}

interface NavItem {
  id: NavDestination;
  label: string;
  shortLabel: string;
  accentHex: string;
  code: string;
}

const ROOM_ITEM: NavItem = { id: 'room', label: 'Room View', shortLabel: 'Room', accentHex: '#94A3B8', code: 'HUB' };

const NAV_ITEMS: NavItem[] = [
  ROOM_ITEM,
  { id: 'mission-control', label: 'Mission Control', shortLabel: 'Mission', accentHex: '#38BDF8', code: '01' },
  { id: 'silicon-fab', label: 'Silicon Fab', shortLabel: 'Silicon', accentHex: '#D4AF37', code: '02' },
  { id: 'lab-bench', label: 'Lab Bench', shortLabel: 'Bench', accentHex: '#4ADE80', code: '03' },
  { id: 'datasheet', label: 'Datasheet & Resume', shortLabel: 'Datasheet', accentHex: '#FF4F00', code: '04' },
  { id: 'corkboard', label: 'Scratchpad', shortLabel: 'Scratchpad', accentHex: '#D97706', code: '05' },
];

export const TopNav = memo(function TopNav({ active, onNavigate, onOpenCommand, resumeUrl, onPreloadStation }: TopNavProps) {
  const isLight = active === 'datasheet';
  const isCork = active === 'corkboard';

  // Opaque on purpose. A translucent or blurred bar makes the GPU re-read the moving room every frame.
  const headerClasses = isLight
    ? 'bg-[#F4F4F0] border-b border-[#111111]/20 text-[#111111]'
    : isCork
      ? 'bg-[#1F1A15] border-b border-[#C8A97E]/25 text-[#FAF6EE]'
      : 'bg-[#090D14] border-b border-white/10 text-[#F8FAFC]';

  const activeItem = NAV_ITEMS.find((n) => n.id === active) ?? ROOM_ITEM;

  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

  return (
    <header
      className={`sticky top-0 z-50 w-full ${headerClasses}`}
    >
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand / Home Trigger */}
        <button
          type="button"
          onClick={() => onNavigate('room')}
          className={`group flex shrink-0 items-center gap-2.5 rounded-md px-1.5 py-1 text-left transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 ${
            isLight ? 'focus-visible:ring-[#FF4F00]' : 'focus-visible:ring-[#38BDF8]'
          }`}
          aria-label="Om Patel portfolio home (Room View)"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded border font-mono text-[11px] font-bold tracking-tight"
            style={{
              borderColor: isLight ? '#111111' : `${activeItem.accentHex}80`,
              backgroundColor: isLight ? '#111111' : `${activeItem.accentHex}1A`,
              color: isLight ? '#F4F4F0' : activeItem.accentHex,
            }}
          >
            OP
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-semibold tracking-tight">Om Patel</span>
            <span
              className={`font-mono text-[10px] uppercase tracking-wider ${
                isLight ? 'text-[#525252]' : 'text-slate-400'
              }`}
            >
              EE // GT &rsquo;28
            </span>
          </div>
        </button>

        {/* Desktop Primary Station Navigation */}
        <nav
          aria-label="Primary station navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                onPointerEnter={() => onPreloadStation?.(item.id)}
                onFocus={() => onPreloadStation?.(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-1.5 text-xs lg:px-2 xl:px-2.5 font-medium focus:outline-none focus-visible:ring-2 ${
                  isLight ? 'focus-visible:ring-[#FF4F00]' : 'focus-visible:ring-[#38BDF8]'
                } ${
                  isActive
                    ? isLight
                      ? 'text-[#111111]'
                      : 'text-white'
                    : isLight
                      ? 'text-[#525252] hover:text-[#111111]'
                      : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full transition-transform duration-200"
                  style={{
                    backgroundColor: isActive
                      ? item.accentHex
                      : isLight
                        ? 'rgba(17,17,17,0.22)'
                        : 'rgba(148,163,184,0.35)',
                    transform: isActive ? 'scale(1.25)' : 'scale(1)',
                  }}
                  aria-hidden="true"
                />
                <span className="hidden lg:inline">{item.label}</span>
                <span className="lg:hidden">{item.shortLabel}</span>
                {isActive && (
                  <motion.span
                    layoutId="topnav-active-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-x-1.5 -bottom-[11px] h-[2px] rounded-full"
                    style={{ backgroundColor: item.accentHex }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Search Command Palette & Resume Quick Link */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command search (Cmd+K or Ctrl+K)"
            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[11px] focus:outline-none focus-visible:ring-2 ${
              isLight
                ? 'border-[#111111]/30 bg-white text-[#111111] hover:border-[#111111] focus-visible:ring-[#FF4F00]'
                : 'border-white/15 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10 focus-visible:ring-[#38BDF8]'
            }`}
          >
            <Search className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            <span className="hidden sm:inline md:hidden lg:inline">Search</span>
            <kbd
              className={`rounded px-1 py-0.5 text-[10px] leading-none ${
                isLight
                  ? 'bg-[#F4F4F0] text-[#111111] border border-[#111111]/20'
                  : 'bg-black/40 text-slate-300 border border-white/10'
              }`}
            >
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </button>

          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            download="InternshipResume_OmPatel.pdf"
            title="Download Resume PDF"
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium focus:outline-none focus-visible:ring-2 ${
              isLight
                ? 'border-[#111111] bg-[#FF4F00] text-[#111111] hover:bg-[#e54700] focus-visible:ring-[#111111]'
                : 'border-white/15 bg-white/5 text-slate-200 hover:border-[#FF4F00]/60 hover:text-white focus-visible:ring-[#38BDF8]'
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Resume</span>
          </a>
        </div>
      </div>

      {/* Mobile Horizontal Scrollable Station Rail (<768px) */}
      <nav
        aria-label="Mobile station navigation"
        className={`no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t px-3 py-2 md:hidden ${
          isLight ? 'border-[#111111]/15' : 'border-white/10'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              onPointerEnter={() => onPreloadStation?.(item.id)}
              onFocus={() => onPreloadStation?.(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] focus:outline-none focus-visible:ring-2 ${
                isLight ? 'focus-visible:ring-[#FF4F00]' : 'focus-visible:ring-[#38BDF8]'
              } ${
                isActive
                  ? isLight
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'bg-white/15 text-white'
                  : isLight
                    ? 'border-[#111111]/15 bg-white/70 text-[#404040]'
                    : 'border-white/10 bg-white/[0.03] text-slate-400'
              }`}
              style={
                isActive && !isLight
                  ? { borderColor: `${item.accentHex}88`, color: '#FFFFFF' }
                  : undefined
              }
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: item.accentHex }}
                aria-hidden="true"
              />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
});

export default TopNav;
