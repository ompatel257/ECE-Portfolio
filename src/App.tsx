import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion, type Variants } from 'framer-motion';
import { TopNav } from './components/TopNav';
import { LabRoom, type RoomTransition } from './components/LabRoom';
import { PROFILE } from './data/profile';
import { PROJECTS, STATIONS, getProjectCounts, getProjectsByStation } from './data/projects';
import type { NavDestination, Project, StationId } from './types/portfolio';

/* ------------------------------------------------------------------ */
/* Lazy module loaders + idempotent station preloading                 */
/* ------------------------------------------------------------------ */

const loadMissionControl = () =>
  import('./components/views/MissionControlView').then((m) => ({ default: m.MissionControlView }));
const loadSiliconFab = () =>
  import('./components/views/SiliconFabView').then((m) => ({ default: m.SiliconFabView }));
const loadLabBench = () =>
  import('./components/views/LabBenchView').then((m) => ({ default: m.LabBenchView }));
const loadDatasheet = () =>
  import('./components/views/DatasheetView').then((m) => ({ default: m.DatasheetView }));
const loadCorkboard = () =>
  import('./components/views/CorkboardView').then((m) => ({ default: m.CorkboardView }));
const loadCommandPalette = () =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }));
const loadProjectModal = () =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }));

const MissionControlView = lazy(loadMissionControl);
const SiliconFabView = lazy(loadSiliconFab);
const LabBenchView = lazy(loadLabBench);
const DatasheetView = lazy(loadDatasheet);
const CorkboardView = lazy(loadCorkboard);
const CommandPalette = lazy(loadCommandPalette);
const ProjectModal = lazy(loadProjectModal);

const preloadedDestinations = new Set<NavDestination>();

const STATION_LOADERS: Record<StationId, () => Promise<unknown>> = {
  'mission-control': loadMissionControl,
  'silicon-fab': loadSiliconFab,
  'lab-bench': loadLabBench,
  datasheet: loadDatasheet,
  corkboard: loadCorkboard,
};

export function preloadStation(dest: NavDestination): void {
  if (dest === 'room' || preloadedDestinations.has(dest)) return;
  preloadedDestinations.add(dest);
  // A failed preload is not fatal. Forget it, so the next hover tries again.
  STATION_LOADERS[dest]().catch(() => preloadedDestinations.delete(dest));
}

const VALID_DESTINATIONS: readonly NavDestination[] = [
  'room',
  'mission-control',
  'silicon-fab',
  'lab-bench',
  'datasheet',
  'corkboard',
];

const BODY_BG_BY_DEST: Record<NavDestination, string> = {
  room: '#090D14',
  'mission-control': '#0B0F17',
  'silicon-fab': '#0B0E14',
  'lab-bench': '#0E1113',
  datasheet: '#F4F4F0',
  corkboard: '#2A241E',
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Route {
  active: NavDestination;
  /** Where the visitor just came from. Decides which camera move plays. */
  previous: NavDestination | null;
}

interface ViewTransition {
  fromRoom: boolean;
  reducedMotion: boolean;
}

/*
 * The room sits underneath and owns the camera move (see LabRoom's cameraVariants,
 * which inherit the enter/center/exit labels below). Station views sit on top with
 * their own opaque background and fade in over the moving camera.
 *
 * Only `opacity` and whole `transform` strings are animated. Framer hands those two to
 * the browser's compositor, so the motion keeps running while React mounts the view.
 */
const ROOM_VARIANTS: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.16, ease: 'easeOut' } },
  exit: (transition?: RoomTransition) => ({
    opacity: 0,
    transition: { duration: 0.24, delay: transition?.reducedMotion ? 0 : 0.08, ease: 'easeOut' },
  }),
};

const VIEW_VARIANTS: Variants = {
  enter: ({ fromRoom, reducedMotion }: ViewTransition) =>
    fromRoom && !reducedMotion ? { opacity: 0, transform: 'scale(0.98)' } : { opacity: 0 },
  center: ({ fromRoom, reducedMotion }: ViewTransition) =>
    fromRoom && !reducedMotion
      ? {
          opacity: 1,
          transform: 'scale(1)',
          transition: { duration: 0.24, delay: 0.08, ease: EASE },
          // Drop the transform at rest so fixed and sticky children behave normally.
          transitionEnd: { transform: 'none' },
        }
      : { opacity: 1, transition: { duration: 0.16, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: 'easeOut' } },
};

function parseHashRoute(): { dest: NavDestination; projectId: string | null } {
  if (typeof window === 'undefined') return { dest: 'room', projectId: null };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { dest: 'room', projectId: null };
  const [stationPart, projectPart] = raw.split('/');
  const destCandidate = stationPart.toLowerCase();
  if ((VALID_DESTINATIONS as readonly string[]).includes(destCandidate)) {
    return {
      dest: destCandidate as NavDestination,
      projectId: projectPart ? decodeURIComponent(projectPart) : null,
    };
  }
  return { dest: 'room', projectId: null };
}

