# HANDOFF.md — Om Patel EE Portfolio (Part 1 → Part 2)

> **Purpose:** Complete engineering handoff document for Part 2 (2.5D Isometric `LabRoom.tsx`, live interactive FPGA `TimerRegisterWidget.tsx`, visual QA, and deployment).

---

## 1. Tech Stack & Configuration

- **Framework:** React `^18.3.1` + TypeScript `^5.7.2` + Vite `^6.0.5`
- **Styling:** Tailwind CSS `^3.4.17` (`postcss`, `autoprefixer`) with explicit theme tokens in `tailwind.config.js` **and** CSS custom properties in `src/index.css`
- **Animation:** `framer-motion` `^11.15.0` (used for `layoutId` segmented toggles, active nav indicator, `AnimatePresence` route transitions, modal & command palette springs)
- **Icons:** `lucide-react` `^0.469.0`
- **Fonts (`index.html`):** Google Fonts — `Inter`, `Space Grotesk`, `JetBrains Mono`
- **Routing:** Client-side URL hash routing (`#room`, `#mission-control`, `#silicon-fab`, `#lab-bench`, `#datasheet`, `#corkboard`) synced with browser history

---

## 2. Project File Tree (`src/`)

```text
om-patel-ee-portfolio/
├── .gitignore
├── crawl-notes.md                     (extraction audit log with crawled URLs)
├── HANDOFF.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── public/
│   ├── InternshipResume_OmPatel.pdf   (downloaded resume PDF, 196,695 bytes)
│   └── assets/                        (25 crawled local media assets, verified present)
└── src/
    ├── App.tsx                        (shell, hash router, Cmd/Ctrl+K listener, AnimatePresence)
    ├── index.css                      (Tailwind layers, CSS vars, utility textures, reduced-motion)
    ├── main.tsx                       (React root entry)
    ├── vite-env.d.ts                  (Vite client types for TS 5.7 noUncheckedSideEffectImports)
    ├── types/
    │   └── portfolio.ts               (canonical shared TypeScript interfaces)
    ├── data/
    │   ├── profile.ts                 (PROFILE: ProfileData — owned by crawler)
    │   └── projects.ts                (STATIONS, PROJECTS, getProjectsByStation, getProjectCounts)
    └── components/
        ├── TopNav.tsx                 (persistent blurred top escape hatch bar + mobile rail)
        ├── CommandPalette.tsx         (global Cmd/Ctrl+K fuzzy spotlight search)
        ├── ViewModeToggle.tsx         (Framer Motion layoutId Recruiter/Engineer toggle)
        ├── ProjectModal.tsx           (accessible detail/reflection modal + register table)
        ├── LabRoom.tsx                ★ PART 2 HANDOFF STUB (interactive 2.5D room scene)
        ├── TimerRegisterWidget.tsx    ★ PART 2 HANDOFF STUB (live FPGA 0x70–0x74 sim)
        └── views/
            ├── MissionControlView.tsx (STA-01: Aerospace / Telemetry HUD)
            ├── SiliconFabView.tsx     (STA-02: EDA / RTL Dark Mode + register table & widget)
            ├── LabBenchView.tsx       (STA-03: Tektronix Modern Oscilloscope)
            ├── DatasheetView.tsx      (STA-04: Swiss Industrial Spec Sheet & PDF Resume)
            └── CorkboardView.tsx      (STA-05: Foundations & CAD Archive / Scratchpad)
```

---

## 3. Exact Shared TypeScript Interfaces (`src/types/portfolio.ts`)

