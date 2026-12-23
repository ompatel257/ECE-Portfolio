import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { STATIONS } from '../data/projects';
import type { LabRoomProps, NavDestination, StationId, StationMeta } from '../types/portfolio';

/**
 * Passed by App.tsx through <AnimatePresence custom={...}>. It reaches the room
 * even after the room has started unmounting, so the camera always knows which
 * station to fly toward, whether the visitor used the room, the nav or Cmd/Ctrl+K.
 */
export interface RoomTransition {
  destination: NavDestination;
  reducedMotion: boolean;
}

/** Adds optional preload & 2-phase zoom hooks without touching types/portfolio.ts. */
export type LabRoomSceneProps = LabRoomProps & {
  /** Called on pointer enter and focus, so App can fetch the station's chunk before the click. */
  onHoverStation?: (station: StationId) => void;
  /** Set during Phase 1 before the destination station mounts, starting the GPU zoom immediately. */
  zoomingTo?: StationId | null;
};

/* ------------------------------------------------------------------ */
/* Projection: 2:1 dimetric. World units -> SVG pixels.                */
/* +x runs down-right, +y runs down-left, +z runs up.                  */
/* ------------------------------------------------------------------ */

type Vec3 = readonly [number, number, number];
type Vec2 = readonly [number, number];

const UNIT = 50;
const UNIT_Z = 58;
const ORIGIN_X = 580;
const ORIGIN_Y = 262;
const VIEW_W = 1260;
const VIEW_H = 890;
const ROOM_X = 13;
const ROOM_Y = 11;
const WALL_H = 4;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_ZOOM_IN: [number, number, number, number] = [0.32, 0, 0.2, 1];

const round = (n: number) => Math.round(n * 100) / 100;

function project([x, y, z]: Vec3): Vec2 {
  return [
    round(ORIGIN_X + (x - y) * UNIT),
    round(ORIGIN_Y + ((x + y) * UNIT) / 2 - z * UNIT_Z),
  ];
}

const poly = (...points: Vec3[]) => points.map((p) => project(p).join(',')).join(' ');

const line = (...points: Vec3[]) =>
  points.map((p, i) => `${i === 0 ? 'M' : 'L'}${project(p).join(' ')}`).join(' ');

/** SVG matrix placing flat artwork (50 local units = 1 world unit) on any plane. */
function plane(origin: Vec3, u: Vec3, v: Vec3): string {
  const [ox, oy] = project(origin);
  const dir = ([x, y, z]: Vec3): Vec2 => [
    ((x - y) * UNIT) / 50,
    (((x + y) * UNIT) / 2 - z * UNIT_Z) / 50,
  ];
  const [a, b] = dir(u);
  const [c, d] = dir(v);
  return `matrix(${a} ${b} ${c} ${d} ${ox} ${oy})`;
}

const onTop = (x: number, y: number, z: number) => plane([x, y, z], [1, 0, 0], [0, 1, 0]);
/** Face looking toward +y. Origin is its top-left corner as seen by the viewer. */
const onFront = (x: number, y: number, z: number) => plane([x, y, z], [1, 0, 0], [0, 0, -1]);
/** Face looking toward +x. Origin is its top-left corner as seen by the viewer. */
const onSide = (x: number, y: number, z: number) => plane([x, y, z], [0, -1, 0], [0, 0, -1]);

/* ------------------------------------------------------------------ */
/* Station definitions                                                 */
/* ------------------------------------------------------------------ */

type Extent = readonly [x: number, y: number, z: number, w: number, d: number, h: number];

interface StationScene {
  id: StationId;
  code: string;
  fallbackLabel: string;
  accent: string;
  focal: Vec3;
  zoom: number;
  extents: readonly Extent[];
  layer: number;
  hud: 'above' | 'below';
  /** Route of the floor trace that links the hub to this station. */
  trace: readonly Vec3[];
  /** Artwork that rises past the hit target, such as the task lamp. */
  overhang?: Extent;
}

const SCENES: readonly StationScene[] = [
  {
    id: 'mission-control',
    code: 'STA-01',
    fallbackLabel: 'Mission Control',
    accent: '#38BDF8',
    focal: [1, 5.6, 2.3],
    zoom: 1.55,
    extents: [
      [0.4, 3.3, 0, 2.2, 4.8, 1.35],
      [0.8, 3.5, 1.35, 0.3, 4.3, 1.65],
      [2.7, 4.5, 0, 0.9, 0.9, 0.85],
    ],
    layer: 2,
    hud: 'above',
    trace: [
      [5.3, 4.3, 0],
      [4.4, 4.3, 0],
      [4.1, 4, 0],
      [2.6, 4, 0],
    ],
  },
  {
    id: 'silicon-fab',
    code: 'STA-02',
    fallbackLabel: 'Silicon Fab',
    accent: '#D4AF37',
    focal: [5.5, 8.8, 1.4],
    zoom: 1.55,
    extents: [
      [3.75, 7.5, 0, 4.3, 2.4, 1.35],
      [4.05, 7.6, 1.3, 2.1, 0.7, 1],
    ],
    layer: 4,
    hud: 'above',
    trace: [
      [6, 5, 0],
      [6, 7.5, 0],
    ],
  },
  {
    id: 'lab-bench',
    code: 'STA-03',
    fallbackLabel: 'Lab Bench',
    accent: '#4ADE80',
    focal: [8.2, 1.8, 1.95],
    zoom: 1.55,
    extents: [
      [6.9, 0.7, 0, 4.7, 2.1, 1.35],
      [7.3, 1, 1.3, 3.5, 0.8, 1.25],
    ],
    layer: 2,
    hud: 'above',
    trace: [
      [6.5, 3.6, 0],
      [6.5, 3.4, 0],
      [7.1, 2.8, 0],
    ],
  },
  {
    id: 'datasheet',
    code: 'STA-04',
    fallbackLabel: 'Datasheet',
    accent: '#FF4F00',
    focal: [10.7, 6.7, 1.65],
    zoom: 1.55,
    extents: [
      [9.25, 5.35, 0, 3.5, 2.7, 1.15],
      [9.25, 5.35, 1.15, 3.5, 0.1, 1.05],
    ],
    layer: 3,
    hud: 'above',
    trace: [
      [6.9, 4.3, 0],
      [7.3, 4.3, 0],
      [8.1, 5.1, 0],
      [8.1, 5.9, 0],
      [8.6, 6.4, 0],
      [9.5, 6.4, 0],
    ],
    overhang: [9.5, 5.5, 2.15, 1.2, 0.6, 1.5],
  },
  {
    id: 'corkboard',
    code: 'STA-05',
    fallbackLabel: 'Corkboard',
    accent: '#D97706',
    focal: [3.7, 0.1, 2.6],
    zoom: 1.55,
    extents: [[1.5, 0, 1.5, 4.4, 0.12, 2.2]],
    layer: 1,
    hud: 'below',
    trace: [
      [5.6, 3.6, 0],
      [5.6, 3.3, 0],
      [4.6, 2.3, 0],
      [4.6, 0.85, 0],
    ],
  },
];

const META_BY_ID: ReadonlyMap<StationId, StationMeta> = new Map(
  Object.values(STATIONS).map((meta): [StationId, StationMeta] => [meta.id, meta])
);

const labelFor = (scene: StationScene) => META_BY_ID.get(scene.id)?.label ?? scene.fallbackLabel;
const codeFor = (scene: StationScene) => META_BY_ID.get(scene.id)?.code ?? scene.code;
const countText = (count: number) => `${count} ${count === 1 ? 'project' : 'projects'}`;

interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Outline {
  points: string;
  /** Bounds of the hit target. Anchors the HUD. */
  box: Crop;
  /** Bounds of the station's GPU layer. Larger, because paint containment clips anything outside it. */
  crop: Crop;
}

/** Convex hull of projected volumes, in drawing order. */
function hullOf(extents: readonly Extent[]): Vec2[] {
  const pts: Vec2[] = extents
    .flatMap(([x, y, z, w, d, h]) =>
      [0, 1].flatMap((i) =>
        [0, 1].flatMap((j) => [0, 1].map((k) => project([x + i * w, y + j * d, z + k * h])))
      )
    )
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const cross = (o: Vec2, a: Vec2, b: Vec2) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

  const half = (source: readonly Vec2[]) => {
    const chain: Vec2[] = [];
    for (const p of source) {
      for (;;) {
        const b = chain[chain.length - 1];
        const a = chain[chain.length - 2];
        if (!a || !b || cross(a, b, p) > 0) break;
        chain.pop();
      }
      chain.push(p);
    }
    return chain.slice(0, -1);
  };

  return [...half(pts), ...half([...pts].reverse())];
}

function boundsOf(points: readonly Vec2[], pad: number): Crop {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}

const OUTLINES: ReadonlyMap<StationId, Outline> = new Map(
  SCENES.map((scene): [StationId, Outline] => {
    const hull = hullOf(scene.extents);
    return [
      scene.id,
      {
        points: hull.map((p) => p.join(',')).join(' '),
        box: boundsOf(hull, 30),
        crop: boundsOf(scene.overhang ? [...hull, ...hullOf([scene.overhang])] : hull, 30),
      },
    ];
  })
);

const FULL_VIEW: Crop = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
const EMPTY_OUTLINE: Outline = { points: '', box: FULL_VIEW, crop: FULL_VIEW };
const outlineFor = (id: StationId) => OUTLINES.get(id) ?? EMPTY_OUTLINE;

const viewBoxOf = ({ x, y, w, h }: Crop) => `${x} ${y} ${w} ${h}`;

