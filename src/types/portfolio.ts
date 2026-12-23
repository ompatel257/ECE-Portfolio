export type StationId = 'mission-control' | 'silicon-fab' | 'lab-bench' | 'datasheet' | 'corkboard';

export type NavDestination = 'room' | StationId;

export type ViewMode = 'recruiter' | 'engineer';

export type MediaPresentation = 'photo' | 'schematic';

export interface ProjectImage {
  url: string;
  caption?: string;
  alt: string;
  presentation?: MediaPresentation;
  figLabel?: string;
}

export interface StorySection {
  id: string;
  code: string;
  title: string;
  body: string[];
  bullets?: string[];
  imageIndex?: number;
}

export interface ProjectVideo {
  src?: string;
  youtubeId?: string;
  rotateDeg?: number;
  poster?: string;
  title: string;
  caption: string;
  durationLabel?: string;
  expectedFilePath: string;
}

export interface ProjectFullDossier {
  problemStatement?: string;
  designProcess?: string[];
  verificationAndResults?: string[];
  reflectionFull?: string[];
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
  role?: string;
  tags: string[];
  metrics?: ProjectMetric[];
  recruiterSummary: string;
  engineerDetails: EngineerDetails;
  images: ProjectImage[];
  videos?: ProjectVideo[];
  fullDossier?: ProjectFullDossier;
  storySections?: StorySection[];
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
  fullPortfolioUrl?: string;
  hasCompiledPortfolioPdf?: boolean;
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

export interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  theme?: StationId;
  stationProjects?: Project[];
  onSelectProject?: (project: Project) => void;
  suspendEscape?: boolean;
}

export interface StationViewProps {
  projects: Project[];
  profile: ProfileData;
  onSelectProject?: (project: Project) => void;
  onNavigate?: (destination: NavDestination) => void;
  highlightedProjectId?: string | null;
}