function StationFallback({ dest }: { dest: NavDestination }) {
  const bg = BODY_BG_BY_DEST[dest];
  const isLight = dest === 'datasheet';
  return (
    <div
      className="flex min-h-[calc(100vh-3.5rem)] w-full items-center justify-center"
      style={{ backgroundColor: bg }}
      aria-busy="true"
      aria-label="Loading station view"
    >
      <span
        className={`font-mono text-[11px] uppercase tracking-widest ${
          isLight ? 'text-[#525252]' : 'text-slate-400'
        }`}
      >
        Initializing station…
      </span>
    </div>
  );
}

interface RouteFrameProps {
  dest: NavDestination;
  transition: ViewTransition;
  children: ReactNode;
}

/** One route's animated layer. Holds `will-change` only while it is moving. */
function RouteFrame({ dest, transition, children }: RouteFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isRoom = dest === 'room';

  // When the control that had focus leaves with its view, hand focus to the new view.
  // The isConnected check skips StrictMode's rehearsal, when nothing has really left.
  useEffect(() => {
    const node = ref.current;
    return () => {
      if (node?.isConnected) return;
      if (document.activeElement === null || document.activeElement === document.body) {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }
    };
  }, []);

  const promote = () => {
    if (ref.current) ref.current.style.willChange = isRoom ? 'opacity' : 'transform, opacity';
  };
  const release = () => {
    if (ref.current) ref.current.style.willChange = 'auto';
  };

  return (
    <motion.div
      ref={ref}
      custom={transition}
      variants={isRoom ? ROOM_VARIANTS : VIEW_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      onAnimationStart={promote}
      onAnimationComplete={release}
      className={`relative col-start-1 row-start-1 min-h-[calc(100vh-3.5rem)] min-w-0 ${isRoom ? 'z-0' : 'z-10'}`}
      style={{ transformOrigin: '50% 45vh', backgroundColor: BODY_BG_BY_DEST[dest] }}
    >
      {children}
    </motion.div>
  );
}

export function App() {
  const initialHash = useMemo(() => parseHashRoute(), []);
  const [{ active, previous }, setRoute] = useState<Route>(() => ({
    active: initialHash.dest,
    previous: null,
  }));
  const [commandOpen, setCommandOpen] = useState(false);
  const [hasOpenedCommand, setHasOpenedCommand] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(() =>
    initialHash.projectId ? PROJECTS.find((p) => p.id === initialHash.projectId) ?? null : null
  );
  const [hasOpenedModal, setHasOpenedModal] = useState(() => Boolean(initialHash.projectId));
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(
    () => initialHash.projectId
  );

  const reducedMotion = useReducedMotion() ?? false;

  const goTo = useCallback((next: NavDestination) => {
    preloadStation(next);
    setRoute((route) => (route.active === next ? route : { active: next, previous: route.active }));
  }, []);

  const projectCounts = useMemo(() => getProjectCounts(), []);

  const missionProjects = useMemo(() => getProjectsByStation('mission-control'), []);
  const siliconProjects = useMemo(() => getProjectsByStation('silicon-fab'), []);
  const benchProjects = useMemo(() => getProjectsByStation('lab-bench'), []);
  const corkProjects = useMemo(() => getProjectsByStation('corkboard'), []);

  // Sync URL hash -> state (browser back/forward + #<station>/<project-id> deep links)
  useEffect(() => {
    const onHashChange = () => {
      const { dest, projectId } = parseHashRoute();
      goTo(dest);
      if (projectId) {
        const match = PROJECTS.find((p) => p.id === projectId) ?? null;
        if (match) {
          setHighlightedProjectId(match.id);
          setHasOpenedModal(true);
          setSelectedProject(match);
          return;
        }
      }
      setSelectedProject(null);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goTo]);

  // Centralize body scroll lock across all top-level overlays
  useEffect(() => {
    document.body.style.overflow = commandOpen || Boolean(selectedProject) ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [commandOpen, selectedProject]);

  // Global Cmd/Ctrl + K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setHasOpenedCommand(true);
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Keep body background and theme-color aligned with active station. Swapped, never faded:
  // a full-screen colour transition repaints the whole viewport every frame.
  useEffect(() => {
    const bg = BODY_BG_BY_DEST[active];
    document.body.style.backgroundColor = bg;
    document.body.classList.toggle('theme-light-scroll', active === 'datasheet');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', bg);
    }
  }, [active]);

  const handleNavigate = useCallback(
    (dest: NavDestination) => {
      goTo(dest);
      setSelectedProject(null);
      setHighlightedProjectId(null);
      const targetHash = `#${dest}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = dest;
      }
      // Instant, so page scroll never fights the camera move.
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [goTo]
  );

  const handleSelectStation = useCallback(
    (station: StationId) => {
      handleNavigate(station);
    },
    [handleNavigate]
  );

  const handleOpenProject = useCallback((project: Project) => {
    setHasOpenedModal(true);
    setSelectedProject(project);
    setHighlightedProjectId(project.id);
    const targetHash = `#${project.station}/${project.id}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    const targetHash = `#${active}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [active]);

  const handleSelectModalProject = useCallback(
    (project: Project) => {
      goTo(project.station);
      setHasOpenedModal(true);
      setSelectedProject(project);
      setHighlightedProjectId(project.id);
      const targetHash = `#${project.station}/${project.id}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    },
    [goTo]
  );

  const handleOpenCommand = useCallback(() => {
    setHasOpenedCommand(true);
    setCommandOpen(true);
  }, []);

  const handleSelectProjectFromPalette = useCallback(
    (project: Project) => {
      goTo(project.station);
      setHighlightedProjectId(project.id);
      const targetHash = `#${project.station}/${project.id}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      setHasOpenedModal(true);
      setSelectedProject(project);
    },
    [goTo]
  );

  const activeModalStationProjects = useMemo(() => {
    if (!selectedProject) return [];
    switch (selectedProject.station) {
      case 'mission-control':
        return missionProjects;
      case 'silicon-fab':
        return siliconProjects;
      case 'lab-bench':
        return benchProjects;
      case 'corkboard':
        return corkProjects;
      default:
        return PROJECTS;
    }
  }, [selectedProject, missionProjects, siliconProjects, benchProjects, corkProjects]);

  // The skip link must not touch the hash: "#main-content" is not a route and would
  // send the visitor back to the room.
  const handleSkipToContent = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }, []);

  const roomTransition: RoomTransition = { destination: active, reducedMotion };
  const viewTransition: ViewTransition = { fromRoom: previous === 'room', reducedMotion };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex min-h-screen flex-col"
        style={{ backgroundColor: BODY_BG_BY_DEST[active] }}
      >
        {/* Skip-to-content accessibility link */}
        <a
          href="#main-content"
          onClick={handleSkipToContent}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-md focus:bg-[#38BDF8] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#0B0F17] focus:outline-none focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>

        <TopNav
          active={active}
          onNavigate={handleNavigate}
          onOpenCommand={handleOpenCommand}
          onPreloadStation={preloadStation}
          resumeUrl={PROFILE.resumeLocalPath || PROFILE.resumeUrl}
        />

        {/* One grid cell holds both views during a transition, so they overlap instead of stacking. */}
        <main
          id="main-content"
          tabIndex={-1}
          className="grid flex-1 grid-cols-[minmax(0,1fr)] outline-none"
        >
          <AnimatePresence custom={roomTransition}>
            <RouteFrame key={active} dest={active} transition={viewTransition}>
              {active === 'room' && (
                <LabRoom
                  onSelectStation={handleSelectStation}
                  onHoverStation={preloadStation}
                  activeStation={previous === 'room' ? null : previous}
                  projectCounts={projectCounts}
                />
              )}

              {active !== 'room' && (
                <Suspense fallback={<StationFallback dest={active} />}>
                  {active === 'mission-control' && (
                    <MissionControlView
                      projects={missionProjects}
                      profile={PROFILE}
                      onSelectProject={handleOpenProject}
                      onNavigate={handleNavigate}
                      highlightedProjectId={highlightedProjectId}
                    />
                  )}

                  {active === 'silicon-fab' && (
                    <SiliconFabView
                      projects={siliconProjects}
                      profile={PROFILE}
                      onSelectProject={handleOpenProject}
                      onNavigate={handleNavigate}
                      highlightedProjectId={highlightedProjectId}
                    />
                  )}

                  {active === 'lab-bench' && (
                    <LabBenchView
                      projects={benchProjects}
                      profile={PROFILE}
                      onSelectProject={handleOpenProject}
                      onNavigate={handleNavigate}
                      highlightedProjectId={highlightedProjectId}
                    />
                  )}

                  {active === 'datasheet' && (
                    <DatasheetView
                      projects={PROJECTS}
                      profile={PROFILE}
                      onSelectProject={handleOpenProject}
                      onNavigate={handleNavigate}
                      highlightedProjectId={highlightedProjectId}
                    />
                  )}

                  {active === 'corkboard' && (
                    <CorkboardView
                      projects={corkProjects}
                      profile={PROFILE}
                      onSelectProject={handleOpenProject}
                      onNavigate={handleNavigate}
                      highlightedProjectId={highlightedProjectId}
                    />
                  )}
                </Suspense>
              )}
            </RouteFrame>
          </AnimatePresence>
        </main>

        {hasOpenedCommand && (
          <Suspense fallback={null}>
            <CommandPalette
              open={commandOpen}
              onClose={() => setCommandOpen(false)}
              projects={PROJECTS}
              stations={STATIONS}
              profile={PROFILE}
              onNavigate={handleNavigate}
              onSelectProject={handleSelectProjectFromPalette}
            />
          </Suspense>
        )}

        {hasOpenedModal && (
          <Suspense fallback={null}>
            <ProjectModal
              project={selectedProject}
              onClose={handleCloseModal}
              theme={selectedProject?.station}
              stationProjects={activeModalStationProjects}
              onSelectProject={handleSelectModalProject}
              suspendEscape={commandOpen}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