/** Places one crop inside another as percentages, so layers scale with the stage. */
const placeIn = (inner: Crop, outer: Crop): CSSProperties => ({
  left: `${((inner.x - outer.x) / outer.w) * 100}%`,
  top: `${((inner.y - outer.y) / outer.h) * 100}%`,
  width: `${(inner.w / outer.w) * 100}%`,
  height: `${(inner.h / outer.h) * 100}%`,
});

const pctX = (n: number) => `${round((n / VIEW_W) * 100)}%`;
const pctY = (n: number) => `${round((n / VIEW_H) * 100)}%`;

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/*                                                                     */
/* The pose is one `transform` string in px. Both details matter:      */
/* Framer only hands `transform` and `opacity` to the browser's own    */
/* animation engine (x / y / scale run in JS every frame), and         */
/* Chromium will not composite transform keyframes that contain %.     */
/* ------------------------------------------------------------------ */

const STAGE_RATIO = VIEW_W / VIEW_H;
const CAMERA_SECONDS = 0.24;
const CAMERA_HOME = 'translate3d(0px, 0px, 0px) scale(1)';
const CAMERA_ARRIVING = 'translate3d(0px, 0px, 0px) scale(0.98)';

/** Same arithmetic as the stage's CSS width, for the first render before it exists. */
function estimateStageWidth(): number {
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return Math.min(document.documentElement.clientWidth, (window.innerHeight - 5 * rem) * STAGE_RATIO);
}

function cameraAt(id: NavDestination | null | undefined, stageWidth: number): string {
  const scene = SCENES.find((s) => s.id === id);
  if (!scene) return CAMERA_HOME;
  const [fx, fy] = project(scene.focal);
  const pxPerUnit = (stageWidth / VIEW_W) * scene.zoom;
  const x = round((VIEW_W / 2 - fx) * pxPerUnit);
  const y = round((VIEW_H / 2 - fy) * pxPerUnit);
  return `translate3d(${x}px, ${y}px, 0px) scale(${scene.zoom})`;
}

/* ------------------------------------------------------------------ */
/* Solid primitives                                                    */
/* ------------------------------------------------------------------ */

interface Shade {
  top: string;
  front: string;
  side: string;
}

const STEEL: Shade = { top: '#3A4658', front: '#232D3C', side: '#1A222E' };
const DARK: Shade = { top: '#28313F', front: '#19202B', side: '#121821' };
const CASE: Shade = { top: '#66727F', front: '#414C58', side: '#2E3741' };
const WOOD: Shade = { top: '#8C7354', front: '#6B563D', side: '#503F2C' };