```ts
export type StationId = 'mission-control' | 'silicon-fab' | 'lab-bench' | 'datasheet' | 'corkboard';

export type NavDestination = 'room' | StationId;

export type ViewMode = 'recruiter' | 'engineer';

export interface ProjectImage {
  url: string;
  caption?: string;
  alt: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  kind?: 'live' | 'repo' | 'portfolio' | 'reflection' | 'document' | 'external';
}

export interface RegisterEntry {
  address: string;
  name: string;
  bits?: string;
  access: 'R' | 'W' | 'R/W';
  purpose: string;
  details: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface EngineerDetails {
  overview: string;
  architecture?: string[];
  engineeringDecisions?: string[];
  optimizationTradeoffs?: string[];
  reflections?: string[];
  registerMap?: RegisterEntry[];
  challengesAndSolutions?: string[];
}

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  station: StationId;
  category: string;
  courseOrContext?: string;
  date?: string;
  isFlagship?: boolean;
  isNew?: boolean;
  featuredOrder?: number;
  tags: string[];
  metrics?: ProjectMetric[];
  recruiterSummary: string;
  engineerDetails: EngineerDetails;
  images: ProjectImage[];
  links: ProjectLink[];
  hasTimerWidget?: boolean;
  channelLabel?: string;
  cardStyle?: 'blueprint' | 'sticky' | 'polaroid' | 'index';
  tiltDeg?: number;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialNote?: string;
  url?: string;
}

export type SkillLayerId = 'silicon-rtl' | 'fpga-embedded' | 'pcb-hardware' | 'software-web';

export interface SkillLayer {
  id: SkillLayerId;
  title: string;
  subtitle: string;
  levelLabel: string;
  skills: string[];
}

export interface ProfileData {
  name: string;
  headline: string;
  tagline: string;
  university: string;
  degree: string;
  threads: string[];
  availability: string;
  location?: string;
  aboutMe: string[];
  careerGoals: string[];
  quotes: { text: string; author?: string }[];
  profilePhotoUrl: string;
  resumeUrl: string;
  resumeLocalPath: string;
  email: string;
  linkedinUrl: string;
  githubUrl?: string;
  certifications: Certification[];
  skillLayers: SkillLayer[];
  additionalSkills: string[];
  oldPortfolioUrl: string;
}

export interface StationMeta {
  id: StationId;
  label: string;
  shortLabel: string;
  code: string;
  themeName: string;
  description: string;
  accentHex: string;
  bgHex: string;
}

export interface LabRoomProps {
  onSelectStation: (station: StationId) => void;
  activeStation: StationId | null;
  projectCounts: Record<StationId, number>;
}

export interface TimerRegisterWidgetProps {
  className?: string;
}

export interface StationViewProps {
  projects: Project[];
  profile: ProfileData;
  onSelectProject?: (project: Project) => void;
  onNavigate?: (destination: NavDestination) => void;
  highlightedProjectId?: string | null;
}
```

---

## 4. Part 2 Replacement Slots (Exact Stub Signatures)

### A. `src/components/LabRoom.tsx`
- **Exports:** both named `export function LabRoom(props: LabRoomProps)` and `export default LabRoom`.
- **Props (`LabRoomProps`):**
  ```ts
  {
    onSelectStation: (station: StationId) => void;
    activeStation: StationId | null;
    projectCounts: Record<StationId, number>;
  }
  ```
- **Current Stub Behavior:** Renders the `.lab-room-grid` architectural hub with an SVG schematic floorplan preview containing 5 keyboard-accessible station nodes plus a responsive 5-card grid (`STA-01`..`STA-05`) showing live `projectCounts`.
- **Part 2 Goal:** Replace with the interactive 2.5D isometric lab room scene while preserving mobile `<768px` swipeable/tappable station cards as a graceful fallback.

### B. `src/components/TimerRegisterWidget.tsx`
- **Exports:** both named `export function TimerRegisterWidget(props: TimerRegisterWidgetProps)` and `export default TimerRegisterWidget`.
- **Props (`TimerRegisterWidgetProps`):**
  ```ts
  {
    className?: string;
  }
  ```
- **Current Stub Behavior:** Mounted inside Engineer View of `SiliconFabView.tsx` for the `16-Bit Multi-Channel Timer Peripheral`. Displays the 5 SCOMP memory-mapped registers (`0x70 CH0_STOPWATCH` .. `0x74 TIMER_STATUS`) with access badges (`R/W`, `R`) and `CLK_10HZ` / `BUS_16B` indicators.
- **Part 2 Goal:** Implement live interactive 10 Hz clock simulation, bit-level `0x70` control (run/pause, clear), `0x71` countdown load & saturation decrement, `0x72` period config, `0x73` latched event auto-clear read, and `0x74` non-destructive status / write-any global reset.

