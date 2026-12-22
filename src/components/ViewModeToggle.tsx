import { motion } from 'framer-motion';
import { Briefcase, Cpu } from 'lucide-react';
import type { ViewMode } from '../types/portfolio';

export interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
  layoutId: string;
  accentClassName?: string;
  lightTheme?: boolean;
}

const OPTIONS: { id: ViewMode; label: string; shortLabel: string; icon: typeof Briefcase }[] = [
  { id: 'recruiter', label: 'Recruiter View', shortLabel: 'Recruiter', icon: Briefcase },
  { id: 'engineer', label: 'Engineer View', shortLabel: 'Engineer', icon: Cpu },
];

export function ViewModeToggle({
  mode,
  onChange,
  layoutId,
  accentClassName,
  lightTheme = false,
}: ViewModeToggleProps) {
  const containerClass = lightTheme
    ? 'bg-[#E7E7E1] border border-[#111111]/25 text-[#525252]'
    : 'bg-black/40 border border-white/10 text-slate-400';

  const defaultPillClass = lightTheme
    ? 'bg-[#111111] border border-[#111111]'
    : 'bg-white/15 border border-white/25';

  const hasCustomTextColor = Boolean(accentClassName && /\btext-/.test(accentClassName));
  const hasBrightSolidBg = Boolean(
    accentClassName &&
      /(bg-\[#(38BDF8|D4AF37|4ADE80|FBBF24|22D3EE|FDE68A)\](?!\/))/.test(accentClassName)
  );

  const activeTextClass = hasCustomTextColor
    ? ''
    : hasBrightSolidBg
      ? 'text-[#0B0F17]'
      : 'text-white';

  const inactiveTextClass = lightTheme
    ? 'text-[#404040] hover:text-[#111111]'
    : 'text-slate-400 hover:text-slate-100';

  return (
    <div
      role="tablist"
      aria-label="Project detail perspective"
      className={`inline-flex items-center gap-0.5 rounded-lg p-1 ${containerClass}`}
    >
      {OPTIONS.map(({ id, label, shortLabel, icon: Icon }) => {
        const isActive = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={(e) => {
              e.stopPropagation();
              onChange(id);
            }}
            className={`relative z-10 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 ${
              lightTheme ? 'focus-visible:ring-[#FF4F00]' : 'focus-visible:ring-[#38BDF8]'
            } ${isActive ? activeTextClass : inactiveTextClass}`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className={`absolute inset-0 -z-10 rounded-md ${accentClassName ?? defaultPillClass}`}
              />
            )}
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ViewModeToggle;