function Box({ at, size, shade }: { at: Vec3; size: Vec3; shade: Shade }) {
  const [x, y, z] = at;
  const [w, d, h] = size;
  const X = x + w;
  const Y = y + d;
  const Z = z + h;
  return (
    <g strokeWidth={0.6} strokeLinejoin="round">
      <polygon points={poly([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z])} fill={shade.front} stroke={shade.front} />
      <polygon points={poly([X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z])} fill={shade.side} stroke={shade.side} />
      <polygon points={poly([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={shade.top} stroke={shade.top} />
    </g>
  );
}

function Cylinder({ at, r, h, shade }: { at: Vec3; r: number; h: number; shade: Shade }) {
  const [cx, base] = project(at);
  const top = base - h * UNIT_Z;
  const rx = round(r * UNIT * Math.SQRT2);
  const ry = round(rx / 2);
  return (
    <g>
      <path d={`M${cx - rx} ${top}V${base}A${rx} ${ry} 0 0 0 ${cx + rx} ${base}V${top}Z`} fill={shade.front} />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={shade.top} />
    </g>
  );
}

/** Loose cable between two world points. Positive lift arches up, negative droops. */
function Wire({ from, to, lift, color, width = 1.6 }: { from: Vec3; to: Vec3; lift: number; color: string; width?: number }) {
  const [ax, ay] = project(from);
  const [bx, by] = project(to);
  return (
    <path
      d={`M${ax} ${ay}C${ax} ${ay - lift} ${bx} ${by - lift} ${bx} ${by}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

function ContactShadow({ x, y, w, d }: { x: number; y: number; w: number; d: number }) {
  const g = 0.22;
  return (
    <polygon
      points={poly([x - g, y - g, 0], [x + w + g, y - g, 0], [x + w + g, y + d + g, 0], [x - g, y + d + g, 0])}
      fill="#04070C"
      opacity={0.55}
    />
  );
}

const MONO: CSSProperties = { fontFamily: '"JetBrains Mono", ui-monospace, monospace' };

/* ------------------------------------------------------------------ */
/* STA-01 Mission Control                                              */
/* ------------------------------------------------------------------ */

function Monitor({ y, children }: { y: number; children: ReactNode }) {
  const width = 2;
  const mid = y + width / 2;
  return (
    <g>
      <Box at={[0.75, mid - 0.35, 1.35]} size={[0.5, 0.7, 0.04]} shade={STEEL} />
      <Box at={[0.88, mid - 0.09, 1.39]} size={[0.1, 0.18, 0.4]} shade={STEEL} />
      <Box at={[0.95, y, 1.7]} size={[0.1, width, 1.28]} shade={{ top: '#3B4759', front: '#1B2431', side: '#0A0F17' }} />
      <g transform={onSide(1.055, y + width - 0.07, 2.91)}>
        <rect width={93} height={57} fill="#071827" />
        {children}
      </g>
    </g>
  );
}

const MissionArt = memo(function MissionArt() {
  return (
    <>
      <Box at={[0.5, 3.4, 0]} size={[0.1, 4.6, 1.25]} shade={DARK} />
      <Box at={[0.6, 3.4, 0]} size={[1.8, 1.15, 1.25]} shade={DARK} />
      <g transform={onSide(2.41, 4.55, 1.2)} fill="none" stroke="#33405A" strokeWidth={0.9}>
        <rect x={4} y={3} width={49} height={15} />
        <rect x={4} y={21} width={49} height={15} />
        <rect x={4} y={39} width={49} height={18} />
        <path d="M23 8h11M23 26h11M23 45h11" stroke="#64748B" strokeWidth={1.6} />
      </g>
      <Box at={[0.6, 7.88, 0]} size={[1.8, 0.12, 1.25]} shade={DARK} />
      <Box at={[0.45, 3.35, 1.25]} size={[2.1, 4.7, 0.1]} shade={STEEL} />

      {/* Screen light spilling onto the desk */}
      <polygon points={poly([1.1, 3.6, 1.355], [2.5, 3.4, 1.355], [2.5, 8, 1.355], [1.1, 7.8, 1.355])} fill="url(#lab-cyan-spill)" />

      <Monitor y={3.55}>
        <g style={MONO} fontSize={5.6} fill="#7DD3FC">
          <rect width={93} height={7} fill="#0F2C44" />
          <text x={4} y={16}>$ link status</text>
          <text x={4} y={24} fill="#86EFAC">uplink ok</text>
          <text x={4} y={32}>$ pkt 0x3F2A</text>
          <text x={4} y={40} fill="#94A3B8">crc pass</text>
          <text x={4} y={49}>$</text>
        </g>
      </Monitor>
      <Monitor y={5.7}>
        <g fill="none" strokeWidth={0.6}>
          <path d="M0 14H93M0 28H93M0 42H93M18 0V57M36 0V57M54 0V57M72 0V57" stroke="#12344E" />
          <path d="M4 50C24 49 40 40 56 24S80 10 91 9" stroke="#38BDF8" strokeWidth={1.8} />
          <path d="M4 50C22 50 44 46 60 36S82 26 91 25" stroke="#38BDF8" strokeOpacity={0.45} strokeDasharray="3 2.4" strokeWidth={1} />
        </g>
        <circle cx={56} cy={24} r={2.8} fill="#4F8FB0" />
        <g style={MONO} fontSize={5.4} fill="#BAE6FD">
          <text x={5} y={10}>ALT 128.4</text>
          <text x={5} y={18}>VEL 2.31</text>
        </g>
        <rect x={70} y={46} width={18} height={6} rx={1} fill="#22C55E" opacity={0.85} />
      </Monitor>

      <g transform={onTop(1.6, 5.05, 1.36)}>
        <rect width={24} height={82} rx={2.5} fill="#121923" stroke="#4B5A70" strokeWidth={0.8} />
        <path d="M6 5V77M12 5V77M18 5V60" stroke="#4B5A70" strokeWidth={3} strokeDasharray="3.6 1.4" />
      </g>
      <g transform={onTop(1.78, 4.5, 1.36)}>
        <rect width={13} height={9} rx={4} fill="#0D131B" stroke="#4B5A70" strokeWidth={0.8} />
      </g>

      {/* Model rocket */}
      <g transform={`translate(${project([1.8, 7.55, 1.35]).join(' ')})`}>
        <ellipse rx={13} ry={6.5} fill="#121923" />
        <path d="M-6 -7L-12 0L-6 -3ZM6 -7L12 0L6 -3Z" fill="#38BDF8" />
        <path d="M-6 -3V-36C-6 -46 -2 -53 0 -57C2 -53 6 -46 6 -36V-3Z" fill="#CBD5E1" />
        <path d="M0 -57C2 -53 6 -46 6 -36V-3H1Z" fill="#94A3B8" />
        <path d="M-6 -30H6V-25H-6Z" fill="#0EA5E9" />
      </g>

      {/* Stool */}
      <Cylinder at={[3.15, 4.95, 0]} r={0.36} h={0.05} shade={DARK} />
      <Cylinder at={[3.15, 4.95, 0.05]} r={0.06} h={0.6} shade={STEEL} />
      <Cylinder at={[3.15, 4.95, 0.65]} r={0.36} h={0.12} shade={{ top: '#31506A', front: '#1D3347', side: '#1D3347' }} />
    </>
  );
});

/* ------------------------------------------------------------------ */
/* STA-02 Silicon Fab                                                  */
/* ------------------------------------------------------------------ */

const PCB_TRACES = [
  'M41 27H30L22 19H6',
  'M41 32H24L18 38H6',
  'M41 37H32L20 49V64',
  'M66 27H76L84 19V6',
  'M66 32H102',
  'M66 37H80L92 49H102',
  'M47 22V14L41 8V5',
  'M53 22V5',
  'M59 22V16L68 7V5',
  'M47 47V56L40 63V66',
  'M53 47V66',
  'M59 47V54L72 64H88',
];

/** Lit copies of alternate traces, trimmed clear of the chip and vias they sit above. */
const PCB_PULSES = 'M36 27H30L22 19H9M35 37H32L20 49V61M70 32H99M47 17V14L41 8M59 17V16L68 7M53 50V63';

const PCB_VIAS: readonly Vec2[] = [
  [6, 19], [6, 38], [20, 64], [84, 6], [102, 32], [102, 49], [41, 5], [53, 5], [68, 5], [40, 66], [53, 66], [88, 64],
];

const SiliconArt = memo(function SiliconArt() {
  return (
    <>
      {/* Frame and lower shelf */}
      <Box at={[3.9, 7.65, 0]} size={[0.14, 0.14, 1.2]} shade={STEEL} />
      <Box at={[7.75, 7.65, 0]} size={[0.14, 0.14, 1.2]} shade={STEEL} />
      <Box at={[3.9, 7.65, 0.28]} size={[4, 2.05, 0.06]} shade={DARK} />
      <Box at={[4.25, 8.1, 0.34]} size={[1, 1.2, 0.5]} shade={{ top: '#4A3B22', front: '#35291A', side: '#271E13' }} />
      <Box at={[5.55, 8.3, 0.34]} size={[0.8, 1, 0.36]} shade={STEEL} />
      <Box at={[6.65, 8.1, 0.34]} size={[0.9, 1.2, 0.6]} shade={DARK} />
      <Box at={[3.9, 9.6, 0]} size={[0.14, 0.14, 1.2]} shade={STEEL} />
      <Box at={[7.75, 9.6, 0]} size={[0.14, 0.14, 1.2]} shade={STEEL} />
      <Box at={[3.8, 7.55, 1.2]} size={[4.2, 2.3, 0.1]} shade={{ top: '#343B4C', front: '#7A6428', side: '#5A4A1E' }} />

      {/* Soldering station */}
      <Box at={[4.1, 7.65, 1.3]} size={[1, 0.5, 0.58]} shade={STEEL} />
      <g transform={onFront(4.1, 8.155, 1.88)}>
        <rect x={5} y={5} width={27} height={13} rx={1} fill="#120D05" />
        <text x={8} y={15} fontSize={9.5} fontWeight={700} fill="#FBBF24" style={MONO}>350</text>
        <circle cx={41} cy={12} r={4.4} fill="#0D131B" stroke="#8592A6" strokeWidth={0.8} />
      </g>

      {/* Inspection microscope */}
      <Box at={[6.6, 7.65, 1.3]} size={[0.65, 0.55, 0.06]} shade={CASE} />
      <Box at={[6.85, 7.68, 1.36]} size={[0.13, 0.13, 0.85]} shade={STEEL} />
      <Cylinder at={[6.92, 8.02, 1.62]} r={0.09} h={0.3} shade={{ top: '#1A222E', front: '#0F151D', side: '#0F151D' }} />
      <Box at={[6.78, 7.68, 1.9]} size={[0.28, 0.5, 0.2]} shade={CASE} />
      <Cylinder at={[6.92, 7.82, 2.1]} r={0.08} h={0.2} shade={STEEL} />

      {/* Obsidian PCB */}
      <Box at={[4.1, 8.35, 1.31]} size={[2.16, 1.4, 0.08]} shade={{ top: '#0B0E14', front: '#B87333', side: '#7D4E22' }} />
      <g transform={onTop(4.1, 8.35, 1.392)} fill="none">
        <rect x={2} y={2} width={104} height={66} stroke="#4C3F1D" strokeWidth={0.7} />
        <g stroke="#B87333" strokeWidth={1.5} strokeLinejoin="round">
          {PCB_TRACES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill="#0B0E14" stroke="#D4AF37" strokeWidth={1.3}>
          {PCB_VIAS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2} />
          ))}
        </g>
        <path d="M39 26.5H69M39 32H69M39 37.5H69M39 43H69M46 20V50M51 20V50M57 20V50M62 20V50" stroke="#D4AF37" strokeWidth={2.2} />
        <g fill="#C9CED6">
          <rect x={27} y={56} width={8} height={4} />
          <rect x={74} y={52} width={4} height={8} />
          <rect x={90} y={24} width={8} height={4} />
          <rect x={28} y={8} width={8} height={4} />
        </g>
      </g>
      <Box at={[4.94, 8.81, 1.395]} size={[0.5, 0.48, 0.12]} shade={{ top: '#2B3344', front: '#171D28', side: '#10151D' }} />
      <g transform={onTop(4.94, 8.81, 1.517)}>
        <circle cx={4} cy={20} r={1.5} fill="#8290A6" />
        <path d="M7 8H19M7 12H15" stroke="#AEB9CA" strokeWidth={1.4} />
      </g>

      {/* FPGA development board */}
      <Box at={[6.5, 8.35, 1.31]} size={[1.3, 1.4, 0.07]} shade={{ top: '#12382F', front: '#0C2720', side: '#081C17' }} />
      <g transform={onTop(6.5, 8.35, 1.382)}>
        <rect x={3} y={3} width={59} height={6} fill="#0A0D12" />
        <path d="M5 6H60" stroke="#D4AF37" strokeWidth={2} strokeDasharray="1.6 1.8" />
        <rect x={5} y={14} width={29} height={12} fill="#120808" />
        <text x={7} y={23.6} fontSize={9.6} fontWeight={700} fill="#F87171" style={MONO}>0070</text>
        <path d="M6 64H60" stroke="#E2E8F0" strokeWidth={5} strokeDasharray="2.6 3" />
        <g fill="#7F1D1D">
          <rect x={6} y={53} width={3} height={3} />
          <rect x={12} y={53} width={3} height={3} />
          <rect x={18} y={53} width={3} height={3} />
        </g>
        <circle cx={52} cy={19} r={3} fill="#2F7A50" />
      </g>
      <Box at={[6.97, 8.9, 1.385]} size={[0.44, 0.44, 0.08]} shade={{ top: '#3C4656', front: '#1A212C', side: '#12171F' }} />
      <Wire from={[6.5, 8.9, 1.36]} to={[6.26, 9, 1.4]} lift={12} color="#475569" width={2.4} />
    </>
  );
});

/* ------------------------------------------------------------------ */
/* STA-03 Lab Bench                                                    */
/* ------------------------------------------------------------------ */

const SCOPE_SCREEN = { x: 7.46, y: 1.8, z: 2.42, w: 1.16, h: 0.94 } as const;

const LabBenchArt = memo(function LabBenchArt() {
  return (
    <>
      <Box at={[7, 0.8, 0]} size={[4.5, 0.1, 1.2]} shade={DARK} />
      <Box at={[7.05, 0.9, 0]} size={[0.12, 1.7, 1.2]} shade={STEEL} />
      <Box at={[10, 0.9, 0]} size={[1.4, 1.7, 1.2]} shade={DARK} />
      <g transform={onFront(10, 2.605, 1.16)} fill="none" stroke="#3A475B" strokeWidth={0.9}>
        <rect x={4} y={3} width={62} height={14} />
        <rect x={4} y={20} width={62} height={14} />
        <rect x={4} y={37} width={62} height={17} />
        <path d="M29 9H41M29 26H41M29 45H41" stroke="#7B8BA3" strokeWidth={1.6} />
      </g>
      <Box at={[6.95, 0.75, 1.2]} size={[4.6, 2, 0.1]} shade={{ top: '#46535F', front: '#2B353E', side: '#20282F' }} />
      <polygon points={poly([7.35, 1.85, 1.305], [9.2, 1.85, 1.305], [9, 2.7, 1.305], [7.1, 2.7, 1.305])} fill="url(#lab-green-spill)" />

      {/* Oscilloscope */}
      <Box at={[7.35, 1, 1.32]} size={[1.9, 0.8, 1.2]} shade={CASE} />
      <g transform={onFront(7.35, 1.805, 2.52)}>
        <rect x={3} y={3} width={64} height={52} rx={2} fill="#0B1013" />
        <rect x={5.5} y={5} width={58} height={47} fill="#06140D" />
        <path d="M5.5 22C10 6 15 6 20 22S30 38 34.5 22S44 6 49 22S59 38 63.5 22" fill="none" stroke="#4ADE80" strokeWidth={1.5} />
        <path d="M5.5 38C15 30 25 30 34.5 38S54 46 63.5 38" fill="none" stroke="#FBBF24" strokeWidth={1.2} />
        <g fill="#1A2129" stroke="#96A2B0" strokeWidth={0.9}>
          <circle cx={75} cy={11} r={4} />
          <circle cx={87} cy={11} r={4} />
          <circle cx={75} cy={24} r={4} />
          <circle cx={87} cy={24} r={4} />
        </g>
        <path d="M71 34H91M71 39H91" stroke="#96A2B0" strokeWidth={2.4} strokeDasharray="4 1.4" />
        <circle cx={75} cy={50} r={3.6} fill="#0B1013" stroke="#4ADE80" strokeWidth={1.4} />
        <circle cx={87} cy={50} r={3.6} fill="#0B1013" stroke="#FBBF24" strokeWidth={1.4} />
      </g>

      {/* Bench power supply */}
      <Box at={[9.65, 1.05, 1.32]} size={[1.15, 0.75, 0.82]} shade={STEEL} />
      <g transform={onFront(9.65, 1.805, 2.14)}>
        <rect x={4} y={4} width={34} height={16} rx={1} fill="#060A0D" />
        <text x={6} y={11} fontSize={6.6} fontWeight={700} fill="#4ADE80" style={MONO}>5.00 V</text>
        <text x={6} y={18} fontSize={6.6} fontWeight={700} fill="#FBBF24" style={MONO}>0.42 A</text>
        <circle cx={48} cy={12} r={5} fill="#0D131B" stroke="#8C9AAF" strokeWidth={0.9} />
        <circle cx={12} cy={31} r={3} fill="#EF4444" />
        <circle cx={24} cy={31} r={3} fill="#0A0D12" stroke="#8C9AAF" strokeWidth={0.8} />
        <circle cx={48} cy={31} r={3} fill="#22D3EE" opacity={0.85} />
      </g>

      {/* Microcontroller breadboard */}
      <Box at={[9.15, 2.08, 1.31]} size={[1.75, 0.56, 0.08]} shade={{ top: '#DADFDC', front: '#A5ACA9', side: '#838A88' }} />
      <g transform={onTop(9.15, 2.08, 1.392)}>
        <path d="M4 5H84M4 9H84M4 19H84M4 23H84" stroke="#8D9693" strokeWidth={1.4} strokeDasharray="1.4 2.2" />
        <path d="M3 2.2H85" stroke="#EF4444" strokeWidth={0.8} />
        <path d="M3 25.8H85" stroke="#3B82F6" strokeWidth={0.8} />
      </g>
      <Box at={[9.65, 2.22, 1.395]} size={[0.62, 0.26, 0.07]} shade={{ top: '#0E7490', front: '#0A4F63', side: '#083D4D' }} />
      <g transform={onTop(9.65, 2.22, 1.467)}>
        <rect x={9} y={3} width={8} height={7} fill="#0A0D12" />
        <circle cx={25} cy={6} r={2} fill="#8A7A3A" />
      </g>
      <Wire from={[10.35, 2.25, 1.4]} to={[10.7, 2.5, 1.4]} lift={13} color="#FBBF24" />
      <Wire from={[10.3, 2.45, 1.4]} to={[10.6, 2.2, 1.4]} lift={16} color="#4ADE80" />
      <Wire from={[9.3, 2.45, 1.4]} to={[9.7, 2.4, 1.44]} lift={11} color="#22D3EE" />

      {/* Leads */}
      <Wire from={[9.89, 1.81, 1.6]} to={[10.45, 2.13, 1.4]} lift={-16} color="#EF4444" />
      <Wire from={[10.13, 1.81, 1.6]} to={[10.55, 2.15, 1.4]} lift={-12} color="#0A0D12" />
      <Wire from={[8.85, 1.81, 1.6]} to={[9.25, 2.35, 1.42]} lift={-18} color="#86EFAC" />
    </>
  );
});

const SCOPE_W = 290;
const SCOPE_H = 272;
/** 60 Hz cadence. The slack keeps a 60 Hz display from missing every other frame. */
const SCOPE_FRAME_MS = 1000 / 60 - 2;

interface ScopeTrace {
  color: string;
  wavelength: number;
  /** Canvas px per second. */
  speed: number;
  path: Path2D;
}

/** A sine one wavelength longer than the screen. Sliding it left animates the phase with no maths per frame. */
function scopeTrace(color: string, mid: number, amp: number, cycles: number, speed: number): ScopeTrace {
  const wavelength = SCOPE_W / cycles;
  const path = new Path2D();
  for (let x = 0; x <= SCOPE_W + wavelength + 4; x += 4) {
    const y = SCOPE_H * (mid + Math.sin((x / wavelength) * Math.PI * 2) * amp);
    if (x === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  return { color, wavelength, speed, path };
}

/** Dark screen and 8x6 graticule, drawn once and then copied. */
function scopeBackdrop(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SCOPE_W;
  canvas.height = SCOPE_H;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return canvas;
  ctx.fillStyle = '#06140D';
  ctx.fillRect(0, 0, SCOPE_W, SCOPE_H);
  ctx.strokeStyle = '#1B4030';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 1; i < 8; i += 1) {
    ctx.moveTo((SCOPE_W / 8) * i, 0);
    ctx.lineTo((SCOPE_W / 8) * i, SCOPE_H);
  }
  for (let i = 1; i < 6; i += 1) {
    ctx.moveTo(0, (SCOPE_H / 6) * i);
    ctx.lineTo(SCOPE_W, (SCOPE_H / 6) * i);
  }
  ctx.stroke();
  return canvas;
}

const SCOPE_ORIGIN = project([SCOPE_SCREEN.x, SCOPE_SCREEN.y + 0.005, SCOPE_SCREEN.z]);
const SCOPE_CROP: Crop = {
  x: SCOPE_ORIGIN[0],
  y: SCOPE_ORIGIN[1],
  w: SCOPE_SCREEN.w * UNIT,
  h: SCOPE_SCREEN.h * UNIT_Z,
};

/**
 * Live scope trace, skewed onto the instrument's front face with CSS.
 * The loop stops as soon as the room starts leaving or the tab is hidden.
 */
const ScopeCanvas = memo(function ScopeCanvas({ still, running, within }: { still: boolean; running: boolean; within: Crop }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d', { alpha: false });
    if (!ctx || !running) return undefined;

    const backdrop = scopeBackdrop();
    const traces = [
      scopeTrace('#FBBF24', 0.72, 0.13, 1.5, 52),
      scopeTrace('#4ADE80', 0.36, 0.23, 2.5, 63),
    ];
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';

    const draw = (ms: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(backdrop, 0, 0);
      for (const trace of traces) {
        ctx.setTransform(1, 0, 0, 1, -(((ms / 1000) * trace.speed) % trace.wavelength), 0);
        ctx.strokeStyle = trace.color;
        ctx.stroke(trace.path);
      }
    };

    if (still) {
      draw(0);
      return undefined;
    }

    let frame = 0;
    let last = Number.NEGATIVE_INFINITY;
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      if (ms - last < SCOPE_FRAME_MS) return;
      last = ms;
      draw(ms);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [still, running]);

  return (
    <canvas
      ref={ref}
      width={SCOPE_W}
      height={SCOPE_H}
      aria-hidden="true"
      className="absolute"
      style={{ ...placeIn(SCOPE_CROP, within), transformOrigin: '0 0', transform: 'skewY(26.565deg)' }}
    />
  );
});

/* ------------------------------------------------------------------ */
/* STA-04 Datasheet                                                    */
/* ------------------------------------------------------------------ */

const BOARD = { x: 9.25, X: 12.75, y: 5.35, Y: 8.05, zBack: 2.15, zFront: 1.15 } as const;
const BOARD_LEN = Math.hypot(BOARD.Y - BOARD.y, BOARD.zBack - BOARD.zFront);
const BOARD_PLANE = plane(
  [BOARD.x, BOARD.y, BOARD.zBack],
  [1, 0, 0],
  [0, (BOARD.Y - BOARD.y) / BOARD_LEN, (BOARD.zFront - BOARD.zBack) / BOARD_LEN]
);

const DatasheetArt = memo(function DatasheetArt() {
  const { x, X, y, Y, zBack, zFront } = BOARD;
  const t = 0.09;
  const lampFoot = project([9.5, 5.5, 2.15]);
  const lampElbow = project([9.5, 5.5, 3.35]);
  const lampHead = project([10.5, 5.9, 3.45]);
  return (
    <>
      {[9.45, 12.4].map((lx) => (
        <g key={lx}>
          <Box at={[lx, 5.5, 0]} size={[0.14, 0.14, 1.95]} shade={STEEL} />
          <Box at={[lx, 5.64, 0.3]} size={[0.14, 2.1, 0.1]} shade={DARK} />
          <Box at={[lx, 7.7, 0]} size={[0.14, 0.14, 1.12]} shade={STEEL} />
        </g>
      ))}
      <Box at={[9.59, 6.6, 0.3]} size={[2.81, 0.12, 0.1]} shade={DARK} />

      <polygon points={poly([X, y, zBack], [X, Y, zFront], [X, Y, zFront - t], [X, y, zBack - t])} fill="#5B6570" />
      <polygon points={poly([x, Y, zFront], [X, Y, zFront], [X, Y, zFront - t], [x, Y, zFront - t])} fill="#7A8590" />
      <polygon points={poly([x, y, zBack], [X, y, zBack], [X, Y, zFront], [x, Y, zFront])} fill="#A9B1B6" />

      <g transform={BOARD_PLANE}>
        <rect x={104} y={15} width={62} height={82} fill="#1E3A5F" transform="rotate(5 135 56)" />
        <g transform="rotate(5 135 56)" fill="none" stroke="#A9C7E8" strokeWidth={0.9}>
          <rect x={108} y={19} width={54} height={74} />
          <circle cx={144} cy={44} r={12} />
          <circle cx={144} cy={44} r={5} />
          <path d="M144 28V60M128 44H160M134 72H156V84H134Z" />
        </g>
        <rect x={13} y={11} width={108} height={112} fill="#59636D" opacity={0.45} />
        <rect x={10} y={8} width={108} height={112} fill="#F4F4F0" />
        <rect x={10} y={8} width={108} height={5} fill="#FF4F00" />
        <g fill="#111111">
          <text x={17} y={27} fontSize={11} fontWeight={700} style={{ fontFamily: '"Space Grotesk", Inter, sans-serif' }}>OP-EE01</text>
          <rect x={17} y={32} width={46} height={1.6} />
          <rect x={17} y={36} width={38} height={1.6} />
        </g>
        <g fill="none" stroke="#111111" strokeWidth={1}>
          <rect x={30} y={49} width={24} height={27} />
          <path d="M20 54H30M20 60H30M20 66H30M20 72H30M54 54H64M54 60H64M54 66H64M54 72H64" />
          <path d="M74 44V76H111" />
          <path d="M76 73C86 72 88 50 96 49H110" stroke="#FF4F00" strokeWidth={1.6} />
          <path d="M17 85H111M17 92H111M17 99H111M17 106H111M17 113H111M17 85V113M45 85V113M111 85V113" strokeWidth={0.7} />
        </g>
        <rect x={17} y={85} width={94} height={7} fill="#111111" />
        {/* Steel rule and orange marker */}
        <rect x={22} y={126} width={112} height={10} fill="#D9DDDD" stroke="#69737C" strokeWidth={0.7} />
        <path d="M26 128.5H130" stroke="#3A444D" strokeWidth={4} strokeDasharray="0.7 3.3" />
        <g transform="rotate(-24 146 112)">
          <rect x={128} y={109} width={27} height={6.5} rx={1.5} fill="#FF4F00" />
          <rect x={155} y={109} width={9} height={6.5} rx={1.5} fill="#B93800" />
        </g>
      </g>

      {/* Task lamp */}
      <path
        d={`M${lampFoot.join(' ')}L${lampElbow.join(' ')}L${lampHead.join(' ')}`}
        fill="none"
        stroke="#7B8794"
        strokeWidth={3.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lampElbow[0]} cy={lampElbow[1]} r={3.6} fill="#A9B4C0" />
      <g transform={`translate(${lampHead.join(' ')})`}>
        <ellipse cx={0} cy={13} rx={17} ry={8} fill="#FFE9C7" />
        <path d="M-17 13C-15 1 -7 -6 0 -6S15 1 17 13C12 6 -12 6 -17 13Z" fill="#FF4F00" />
      </g>
    </>
  );
});

/* ------------------------------------------------------------------ */
/* STA-05 Corkboard                                                    */
/* ------------------------------------------------------------------ */

const CORK_SPECKS: readonly Vec2[] = Array.from({ length: 70 }, (_, i): Vec2 => [
  8 + ((i * 61) % 204),
  8 + ((i * 37) % 94),
]);

function Pinned({ x, y, w, tilt, pin, children }: { x: number; y: number; w: number; tilt: number; pin: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt} ${w / 2} 0)`}>
      {children}
      <circle cx={w / 2 + 0.8} cy={4.2} r={2.2} fill="#2A241E" opacity={0.5} />
      <circle cx={w / 2} cy={3} r={2.3} fill={pin} />
    </g>
  );
}

const CorkArt = memo(function CorkArt() {
  return (
    <>
      <Box at={[1.5, 0, 1.5]} size={[4.4, 0.12, 2.2]} shade={WOOD} />
      <g transform={onFront(1.5, 0.125, 3.7)}>
        <rect x={5} y={5} width={210} height={100} fill="#B59467" />
        <g fill="#8A6C44">
          {CORK_SPECKS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={0.9} />
          ))}
        </g>
        <path d="M5 105V5H215" fill="none" stroke="#4B3A26" strokeWidth={1.6} />

        <Pinned x={14} y={13} w={46} tilt={-4} pin="#EF4444">
          <rect width={46} height={35} fill="#1E3A5F" />
          <g fill="none" stroke="#C7DDF5" strokeWidth={0.9}>
            <path d="M6 28H26V14H16V8H6Z" />
            <circle cx={35} cy={14} r={6} />
            <path d="M31 28H41M35 5V23M26 14H44" strokeWidth={0.5} />
          </g>
        </Pinned>
        <Pinned x={73} y={12} w={31} tilt={5} pin="#38BDF8">
          <rect width={31} height={31} fill="#FDE68A" />
          <path d="M5 11H26M5 17H22M5 23H25" stroke="#8A6A1B" strokeWidth={1.4} />
        </Pinned>
        <Pinned x={120} y={14} w={36} tilt={-3} pin="#F59E0B">
          <rect width={36} height={42} fill="#FAF6EE" />
          <rect x={3} y={6} width={30} height={25} fill="#4B6478" />
          <path d="M3 31L13 17L20 25L25 20L33 31Z" fill="#A9C2D2" />
        </Pinned>
        <Pinned x={169} y={12} w={36} tilt={4} pin="#EF4444">
          <rect width={36} height={27} fill="#1E3A5F" />
          <path d="M5 21L18 14L31 21L18 27ZM5 21V13L18 6L31 13V21M18 14V6" fill="none" stroke="#C7DDF5" strokeWidth={0.9} />
        </Pinned>
        <Pinned x={36} y={60} w={52} tilt={3} pin="#4ADE80">
          <rect width={52} height={33} fill="#FAF6EE" />
          <path d="M0 9H52" stroke="#E06A5B" strokeWidth={0.9} />
          <path d="M5 15H46M5 20H42M5 25H46" stroke="#8B99AB" strokeWidth={1.1} />
        </Pinned>
        <Pinned x={163} y={58} w={33} tilt={-6} pin="#38BDF8">
          <rect width={33} height={33} fill="#FDBA74" />
          <path d="M6 24L12 12L18 20L26 10" fill="none" stroke="#7C3A0C" strokeWidth={1.6} />
        </Pinned>
        <path d="M37 16Q62 26 88.5 15Q114 27 138 17" fill="none" stroke="#C2410C" strokeWidth={0.9} />
      </g>
    </>
  );
});

const ART: Record<StationId, () => ReactNode> = {
  'mission-control': () => <MissionArt />,
  'silicon-fab': () => <SiliconArt />,
  'lab-bench': () => <LabBenchArt />,
  datasheet: () => <DatasheetArt />,
  corkboard: () => <CorkArt />,
};

/* ------------------------------------------------------------------ */
/* Rim light: strokes traced around each station's solids and placed   */
/* behind the artwork, so only the outer edge shows. No filters.       */
/* ------------------------------------------------------------------ */

const solid = (...extent: Extent) =>
  `M${hullOf([extent]).map((p) => p.join(' ')).join('L')}Z`;

const LAMP_ELBOW = project([9.5, 5.5, 3.35]);
const LAMP_HEAD = project([10.5, 5.9, 3.45]);

const RIMS: Record<StationId, string> = {
  'mission-control': [
    solid(0.5, 3.4, 0, 0.1, 4.6, 1.25),
    solid(0.6, 3.4, 0, 1.8, 1.15, 1.25),
    solid(0.6, 7.88, 0, 1.8, 0.12, 1.25),
    solid(0.45, 3.35, 1.25, 2.1, 4.7, 0.1),
    solid(0.95, 3.55, 1.7, 0.1, 2, 1.28),
    solid(0.95, 5.7, 1.7, 0.1, 2, 1.28),
  ].join(''),
  'silicon-fab': [
    solid(3.9, 7.65, 0, 0.14, 0.14, 1.2),
    solid(7.75, 7.65, 0, 0.14, 0.14, 1.2),
    solid(3.9, 9.6, 0, 0.14, 0.14, 1.2),
    solid(7.75, 9.6, 0, 0.14, 0.14, 1.2),
    solid(3.9, 7.65, 0.28, 4, 2.05, 0.06),
    solid(3.8, 7.55, 1.2, 4.2, 2.3, 0.1),
    solid(4.1, 7.65, 1.3, 1, 0.5, 0.58),
    solid(6.85, 7.68, 1.36, 0.13, 0.13, 0.85),
    solid(6.78, 7.68, 1.9, 0.28, 0.5, 0.2),
  ].join(''),
  'lab-bench': [
    solid(7, 0.8, 0, 4.5, 0.1, 1.2),
    solid(7.05, 0.9, 0, 0.12, 1.7, 1.2),
    solid(10, 0.9, 0, 1.4, 1.7, 1.2),
    solid(6.95, 0.75, 1.2, 4.6, 2, 0.1),
    solid(7.35, 1, 1.32, 1.9, 0.8, 1.2),
    solid(9.65, 1.05, 1.32, 1.15, 0.75, 0.82),
  ].join(''),
  datasheet: [
    ...[9.45, 12.4].flatMap((x) => [
      solid(x, 5.5, 0, 0.14, 0.14, 1.95),
      solid(x, 5.64, 0.3, 0.14, 2.1, 0.1),
      solid(x, 7.7, 0, 0.14, 0.14, 1.12),
    ]),
    `${line(
      [BOARD.x, BOARD.y, BOARD.zBack],
      [BOARD.X, BOARD.y, BOARD.zBack],
      [BOARD.X, BOARD.Y, BOARD.zFront],
      [BOARD.X, BOARD.Y, BOARD.zFront - 0.09],
      [BOARD.x, BOARD.Y, BOARD.zFront - 0.09]
    )}Z`,
    `${line([9.5, 5.5, 2.15], [9.5, 5.5, 3.35])}L${LAMP_HEAD.join(' ')}L${LAMP_ELBOW.join(' ')}`,
  ].join(''),
  corkboard: solid(1.5, 0, 1.5, 4.4, 0.12, 2.2),
};

const RIM_BANDS: readonly { width: number; opacity: number }[] = [
  { width: 34, opacity: 0.05 },
  { width: 27, opacity: 0.06 },
  { width: 20, opacity: 0.08 },
  { width: 14, opacity: 0.11 },
  { width: 9, opacity: 0.16 },
  { width: 4, opacity: 1 },
];

const RimLight = memo(function RimLight({ id, accent, crop }: { id: StationId; accent: string; crop: Crop }) {
  return (
    <svg viewBox={viewBoxOf(crop)} aria-hidden="true" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke={accent} strokeLinejoin="round">
        {RIM_BANDS.map(({ width, opacity }) => (
          <path key={width} d={RIMS[id]} strokeWidth={width} opacity={opacity} />
        ))}
      </g>
    </svg>
  );
});

/* ------------------------------------------------------------------ */
/* Ambient lights                                                      */
/*                                                                     */
/* Each is its own tiny SVG whose opacity animates on the compositor.  */
/* Left inside the artwork, one blinking LED would repaint a whole     */
/* station or the whole room.                                          */
/* ------------------------------------------------------------------ */

const around = (at: Vec3, rx: number, ry = rx): Crop => {
  const [x, y] = project(at);
  return { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 };
};

function Ambient({ crop, within, motionClass, children }: { crop: Crop; within: Crop; motionClass: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBoxOf(crop)} aria-hidden="true" className={`lab-ambient absolute ${motionClass}`} style={placeIn(crop, within)}>
      {children}
    </svg>
  );
}