---

## 5. Exact Color Tokens (`tailwind.config.js` & `src/index.css`)

| Station | Token Group | Hex Values |
| :--- | :--- | :--- |
| **Mission Control (`mission-control`)** | `mission.*` / `--mission-*` | bg `#0B0F17`, surface `#111827`, border `#1E293B`, accent `#38BDF8`, text `#F8FAFC`, muted `#94A3B8`, status `#22C55E` |
| **Silicon Fab (`silicon-fab`)** | `silicon.*` / `--silicon-*` | bg `#0B0E14`, surface `#121722`, border `#242C3D`, accent `#D4AF37`, copper `#B87333`, silkscreen `#E2E8F0`, muted `#94A3B8` |
| **Lab Bench (`lab-bench`)** | `bench.*` / `--bench-*` | bg `#0E1113`, surface `#14191D`, border `#262F36`, ch1 `#4ADE80`, ch2 `#FBBF24`, ch3 `#22D3EE`, text `#F1F5F9`, muted `#94A3B8` |
| **Datasheet (`datasheet`)** | `datasheet.*` / `--datasheet-*` | bg `#F4F4F0`, surface `#FFFFFF`, border `#111111`, accent `#FF4F00`, text `#111111`, muted `#525252` |
| **Corkboard (`corkboard`)** | `cork.*` / `--cork-*` | bg `#2A241E`, light `#C8A97E`, peg `#1F1A15`, pegLight `#B59467`, paper `#FAF6EE`, sticky `#FDE68A`, blueprint `#1E3A5F`, accent `#D97706` |

### Utility CSS Classes (`src/index.css`)
- `.cad-dot-grid` — Silicon Fab 1px CAD dot grid
- `.scope-graticule` — Lab Bench oscilloscope graticule grid
- `.cork-texture-dark` / `.cork-texture-light` — Corkboard pegboard textures
- `.telemetry-scanlines` — Mission Control subtle HUD scanlines
- `.lab-room-grid` — Hub blueprint coordinate grid
- `.reticle-corner` — 1px L-bracket corner reticles (customizable via `--reticle-color`)
- `.tabular` — `font-variant-numeric: tabular-nums`
- `.no-scrollbar` — hides scrollbar on horizontal mobile nav rail
- `.theme-light-scroll` — light-mode scrollbar override (applied automatically on `datasheet`)
- `@media (prefers-reduced-motion: reduce)` honored globally

---

## 6. Build & Environment Status

> **Confirmed Passing (Part 1 Complete)**
> - **Node.js:** `v26.15.1` (installed via `winget install OpenJS.NodeJS.LTS`)
> - **npm:** `11.21.3` (140 packages installed; `0 vulnerabilities`)
> - **PowerShell Note:** On Windows hosts where script execution policy blocks `npm.ps1` / `npx.ps1`, invoke `npm.cmd` and `npx.cmd`.
> - **TypeScript Checks (Exit Code 0):**
>   - `npx.cmd tsc --noEmit` — passed (0 errors)
>   - `npx.cmd tsc -p tsconfig.app.json --noEmit` — passed (0 errors)
>   - `tsc -b` (inside `npm.cmd run build`) — passed (0 errors)
> - **Production Build (`npm.cmd run build` — Exit Code 0):**
>   ```text
>   vite v6.4.6 building for production...
>   ✓ 1946 modules transformed.
>   dist/index.html                   1.17 kB │ gzip:   0.62 kB
>   dist/assets/index-VrRVHd69.css   63.40 kB │ gzip:  11.63 kB
>   dist/assets/index-CRWRtAe9.js   526.80 kB │ gzip: 146.56 kB
>   ✓ built in 2.54s
>   ```
>   *(Non-blocking Rollup advisory: main JS chunk is 526.80 kB minified / 146.56 kB gzipped; Part 2 may optionally split chunks via `manualChunks` or lazy-load station views.)*
>
> **Re-running Locally:**
> ```powershell
> cd C:\Users\ompat\.gemini\antigravity\scratch\om-patel-ee-portfolio
> npm.cmd install
> npx.cmd tsc -p tsconfig.app.json --noEmit
> npm.cmd run build
> ```
