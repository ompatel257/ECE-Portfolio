import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { TopNav } from './components/TopNav';
import { CommandPalette } from './components/CommandPalette';
import { ProjectModal } from './components/ProjectModal';
import { LabRoom, type RoomTransition } from './components/LabRoom';
import { MissionControlView } from './components/views/MissionControlView';
import { SiliconFabView } from './components/views/SiliconFabView';
import { LabBenchView } from './components/views/LabBenchView';
import { DatasheetView } from './components/views/DatasheetView';
import { CorkboardView } from './components/views/CorkboardView';
import { PROFILE } from './data/profile';
import { PROJECTS, STATIONS, getProjectCounts, getProjectsByStation } from './data/projects';
import type { NavDestination, Project, StationId } from './types/portfolio';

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
 * which inherit the enter/center/exit labels below). Station views sit on top and
 * dissolve in while the camera is still travelling, so there is never a blank frame.
 */
const ROOM_VARIANTS: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: (transition?: RoomTransition) => ({
    opacity: 0,
    transition: transition?.reducedMotion
      ? { duration: 0.2 }
      : { duration: 0.4, delay: 0.4, ease: 'easeOut' },
  }),
};

const VIEW_VARIANTS: Variants = {
  enter: ({ fromRoom, reducedMotion }: ViewTransition) => ({
    opacity: 0,
    scale: fromRoom && !reducedMotion ? 0.96 : 1,
  }),
  center: ({ fromRoom, reducedMotion }: ViewTransition) => ({
    opacity: 1,
    scale: 1,
    transition:
      fromRoom && !reducedMotion
        ? { duration: 0.5, delay: 0.3, ease: EASE }
        : { duration: 0.25, ease: 'easeOut' },
  }),
  exit: (transition?: RoomTransition) => ({
    opacity: 0,
    scale: transition?.destination === 'room' && !transition.reducedMotion ? 0.96 : 1,
    transition: { duration: 0.3, ease: EASE },
  }),
};

function parseHashDestination(): NavDestination {
  if (typeof window === 'undefined') return 'room';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if ((VALID_DESTINATIONS as readonly string[]).includes(raw)) {
    return raw as NavDestination;
  }
  return 'room';
}

export function App() {
  const [{ active, previous }, setRoute] = useState<Route>(() => ({
    active: parseHashDestination(),
    previous: null,
  }));
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);

  const reducedMotion = useReducedMotion() ?? false;

  const goTo = useCallback((next: NavDestination) => {
    setRoute((route) => (route.active === next ? route : { active: next, previous: route.active }));
  }, []);

  const projectCounts = useMemo(() => getProjectCounts(), []);

  const missionProjects = useMemo(() => getProjectsByStation('mission-control'), []);
  const siliconProjects = useMemo(() => getProjectsByStation('silicon-fab'), []);
  const benchProjects = useMemo(() => getProjectsByStation('lab-bench'), []);
  const corkProjects = useMemo(() => getProjectsByStation('corkboard'), []);

  // Sync URL hash -> state (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      goTo(parseHashDestination());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goTo]);

  // Global Cmd/Ctrl + K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Keep body background and theme-color aligned with active station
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

  const handleSelectProjectFromPalette = useCallback(
    (project: Project) => {
      goTo(project.station);
      setHighlightedProjectId(project.id);
      const targetHash = `#${project.station}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = project.station;
      }
      setSelectedProject(project);
    },
    [goTo]
  );

  // The skip link must not touch the hash: "#main-content" is not a route and would
  // send the visitor back to the room.
  const handleSkipToContent = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }, []);

  // When the control that had focus leaves with its view, hand focus to the new view.
  // Deferred one frame because this fires just before the old view is removed.
  const handleExitComplete = useCallback(() => {
    requestAnimationFrame(() => {
      if (document.activeElement === null || document.activeElement === document.body) {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }
    });
  }, []);

  const isRoom = active === 'room';
  const roomTransition: RoomTransition = { destination: active, reducedMotion };
  const viewTransition: ViewTransition = { fromRoom: previous === 'room', reducedMotion };

  return (
    <div
      className="flex min-h-screen flex-col transition-colors duration-700 ease-out"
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
        onOpenCommand={() => setCommandOpen(true)}
        resumeUrl={PROFILE.resumeLocalPath || PROFILE.resumeUrl}
      />

      {/* One grid cell holds both views during a transition, so they overlap instead of stacking. */}
      <main
        id="main-content"
        tabIndex={-1}
        className="grid flex-1 grid-cols-[minmax(0,1fr)] outline-none"
      >
        <AnimatePresence custom={roomTransition} onExitComplete={handleExitComplete}>
          <motion.div
            key={active}
            custom={viewTransition}
            variants={isRoom ? ROOM_VARIANTS : VIEW_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            className={`relative col-start-1 row-start-1 min-h-[calc(100vh-3.5rem)] min-w-0 ${
              isRoom ? 'z-0' : 'z-10'
            }`}
            style={{ transformOrigin: '50% 45vh' }}
          >
            {active === 'room' && (
              <LabRoom
                onSelectStation={handleSelectStation}
                activeStation={previous === 'room' ? null : previous}
                projectCounts={projectCounts}
              />
            )}

            {active === 'mission-control' && (
              <MissionControlView
                projects={missionProjects}
                profile={PROFILE}
                onSelectProject={setSelectedProject}
                onNavigate={handleNavigate}
                highlightedProjectId={highlightedProjectId}
              />
            )}

            {active === 'silicon-fab' && (
              <SiliconFabView
                projects={siliconProjects}
                profile={PROFILE}
                onSelectProject={setSelectedProject}
                onNavigate={handleNavigate}
                highlightedProjectId={highlightedProjectId}
              />
            )}

            {active === 'lab-bench' && (
              <LabBenchView
                projects={benchProjects}
                profile={PROFILE}
                onSelectProject={setSelectedProject}
                onNavigate={handleNavigate}
                highlightedProjectId={highlightedProjectId}
              />
            )}

            {active === 'datasheet' && (
              <DatasheetView
                projects={PROJECTS}
                profile={PROFILE}
                onSelectProject={setSelectedProject}
                onNavigate={handleNavigate}
                highlightedProjectId={highlightedProjectId}
              />
            )}

            {active === 'corkboard' && (
              <CorkboardView
                projects={corkProjects}
                profile={PROFILE}
                onSelectProject={setSelectedProject}
                onNavigate={handleNavigate}
                highlightedProjectId={highlightedProjectId}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={PROJECTS}
        stations={STATIONS}
        profile={PROFILE}
        onNavigate={handleNavigate}
        onSelectProject={handleSelectProjectFromPalette}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        theme={selectedProject?.station}
      />
    </div>
  );
}

export default App;