const MissionAmbient = memo(function MissionAmbient({ within }: { within: Crop }) {
  return (
    <>
      <Ambient crop={around([1.055, 5.24, 1.97], 8)} within={within} motionClass="lab-cursor">
        <rect transform={onSide(1.055, 5.48, 2.91)} x={10} y={44} width={4} height={6} fill="#38BDF8" />
      </Ambient>
      <Ambient crop={around([1.055, 6.51, 2.43], 8)} within={within} motionClass="lab-pulse">
        <circle transform={onSide(1.055, 7.63, 2.91)} cx={56} cy={24} r={2.8} fill="#F8FAFC" />
      </Ambient>
    </>
  );
});

const PCB_CROP = boundsOf(hullOf([[4.1, 8.35, 1.392, 2.16, 1.4, 0]]), 0);

const SiliconAmbient = memo(function SiliconAmbient({ within }: { within: Crop }) {
  return (
    <>
      <Ambient crop={PCB_CROP} within={within} motionClass="lab-pulse">
        <path transform={onTop(4.1, 8.35, 1.392)} d={PCB_PULSES} fill="none" stroke="#F1CF62" strokeWidth={1.7} strokeLinejoin="round" />
      </Ambient>
      <Ambient crop={around([7.54, 8.73, 1.382], 14, 9)} within={within} motionClass="lab-blink">
        <g transform={onTop(6.5, 8.35, 1.382)}>
          <circle cx={52} cy={19} r={7} fill="#4ADE80" opacity={0.35} />
          <circle cx={52} cy={19} r={3} fill="#86EFAC" />
        </g>
      </Ambient>
    </>
  );
});

const LabBenchAmbient = memo(function LabBenchAmbient({ within }: { within: Crop }) {
  return (
    <Ambient crop={around([10.15, 2.34, 1.467], 6)} within={within} motionClass="lab-blink">
      <circle transform={onTop(9.65, 2.22, 1.467)} cx={25} cy={6} r={2} fill="#FDE68A" />
    </Ambient>
  );
});

const RACK_LED_CROP = boundsOf([project([1.305, 0.8, 2.9]), project([1.305, 0.8, 0.98])], 6);

const RackAmbient = memo(function RackAmbient() {
  return (
    <Ambient crop={RACK_LED_CROP} within={FULL_VIEW} motionClass="lab-blink">
      <g transform={onSide(1.305, 2, 3.2)} fill="#7DD3FC">
        {[0, 3, 6].map((i) => (
          <circle key={i} cx={60} cy={15 + i * 16} r={1.7} />
        ))}
      </g>
    </Ambient>
  );
});

/* ------------------------------------------------------------------ */
/* Room shell                                                          */
/* ------------------------------------------------------------------ */

const FLOOR_GRID = [
  ...Array.from({ length: ROOM_X - 1 }, (_, i) => line([i + 1, 0, 0], [i + 1, ROOM_Y, 0])),
  ...Array.from({ length: ROOM_Y - 1 }, (_, i) => line([0, i + 1, 0], [ROOM_X, i + 1, 0])),
].join(' ');

const WALL_GRID = [
  ...Array.from({ length: 5 }, (_, i) => line([0, (i + 1) * 2, 0], [0, (i + 1) * 2, WALL_H])),
  ...Array.from({ length: 6 }, (_, i) => line([(i + 1) * 2, 0, 0], [(i + 1) * 2, 0, WALL_H])),
].join(' ');

const DRAWERS = Array.from({ length: 24 }, (_, i) => ({ col: i % 8, row: Math.floor(i / 8) }));

function LabDefs() {
  return (
    <svg width={0} height={0} aria-hidden="true" className="absolute">
      <defs>
        <clipPath id="lab-floor-clip">
          <polygon points={poly([0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [0, ROOM_Y, 0])} />
        </clipPath>
        <linearGradient id="lab-cyan-spill" gradientUnits="userSpaceOnUse" x1={355} y1={351} x2={383} y2={407}>
          <stop offset="0" stopColor="#38BDF8" stopOpacity={0.42} />
          <stop offset="1" stopColor="#38BDF8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="lab-green-spill" gradientUnits="userSpaceOnUse" x1={897} y1={437} x2={879} y2={473}>
          <stop offset="0" stopColor="#4ADE80" stopOpacity={0.32} />
          <stop offset="1" stopColor="#4ADE80" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="lab-wall-left" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A2434" />
          <stop offset="1" stopColor="#111926" />
        </linearGradient>
        <linearGradient id="lab-wall-right" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#212C3E" />
          <stop offset="1" stopColor="#151E2C" />
        </linearGradient>
        <radialGradient id="lab-floor" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#1C2738" />
          <stop offset="1" stopColor="#0E1521" />
        </radialGradient>
        <radialGradient id="lab-pool-cyan">
          <stop offset="0" stopColor="#38BDF8" stopOpacity={0.2} />
          <stop offset="1" stopColor="#38BDF8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="lab-pool-gold">
          <stop offset="0" stopColor="#D4AF37" stopOpacity={0.16} />
          <stop offset="1" stopColor="#D4AF37" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="lab-pool-warm">
          <stop offset="0" stopColor="#FFB37A" stopOpacity={0.18} />
          <stop offset="1" stopColor="#FFB37A" stopOpacity={0} />
        </radialGradient>
      </defs>
    </svg>
  );
}

function FloorPool({ at, r, fill }: { at: Vec3; r: number; fill: string }) {
  const [cx, cy] = project(at);
  return <ellipse cx={cx} cy={cy} rx={r} ry={r / 2} fill={fill} />;
}

const RoomShell = memo(function RoomShell() {
  const slab = 0.22;
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
      {/* Walls, cut away at the top so the room reads as a model */}
      <polygon points={poly([0, 0, WALL_H], [0, ROOM_Y, WALL_H], [0, ROOM_Y, 0], [0, 0, 0])} fill="url(#lab-wall-left)" />
      <polygon points={poly([0, 0, WALL_H], [ROOM_X, 0, WALL_H], [ROOM_X, 0, 0], [0, 0, 0])} fill="url(#lab-wall-right)" />
      <path d={WALL_GRID} stroke="#2A374B" strokeWidth={0.8} />
      <polygon points={poly([0, 0, WALL_H], [0, ROOM_Y, WALL_H], [-0.16, ROOM_Y, WALL_H], [-0.16, -0.16, WALL_H], [ROOM_X, -0.16, WALL_H], [ROOM_X, 0, WALL_H])} fill="#46566F" />
      <path d={line([0, 0, 0], [0, 0, WALL_H])} stroke="#0B111B" strokeWidth={1.4} />

      {/* Floor slab */}
      <polygon points={poly([0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [0, ROOM_Y, 0])} fill="url(#lab-floor)" />
      <polygon points={poly([0, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -slab], [0, ROOM_Y, -slab])} fill="#2A374B" />
      <polygon points={poly([ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -slab], [ROOM_X, 0, -slab])} fill="#1D2736" />
      <path d={FLOOR_GRID} stroke="#253246" strokeWidth={0.7} />
      <path d={`${line([0, ROOM_Y, 0], [0, 0, 0])} ${line([0, 0, 0], [ROOM_X, 0, 0])}`} fill="none" stroke="#0A0F18" strokeWidth={3} />

      <g clipPath="url(#lab-floor-clip)">
        <FloorPool at={[3, 5.6, 0]} r={210} fill="url(#lab-pool-cyan)" />
        <FloorPool at={[5.9, 9.6, 0]} r={210} fill="url(#lab-pool-gold)" />
        <FloorPool at={[11, 7.1, 0]} r={230} fill="url(#lab-pool-warm)" />
      </g>

      {/* Station shadows live on the floor so they stay put when a station lifts */}
      <ContactShadow x={0.5} y={3.4} w={2} d={4.6} />
      <ContactShadow x={3.85} y={7.6} w={4.1} d={2.2} />
      <ContactShadow x={7} y={0.8} w={4.5} d={1.9} />
      <ContactShadow x={9.4} y={5.5} w={3.2} d={2.4} />

      {/* Copper nets running from the hub chip to each station */}
      <g fill="none" stroke="#6B5A2A" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        {SCENES.map((scene) => (
          <path key={scene.id} d={line(...scene.trace)} />
        ))}
      </g>
      <g transform={onTop(5.3, 3.6, 0)}>
        <path d="M8 -4V74M24 -4V74M40 -4V74M56 -4V74M72 -4V74M-4 10H84M-4 27H84M-4 43H84M-4 60H84" stroke="#8A7434" strokeWidth={4} />
        <rect width={80} height={70} fill="#131B28" stroke="#4A5A74" strokeWidth={1.4} />
        <circle cx={10} cy={60} r={3.5} fill="none" stroke="#8C9CB5" strokeWidth={1.4} />
        <text x={40} y={34} textAnchor="middle" fontSize={15} fontWeight={700} fill="#A9B8CE" style={MONO}>EE LAB</text>
        <text x={40} y={49} textAnchor="middle" fontSize={9} fill="#7F8FA8" style={MONO}>REV 2</text>
      </g>

      {/* Whiteboard with a Bode sketch */}
      <g transform={onSide(0.02, 10.6, 3.2)} opacity={0.8}>
        <rect width={96} height={70} fill="#8D9AAA" />
        <rect x={2.5} y={2.5} width={91} height={65} fill="#C3CCD6" />
        <path d="M14 10V54H84" fill="none" stroke="#39465A" strokeWidth={1.3} />
        <path d="M14 20H42C52 20 58 34 80 50" fill="none" stroke="#1D6FA5" strokeWidth={2} />
        <path d="M46 14V54" stroke="#C2410C" strokeWidth={1} strokeDasharray="3 2" />
      </g>

      {/* Server rack */}
      <ContactShadow x={0.3} y={0.5} w={1} d={1.5} />
      <Box at={[0.3, 0.5, 0]} size={[1, 1.5, 3.2]} shade={DARK} />
      <g transform={onSide(1.305, 2, 3.2)}>
        <rect x={5} y={5} width={65} height={150} fill="#0A0F17" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(8 ${9 + i * 16})`}>
            <rect width={59} height={12.5} fill="#1C2533" />
            <path d="M4 4H34M4 8H34" stroke="#3A475B" strokeWidth={1.3} />
            <circle cx={46} cy={6} r={1.6} fill={i % 4 === 2 ? '#FBBF24' : '#22C55E'} />
            <circle cx={52} cy={6} r={1.6} fill={i % 3 === 0 ? '#1B5674' : '#38BDF8'} />
          </g>
        ))}
      </g>

      {/* Cabinet and printed parts under the corkboard */}
      <ContactShadow x={1.8} y={0.1} w={3.8} d={0.75} />
      <Box at={[1.8, 0.1, 0]} size={[3.8, 0.75, 0.9]} shade={STEEL} />
      <g transform={onFront(1.8, 0.855, 0.9)} fill="none" stroke="#43516A" strokeWidth={0.9}>
        <path d="M63 3V43M127 3V43M4 4H186V42H4Z" />
        <path d="M56 18V28M70 18V28M134 18V28" stroke="#8C9AAF" strokeWidth={1.8} />
      </g>
      <Cylinder at={[2.4, 0.5, 0.9]} r={0.17} h={0.16} shade={{ top: '#F59E0B', front: '#B45309', side: '#B45309' }} />
      <Cylinder at={[2.4, 0.5, 1.06]} r={0.06} h={0.1} shade={{ top: '#FCD34D', front: '#B45309', side: '#B45309' }} />
      <Box at={[3.1, 0.35, 0.9]} size={[0.5, 0.3, 0.14]} shade={{ top: '#7C8DA4', front: '#4A586D', side: '#374355' }} />
      <Box at={[3.1, 0.35, 1.04]} size={[0.16, 0.3, 0.2]} shade={{ top: '#7C8DA4', front: '#4A586D', side: '#374355' }} />

      {/* Component drawers above the bench */}
      <Box at={[7.4, 0, 2.78]} size={[3.6, 0.26, 0.86]} shade={STEEL} />
      <g transform={onFront(7.4, 0.265, 3.64)}>
        {DRAWERS.map(({ col, row }) => (
          <g key={`${col}-${row}`} transform={`translate(${3 + col * 22} ${3 + row * 13.3})`}>
            <rect width={19.5} height={11} fill={(col + row * 3) % 7 === 0 ? '#5F4A24' : '#2F3D51'} />
            <rect x={7} y={4.5} width={6} height={2} fill="#8C9AAF" />
          </g>
        ))}
      </g>

      {/* Silkscreen on the floor */}
      <g fill="#7F8FA8" fontSize={17} fontWeight={700} style={{ ...MONO, letterSpacing: '0.06em' }}>
        <text transform={onTop(0.75, 8.75, 0)}>STA-01</text>
        <text transform={onTop(3.85, 10.42, 0)}>STA-02</text>
        <text transform={onTop(10.7, 3.2, 0)}>STA-03</text>
        <text transform={onTop(9.35, 8.6, 0)}>STA-04</text>
        <text transform={onTop(2, 1.35, 0)}>STA-05</text>
      </g>
    </svg>
  );
});

const NETS: readonly { id: StationId; accent: string; d: string; crop: Crop }[] = SCENES.map((scene) => ({
  id: scene.id,
  accent: scene.accent,
  d: line(...scene.trace),
  crop: boundsOf(scene.trace.map(project), 6),
}));

const NetLight = memo(function NetLight({ net, lit }: { net: (typeof NETS)[number]; lit: boolean }) {
  return (
    <div className="lab-fade absolute" style={{ ...placeIn(net.crop, FULL_VIEW), opacity: lit ? 1 : 0 }}>
      <svg viewBox={viewBoxOf(net.crop)} aria-hidden="true" className={`h-full w-full ${lit ? 'lab-ambient lab-net' : ''}`}>
        <path d={net.d} fill="none" stroke={net.accent} strokeWidth={4} strokeDasharray="14 9" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
});

/** The floor is a circuit board: every station is a net, and the live one lights up. */
const FloorNets = memo(function FloorNets({ lit }: { lit: StationId | null }) {
  return (
    <>
      {NETS.map((net) => (
        <NetLight key={net.id} net={net} lit={lit === net.id} />
      ))}
    </>
  );
});

/* ------------------------------------------------------------------ */
/* Desktop scene                                                       */
/* ------------------------------------------------------------------ */

/* Everything that moves here is opacity or transform. Keep it that way: any other property repaints. */
const SCENE_CSS = `
.lab-hit{fill:transparent;stroke:transparent;stroke-width:3;stroke-linejoin:round;cursor:pointer;outline:none;pointer-events:all}
.lab-hit:focus-visible{stroke:#F8FAFC}
.lab-stage{will-change:transform,opacity;contain:layout style paint}
.lab-station{transition:transform 240ms cubic-bezier(.22,1,.36,1)}
.lab-fade{transition:opacity 180ms ease-out}
@keyframes lab-cursor{0%,55%{opacity:1}56%,100%{opacity:0}}
@keyframes lab-blink{0%,60%{opacity:1}70%,90%{opacity:.1}100%{opacity:1}}
@keyframes lab-pulse{0%,100%{opacity:.1}50%{opacity:1}}
@keyframes lab-net{0%,100%{opacity:1}50%{opacity:.45}}
.lab-cursor{animation:lab-cursor 1.1s linear infinite}
.lab-blink{animation:lab-blink 1.6s ease-in-out infinite}
.lab-pulse{animation:lab-pulse 2.8s ease-in-out infinite}
.lab-net{animation:lab-net 1.1s ease-in-out infinite}
.lab-exiting .lab-ambient{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){
.lab-ambient{animation:none}
.lab-station,.lab-fade{transition:none}
}`;

interface StationLayerProps {
  scene: StationScene;
  lit: boolean;
  still: boolean;
  running: boolean;
}

const StationLayer = memo(function StationLayer({ scene, lit, still, running }: StationLayerProps) {
  const { crop } = outlineFor(scene.id);
  return (
    <div
      className="lab-station pointer-events-none absolute"
      style={{
        ...placeIn(crop, FULL_VIEW),
        zIndex: scene.layer,
        transform: lit && !still ? 'translate3d(0,-8px,0)' : 'translate3d(0,0,0)',
      }}
    >
      <div className="lab-fade absolute inset-0" style={{ opacity: lit ? 1 : 0 }}>
        <RimLight id={scene.id} accent={scene.accent} crop={crop} />
      </div>
      <svg viewBox={viewBoxOf(crop)} aria-hidden="true" className="absolute inset-0 h-full w-full">
        {ART[scene.id]()}
      </svg>
      {scene.id === 'mission-control' && <MissionAmbient within={crop} />}
      {scene.id === 'silicon-fab' && <SiliconAmbient within={crop} />}
      {scene.id === 'lab-bench' && (
        <>
          <ScopeCanvas still={still} running={running} within={crop} />
          <LabBenchAmbient within={crop} />
        </>
      )}
    </div>
  );
});

const StationHud = memo(function StationHud({ scene, count, still }: { scene: StationScene; count: number; still: boolean }) {
  const { box } = outlineFor(scene.id);
  const above = scene.hud === 'above';
  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        left: pctX(box.x + box.w / 2),
        top: pctY(above ? box.y + 8 : box.y + box.h - 40),
        transform: above ? 'translate(-50%,-100%)' : 'translate(-50%,0)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, transform: `translateY(${still ? 0 : above ? 8 : -8}px)` }}
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: EASE }}
        className="w-max max-w-[17rem] border border-[#334155] bg-[#0B0F17] px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
        style={{ borderTopColor: scene.accent, borderTopWidth: 2 }}
      >
        <p className="font-mono text-xs" style={{ color: scene.accent }}>
          {codeFor(scene)}
        </p>
        <p className="mt-0.5 font-display text-base font-semibold leading-tight text-[#F8FAFC]">{labelFor(scene)}</p>
        <p className="mt-1 text-xs tabular-nums text-[#CBD5E1]">{countText(count)}</p>
      </motion.div>
    </div>
  );
});

const RoomIntro = memo(function RoomIntro() {
  return (
    <>
      <h1 className="font-display text-2xl font-semibold leading-tight text-[#F8FAFC] xl:text-3xl">{PROFILE.name}</h1>
      <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed text-[#CBD5E1]">{PROFILE.headline}</p>
    </>
  );
});

interface HitTargetsProps {
  projectCounts: Record<StationId, number>;
  onHover: (id: StationId, over: boolean) => void;
  onFocusChange: (id: StationId, focused: boolean) => void;
  onSelect: (id: StationId) => void;
}

/** Hit targets sit still while the artwork lifts, so the pointer never falls off a station. */
const HitTargets = memo(function HitTargets({ projectCounts, onHover, onFocusChange, onSelect }: HitTargetsProps) {
  const onKeyDown = (event: ReactKeyboardEvent, id: StationId) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) onSelect(id);
  };

  return (
    <svg
      viewBox={viewBoxOf(FULL_VIEW)}
      role="group"
      aria-label="Lab stations"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
    >
      {SCENES.map((scene) => (
        <polygon
          key={scene.id}
          data-station={scene.id}
          className="lab-hit"
          points={outlineFor(scene.id).points}
          role="button"
          tabIndex={0}
          aria-label={`Open ${labelFor(scene)}, ${codeFor(scene)}, ${countText(projectCounts[scene.id])}`}
          onPointerEnter={() => onHover(scene.id, true)}
          onPointerLeave={() => onHover(scene.id, false)}
          onFocus={() => onFocusChange(scene.id, true)}
          onBlur={() => onFocusChange(scene.id, false)}
          onClick={() => onSelect(scene.id)}
          onKeyDown={(event) => onKeyDown(event, scene.id)}
        />
      ))}
    </svg>
  );
});

interface StationStageProps {
  onSelectStation: (station: StationId) => void;
  onHoverStation?: (station: StationId) => void;
  projectCounts: Record<StationId, number>;
  still: boolean;
  present: boolean;
}

/** Owns hover and focus, so neither one re-renders the camera, the shell or the intro. */
const StationStage = memo(function StationStage({ onSelectStation, onHoverStation, projectCounts, still, present }: StationStageProps) {
  const [hovered, setHovered] = useState<StationId | null>(null);
  const [focused, setFocused] = useState<StationId | null>(null);
  const lit = hovered ?? focused;
  const litScene = present ? SCENES.find((s) => s.id === lit) : undefined;

  // While the camera flies, stations slide under a resting pointer. Those are not hovers.
  const leaving = useRef(false);
  useEffect(() => {
    if (present && leaving.current) setHovered(null);
    leaving.current = !present;
  }, [present]);

  const onHover = useCallback(
    (id: StationId, over: boolean) => {
      if (leaving.current) return;
      if (over) onHoverStation?.(id);
      setHovered((current) => (over ? id : current === id ? null : current));
    },
    [onHoverStation]
  );

  const onFocusChange = useCallback(
    (id: StationId, focusedNow: boolean) => {
      if (leaving.current) return;
      if (focusedNow) onHoverStation?.(id);
      setFocused((current) => (focusedNow ? id : current === id ? null : current));
    },
    [onHoverStation]
  );

  return (
    <>
      <FloorNets lit={lit} />
      {SCENES.map((scene) => (
        <StationLayer
          key={scene.id}
          scene={scene}
          lit={lit === scene.id}
          still={still}
          running={scene.id === 'lab-bench' ? present : true}
        />
      ))}
      <HitTargets
        projectCounts={projectCounts}
        onHover={onHover}
        onFocusChange={onFocusChange}
        onSelect={onSelectStation}
      />
      <AnimatePresence>
        {litScene && (
          <StationHud key={litScene.id} scene={litScene} count={projectCounts[litScene.id]} still={still} />
        )}
      </AnimatePresence>
    </>
  );
});

const INTRO_VARIANTS: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.2, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

const STAGE_STYLE = {
  width: `min(100%, calc((100vh - 5rem) * ${STAGE_RATIO}))`,
  aspectRatio: `${VIEW_W} / ${VIEW_H}`,
};

function IsometricRoom({ onSelectStation, onHoverStation, activeStation, projectCounts, zoomingTo = null }: LabRoomSceneProps) {
  const still = useReducedMotion() ?? false;
  const present = useIsPresent();
  const isExiting = Boolean(zoomingTo) || !present;
  const stageRef = useRef<HTMLDivElement>(null);
  const stageWidthRef = useRef<number>(
    typeof window === 'undefined' ? VIEW_W : estimateStageWidth()
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) {
        stageWidthRef.current = width;
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cameraVariants = useMemo<Variants>(() => {
    const returnTransition = { duration: still ? 0 : CAMERA_SECONDS, ease: EASE };
    return {
      enter: {
        transform: still ? CAMERA_HOME : activeStation ? cameraAt(activeStation, stageWidthRef.current) : CAMERA_ARRIVING,
        opacity: 1,
      },
      center: { transform: CAMERA_HOME, opacity: 1, transition: returnTransition },
      exit: (route?: RoomTransition) => {
        const noMotion = still || route?.reducedMotion;
        return {
          transform: noMotion
            ? CAMERA_HOME
            : cameraAt(route?.destination, stageWidthRef.current),
          opacity: 0,
          transition: {
            transform: { duration: noMotion ? 0 : CAMERA_SECONDS, ease: EASE_ZOOM_IN },
            opacity: { duration: noMotion ? 0 : 0.12, ease: 'easeOut' },
          },
        };
      },
    };
  }, [activeStation, still]);

  const stageAnimate = zoomingTo
    ? {
        transform: still ? CAMERA_HOME : cameraAt(zoomingTo, stageWidthRef.current),
        opacity: 0,
        transition: {
          transform: { duration: still ? 0 : CAMERA_SECONDS, ease: EASE_ZOOM_IN },
          opacity: { duration: still ? 0 : 0.14, delay: still ? 0 : 0.09, ease: 'easeOut' },
        },
      }
    : 'center';

  return (
    <section
      aria-label="Engineering lab, room view"
      className={`relative flex min-h-[calc(100vh-3.5rem)] items-center justify-center overflow-hidden ${
        isExiting ? 'lab-exiting pointer-events-none' : ''
      }`}
    >
      <motion.div
        variants={INTRO_VARIANTS}
        animate={isExiting ? { opacity: 0, transition: { duration: 0.1 } } : 'center'}
        className="pointer-events-none absolute left-5 top-5 z-10 max-w-[13rem] xl:left-8 xl:top-8 xl:max-w-[19rem]"
      >
        <RoomIntro />
      </motion.div>

      <motion.div
        ref={stageRef}
        variants={cameraVariants}
        animate={stageAnimate}
        className="lab-stage relative shrink-0"
        style={STAGE_STYLE}
      >
        <RoomShell />
        <RackAmbient />
        <StationStage
          onSelectStation={onSelectStation}
          onHoverStation={onHoverStation}
          projectCounts={projectCounts}
          still={still}
          present={!isExiting}
        />
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile fallback                                                     */
/* ------------------------------------------------------------------ */

function StationCards({ onSelectStation, onHoverStation, projectCounts }: LabRoomSceneProps) {
  return (
    <section aria-label="Engineering lab, station list" className="px-4 pb-10 pt-6">
      <RoomIntro />
      <ul className="mt-6 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2">
        {SCENES.map((scene) => {
          const { crop } = outlineFor(scene.id);
          return (
            <li key={scene.id}>
              <button
                type="button"
                data-station={scene.id}
                onPointerEnter={() => onHoverStation?.(scene.id)}
                onFocus={() => onHoverStation?.(scene.id)}
                onClick={() => onSelectStation(scene.id)}
                className="flex h-full w-full items-center gap-3 border border-[#263246] bg-[#101826] p-3 text-left transition-colors active:bg-[#182335] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC]"
                style={{ borderLeftColor: scene.accent, borderLeftWidth: 3 }}
              >
                <svg
                  viewBox={viewBoxOf(crop)}
                  aria-hidden="true"
                  className="h-24 w-28 shrink-0"
                >
                  {ART[scene.id]()}
                </svg>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-xs" style={{ color: scene.accent }}>
                    {codeFor(scene)}
                  </span>
                  <span className="mt-0.5 block font-display text-base font-semibold leading-tight text-[#F8FAFC]">
                    {labelFor(scene)}
                  </span>
                  <span className="mt-1 block text-xs tabular-nums text-[#CBD5E1]">
                    {countText(projectCounts[scene.id])}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const WIDE_QUERY = '(min-width: 768px)';

function useIsWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return wide;
}

export const LabRoom = memo(function LabRoom(props: LabRoomSceneProps) {
  const wide = useIsWide();
  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-[#090D14]">
      <style>{SCENE_CSS}</style>
      <LabDefs />
      {wide ? <IsometricRoom {...props} /> : <StationCards {...props} />}
    </div>
  );
});

export default LabRoom;
