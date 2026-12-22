import type { Project, StationId, StationMeta } from '../types/portfolio';

export const STATIONS: StationMeta[] = [
  {
    id: 'mission-control',
    label: 'Mission Control',
    shortLabel: 'Systems',
    code: 'STA-01',
    themeName: 'Control Terminal & Web/Automation',
    description:
      'Full-stack engineering platforms, client-side data pipelines, and automated QA control software built to remove manual bottlenecks.',
    accentHex: '#38BDF8',
    bgHex: '#0B0F17',
  },
  {
    id: 'silicon-fab',
    label: 'Silicon & RTL Fab',
    shortLabel: 'RTL / Logic',
    code: 'STA-02',
    themeName: 'Cleanroom Wafer & Digital Logic',
    description:
      'Custom VHDL FPGA peripherals, memory-mapped I/O architectures, combinational & sequential logic design, and power circuit analysis.',
    accentHex: '#D4AF37',
    bgHex: '#0B0E14',
  },
  {
    id: 'lab-bench',
    label: 'Embedded Lab Bench',
    shortLabel: 'Embedded',
    code: 'STA-03',
    themeName: 'Oscilloscope & Robotics Bench',
    description:
      'Real-time ESP32-C6 embedded C firmware, microcontroller prototyping, VEX autonomous robotics, and sensor-driven conveyor automation.',
    accentHex: '#4ADE80',
    bgHex: '#0E1113',
  },
  {
    id: 'datasheet',
    label: 'Datasheet & Specs',
    shortLabel: 'Datasheet',
    code: 'STA-04',
    themeName: 'Component Datasheet & Resume',
    description:
      'Complete engineering dossier: one-page resume, verified certifications & honors, layered technical skills, career goals, and contact.',
    accentHex: '#FF4F00',
    bgHex: '#F4F4F0',
  },
  {
    id: 'corkboard',
    label: 'Foundations Corkboard',
    shortLabel: 'CAD / Archive',
    code: 'STA-05',
    themeName: 'Early CAD, Civil & Mechanical Foundations',
    description:
      'Six foundational engineering archives spanning Revit architectural design, structural analysis, Inventor reverse engineering, and fabrication.',
    accentHex: '#D97706',
    bgHex: '#2A241E',
  },
];

export const PROJECTS: Project[] = [
  // =========================================================================
  // STATION 1: MISSION CONTROL (2 projects)
  // =========================================================================
  {
    id: 'chaptermap',
    title: 'ChapterMap',
    subtitle: 'Academic Planning & Course-Tracking Web App for GT Lambda Chi Alpha',
    station: 'mission-control',
    category: 'Full-Stack Web App',
    courseOrContext: 'Georgia Tech Lambda Chi Alpha',
    date: 'Fall 2026',
    isFlagship: true,
    isNew: true,
    featuredOrder: 1,
    tags: ['Next.js', 'Supabase', 'Vercel', 'Tailwind CSS', 'pdf.js', 'Framer Motion', 'JavaScript', 'HTML'],
    metrics: [
      { label: 'Privacy Model', value: 'Client-side PDF' },
      { label: 'Database', value: 'Postgres + RLS' },
      { label: 'Auth', value: 'Google OAuth' },
      { label: 'Status', value: 'Live Production' },
    ],
    recruiterSummary:
      'Full-stack academic planning and course-tracking web app built for Georgia Tech Lambda Chi Alpha using Next.js, Supabase, and Vercel. Features a privacy-first client-side DegreeWorks/Banner PDF parser (pdf.js) that extracts majors, threads, minors, terms, courses, and professors while stripping GTIDs before any database write.',
    engineerDetails: {
      overview:
        'ChapterMap gives fraternity brothers a shared, searchable map of academic progression across majors, threads, minors, and terms. It ingests official DegreeWorks/Banner PDFs locally in the browser so sensitive student identifiers never leave the client device.',
      architecture: [
        'Next.js frontend styled with Tailwind CSS and animated via Framer Motion, deployed on Vercel.',
        'Client-side pdf.js extraction pipeline parsing DegreeWorks/Banner transcripts directly in browser memory.',
        'Supabase PostgreSQL backend with Row Level Security (RLS) policies and real-time sync across members.',
        'Authentication via Google OAuth paired with chapter invite-link gating.',
      ],
      engineeringDecisions: [
        'Parsed PDFs strictly client-side and stripped GTIDs before any network request or database insert to uphold student privacy.',
        'Modeled flexible degree schemas supporting double majors, multiple minors, and multiple Georgia Tech threads (e.g., Robotics & Circuit Tech).',
        'Built an interactive semester-spine node graph paired with a spotlight command-bar course constellation search with filters.',
      ],
      optimizationTradeoffs: [
        'Zero server-side PDF storage eliminates file-bucket security surface and reduces backend compute cost while keeping import instant.',
        'RLS enforces per-user and chapter-scoped read/write rules directly at the PostgreSQL layer instead of duplicating guards across client routes.',
      ],
      reflections: [
        'Designed for real peer adoption at Georgia Tech Lambda Chi Alpha, prioritizing zero-friction onboarding through invite-link OAuth and automated transcript parsing.',
      ],
    },
    images: [],
    links: [
      { label: 'Live App (chaptermap.vercel.app)', url: 'https://chaptermap.vercel.app', kind: 'live' },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'touch-screen-tester',
    title: 'Touch Screen Tester',
    subtitle: 'Automated Electro-Mechanical QA System',
    station: 'mission-control',
    category: 'Test Automation',
    courseOrContext: 'Comark Corporation · R&D Co-op',
    date: 'May 2024 – Oct 2025',
    featuredOrder: 4,
    tags: ['Python', 'G-code', 'Flask', 'C', 'CSV Analytics', 'Beagle USB Analyzer'],
    metrics: [
      { label: 'QA Time Cut', value: '94% (8h → 30m)' },
      { label: 'Products Evaluated', value: '600+' },
      { label: 'Defect Types', value: 'Missed / Double' },
    ],
    recruiterSummary:
      'Remodeled an existing 3D printer into an automated touchscreen QA rig for harsh military displays at Comark LLC. Python, G-code, and a Flask web portal reduced manual testing time by ~94% (from 8 hours down to 30 minutes) and automatically compared predicted touch points against Beagle USB analyzer logs to flag anomalies across 600+ products.',
    engineerDetails: {
      overview:
        'Re-purposed a legacy 3D printer head into a programmable stylus gantry that replicates every manual touchscreen QA sweep used prior to military-grade display shipment. (Specific proprietary details omitted under Comark NDA.)',
      architecture: [
        'Motion layer: Custom G-code routines generated dynamically from user-entered screen dimensions and test point spacing.',
        'Web portal: Flask interface letting technicians enter screen width/height, spacing, and test checkboxes to output runnable G-code plus a predicted-coordinates CSV.',
        'Verification layer: Beagle USB analyzer captures real touchscreen X/Y mouse-like touch coordinates; Python diff script aligns actual vs. predicted CSVs and outputs anomaly-highlighted accuracy reports.',
      ],
      engineeringDecisions: [
        'Built horizontal raster sweeps, vertical sweeps (swapped X/Y axes), diagonal checks, and discrete tap-every-pixel routines that lift off the screen between touches to catch double-click faults.',
        'Used a Flask browser UI so any technician can generate tests and upload Beagle CSV results without touching source code.',
        'Paired every G-code run with a ground-truth predicted CSV matching the Beagle analyzer schema so pass/fail validation is fully deterministic and client-exportable.',
      ],
      optimizationTradeoffs: [
        'Eliminated ~8 hours of repetitive manual tapping per display (cutting QA time by ~94%, down to 30 minutes) while improving repeatability and eliminating human fatigue errors.',
        'Modularized test-pattern generators so new customer sweep specs can be added without modifying the motion controller firmware.',
      ],
      reflections: [
        'Approved by Jarrett Schroeder, Electrical Engineer at Comark LLC (Jan 7, 2025).',
        'Demonstrated how repurposing existing lab hardware with Python, G-code, and a lightweight Flask UI can deliver immediate production-floor impact.',
      ],
    },
    images: [],
    links: [
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Touch%20Screen%20Tester%20-%20Project%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },

  // =========================================================================
  // STATION 2: SILICON & RTL FAB (5 projects)
  // =========================================================================
  {
    id: 'multi-channel-timer-peripheral',
    title: '16-Bit Multi-Channel Timer Peripheral',
    subtitle: 'Custom VHDL Memory-Mapped I/O Peripheral for SCOMP FPGA',
    station: 'silicon-fab',
    category: 'FPGA / RTL Design',
    courseOrContext: 'ECE 2031 · Altera DE10-Lite',
    date: 'Fall 2026',
    isFlagship: true,
    isNew: true,
    hasTimerWidget: true,
    featuredOrder: 2,
    tags: ['VHDL', 'Intel Quartus Prime', 'ModelSim', 'Altera DE10-Lite FPGA', 'SCOMP Assembly'],
    metrics: [
      { label: 'I/O Registers', value: '5 × 16-bit' },
      { label: 'Address Space', value: '0x70 – 0x74' },
      { label: 'Base Clock', value: '10 Hz' },
      { label: 'Channels', value: '3 Independent' },
    ],
    recruiterSummary:
      'Custom VHDL hardware timer peripheral integrated onto the SCOMP soft-core processor (Altera DE10-Lite FPGA), mapping five 16-bit I/O registers (0x70–0x74) onto a 10 Hz tick clock to offload timing from brittle software delay loops to concurrent, saturation-protected hardware.',
    engineerDetails: {
      overview:
        'Replaces CPU-blocking software delay loops on SCOMP with three concurrent hardware timing channels—a pauseable stopwatch, a one-shot countdown timer, and a periodic event generator with latched acknowledgement—plus a unified status and single-instruction master-reset register.',
      architecture: [
        'Five memory-mapped 16-bit I/O registers across addresses 0x70–0x74 driven by a 10 Hz peripheral tick clock.',
        'Clean SCOMP IN/OUT bus interface with explicit address-decode strobes and tri-state/muxed readback.',
        'Readable, maintainable VHDL signal naming convention: channel0_run, select70, holdData, read_data.',
        'Verification flow combining ModelSim waveform simulation, Intel Quartus Prime synthesis, and DE10-Lite hardware testing.',
      ],
      registerMap: [
        {
          address: '0x70',
          name: 'CH0_STOPWATCH',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Pauseable stopwatch ("how long?")',
          details:
            'Bit 0 = run/pause control, Bit 1 = clear. Reads return elapsed 10 Hz ticks while holding the current count value when paused.',
        },
        {
          address: '0x71',
          name: 'CH1_COUNTDOWN',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'One-shot countdown ("is it done?")',
          details:
            'Writing loads target ticks that decrement toward 0 without underflowing (saturation-protected). Reads return remaining ticks.',
        },
        {
          address: '0x72',
          name: 'CH2_PERIOD',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Periodic interval configuration',
          details: 'Configures the tick interval period used to pace Channel 2 periodic event generation.',
        },
        {
          address: '0x73',
          name: 'CH2_EVENTS',
          bits: '[15:0]',
          access: 'R',
          purpose: 'Periodic event counter ("how many times?")',
          details:
            'Latched acknowledgement read returns newly completed periods and auto-clears unread events without resetting the running tick counter.',
        },
        {
          address: '0x74',
          name: 'TIMER_STATUS',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Unified status & global master reset',
          details:
            'Non-destructive read exposes status flags across all 3 channels. Writing any value triggers a single-instruction global master reset (avoiding physical KEY0 board resets).',
        },
      ],
      engineeringDecisions: [
        'Added latched acknowledgement reads on 0x73 (CH2_EVENTS) so software never drops or double-counts periodic ticks while the internal phase counter keeps running.',
        'Implemented a write-any-value global reset on 0x74 so SCOMP assembly programs can cleanly re-initialize all timers in one OUT instruction instead of requiring physical KEY0 presses.',
        'Saturation-protected counters prevent wraparound and underflow bugs across extended runs.',
      ],
      optimizationTradeoffs: [
        'Offloading timing to concurrent hardware frees SCOMP instructions for control logic and guarantees deterministic 10 Hz resolution independent of code path branches.',
        'Tracked milestones with a structured Gantt-chart schedule across RTL design, ModelSim testbenching, Quartus integration, and hardware validation.',
      ],
      challengesAndSolutions: [
        'Ensuring clean bus timing across IN/OUT transactions without ghost reads or accidental clears — resolved with distinct select strobes (e.g., select70) and non-destructive status reads on 0x74.',
      ],
    },
    images: [],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'majority-vote-circuit',
    title: 'Majority Vote Circuit',
    subtitle: 'Boolean-Simplified 4-Member Electronic Voting Logic',
    station: 'silicon-fab',
    category: 'Combinational Logic',
    courseOrContext: 'Digital Electronics (11th) · BVT',
    date: 'Sep 28, 2023',
    tags: ['Boolean Algebra', 'AOI Logic', 'Multisim', 'TinkerCAD', '74LS08 / 74LS32'],
    metrics: [
      { label: 'Gate Reduction', value: '77% Fewer' },
      { label: 'Un-simplified', value: '35 Gates' },
      { label: 'Simplified', value: '8 Gates (0 NOT)' },
    ],
    recruiterSummary:
      'Electronic voting circuit for 4 board members (President, VP, Secretary, Treasurer) with President tie-breaker. Reduced the SOP expression via Boolean algebra from 8 minterms (24 AND, 7 OR, 4 NOT) to Decision = VST + PV + PS + PT (5 AND, 3 OR, 0 NOT) — cutting gate count by 77%.',
    engineerDetails: {
      overview:
        'Designed to replace error-prone paper ballots for a 4-member board. Any 3+ yes votes pass, and a 2–2 tie passes whenever the President votes yes, implemented strictly with 2-input AOI gates.',
      architecture: [
        'Full 4-input truth table (P, V, S, T) yielding 8 positive minterms.',
        'Un-simplified SOP: P′SVT + PV′ST + PVS′T + PVST′ + PVST + PV′S′T + PV′ST′ + PVS′T′ (24 AND, 7 OR, 4 inverters).',
        'Simplified SOP: Decision = VST + PV + PS + PT (5 AND, 3 OR, 0 inverters).',
        'Physical breadboard build using two 74LS08 Quad AND ICs, one 74LS32 Quad OR IC, 4 switches, and output LED.',
      ],
      engineeringDecisions: [
        'Simulated both the un-simplified and simplified networks in Multisim to prove identical truth-table behavior before quantifying the 77% gate reduction.',
        'Color-coded TinkerCAD virtual breadboard layout ahead of physical wiring to eliminate misplaced jumpers and rework.',
      ],
      optimizationTradeoffs: [
        'Eliminating 27 gates (including all inverters) lowers BOM cost, reduces board footprint, shortens propagation delay, and speeds assembly.',
      ],
      reflections: [
        'First major digital electronics design completed end-to-end from truth table and Boolean theorems through Multisim, TinkerCAD, and physical TTL hardware.',
      ],
    },
    images: [
      {
        url: './assets/majority-vote-multisim.jpg',
        alt: 'Majority Vote simplified SOP circuit diagram and expression',
        caption: 'Simplified SOP circuit: Decision = VST + PV + PS + PT',
      },
      {
        url: './assets/majority-vote-evidence.jpg',
        alt: 'Majority Vote Multisim schematic and TinkerCAD breadboard',
        caption: 'Multisim verification schematic alongside TinkerCAD virtual breadboard',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Majority%20Vote%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Majority%20Vote%20Reflection%20-%20Om%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'date-of-birth-display',
    title: 'Date of Birth Display',
    subtitle: '7-Segment Combinational Decoder (AOI, NAND & NOR)',
    station: 'silicon-fab',
    category: 'Digital Logic',
    courseOrContext: 'Digital Electronics (11th) · BVT',
    date: 'Oct 19, 2023',
    tags: ['K-Mapping', 'NAND / NOR Logic', '7-Segment Display', 'Multisim', 'TinkerCAD', 'myDAQ'],
    metrics: [
      { label: 'Target Output', value: '82-73-64' },
      { label: 'Logic Families', value: 'AOI / NAND / NOR' },
      { label: 'Resistors', value: '150–270 Ω' },
    ],
    recruiterSummary:
      'Built a physical 3-bit-input 7-segment display circuit rendering "82-73-64" using K-map-simplified logic across mixed AOI, NAND-only, and NOR-only subcircuits, verified in Multisim and TinkerCAD with color-coded signal buses.',
    engineerDetails: {
      overview:
        'Birthday Paradox demonstration circuit stepping through 8 binary input combinations (X, Y, Z) to display the digits and dashes of 82-73-64 using strictly 2-input gates.',
      architecture: [
        '3-input truth table driving segments A–G plus dash outputs.',
        'Karnaugh maps derived individually for every segment to minimize gate count.',
        '5 AOI subcircuits sharing 4 reused AND/inverter product terms as common buses; 1 segment strictly NAND-only; 1 segment strictly NOR-only.',
        'Color-coded vertical signal buses modeled in TinkerCAD (Z=White, Y=Orange, X=Yellow, complemented and product-term rails uniquely coded) transferred directly to physical breadboards.',
      ],
      engineeringDecisions: [
        'Converted selected segments to universal NAND/NOR equivalents (removing double inversions) to lower total IC count while retaining AOI where shared product terms saved gates.',
        'Reused the 4 most frequent AND terms as shared bus lines rather than duplicating logic per segment.',
      ],
      challengesAndSolutions: [
        'Initial physical power-up failed despite the myDAQ indicator LED glowing; multimeter probing isolated a faulty USB port starving the rails. Moving to a working port immediately verified 82-73-64.',
      ],
    },
    images: [
      {
        url: './assets/date-of-birth-breadboard.jpg',
        alt: 'Physical breadboard displaying 82-73-64 on 7-segment display',
        caption: 'Completed physical breadboard prototype displaying "82-73-64"',
      },
      {
        url: './assets/date-of-birth-multisim.jpg',
        alt: 'Date of Birth Multisim schematic simulation',
        caption: 'Multisim schematic consolidating shared product-term subcircuits',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Date%20of%20Birth%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Date%20of%20Birth%20Reflection%20-%20Om%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'power-grid-project',
    title: 'Power Grid Project',
    subtitle: 'Steam-Driven Generator Array & Series-Parallel LED Grid',
    station: 'silicon-fab',
    category: 'Power Circuits',
    courseOrContext: 'Principles of Engineering (10th) · BVT',
    date: 'Oct 28, 2022',
    tags: ['Ohm’s Law', 'Series-Parallel', 'Multisim', '3D Printing', 'Multimeter Testing'],
    metrics: [
      { label: 'Theoretical Max', value: '217 LEDs' },
      { label: 'Actual Max Lit', value: '62 LEDs' },
      { label: 'Measured Output', value: '4.0V / 190mA' },
      { label: 'System Efficiency', value: '9.7%' },
    ],
    recruiterSummary:
      'Engineered a steam-engine-driven 5-generator pulley rig and series-parallel LED distribution grid. Compared ideal datasheet math (217 LEDs) against live multimeter measurements (4 V, 190 mA) to build an optimized breadboard grid lighting up to 62 LEDs (60 at full brightness) at 9.7% measured generator efficiency.',
    engineerDetails: {
      overview:
        'Coupled a classroom steam engine to miniature generators via a custom 3D-printed split-clamp pulley mount, then designed and tested the highest-capacity LED load grid supported by real experimental output.',
      architecture: [
        'Power supply: theoretical 2×2 series-parallel generator array rated 1.8 V / 0.87 A each (3.6 V, 1.74 A ideal = 7.83 W).',
        'Mechanical coupling: 3D-printed rectangular holder with 5 generator bores, 5 pulley wheels, and rubber-band drive; revised into a two-piece bolted clamp for retention and belt tension.',
        'Load grid: 31 parallel branches × 2 series LEDs (with 330 Ω resistors) = 62 LEDs total, incrementally verified in batches of 10 at 4 V bench supply before steam-engine run.',
      ],
      engineeringDecisions: [
        'Bench-validated every 10-LED section with a regulated 4 V supply so debugging did not require restarting the steam engine each iteration.',
        'Replaced the first loose single-piece mount with a bolted split-half clamp to tighten grip on generators and increase rubber-band spacing/tension.',
      ],
      optimizationTradeoffs: [
        'Removing one branch (60 LEDs instead of 62) traded peak count for noticeably brighter illumination under the real 0.76 W output ceiling.',
        'Documented the 9.7% efficiency gap between rated generator specs (7.83 W) and measured steam-coupled delivery (0.76 W).',
      ],
    },
    images: [
      {
        url: './assets/power-grid-final.jpg',
        alt: 'Steam engine driving 5 generators connected to 62 LED breadboard grid',
        caption: 'Final steam-powered generator array lighting 62 LEDs across series-parallel breadboards',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Power%20Grid%20Project%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Power%20Grid%20Project%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'copier-jam-detector',
    title: 'Copier Jam Detector',
    subtitle: 'Sequential D Flip-Flop & AOI Fault Latch Circuit',
    station: 'silicon-fab',
    category: 'Sequential Logic',
    courseOrContext: 'Digital Electronics (11th) · BVT',
    date: 'Dec 12, 2023',
    tags: ['D Flip-Flop', '74LS74N', 'K-Mapping', 'AOI Logic', 'Multisim', 'TinkerCAD'],
    metrics: [
      { label: 'Sensors', value: '3 Adjacent (A/B/C)' },
      { label: 'Latch IC', value: '74LS74N (Active-Low CLR)' },
      { label: 'Simulators', value: 'Multisim + TinkerCAD' },
    ],
    recruiterSummary:
      'Sequential fault-latching logic circuit detecting adjacent paper jams across 3 copier sensors (A, B, C). K-map-simplified AOI logic clocks an active-low D flip-flop (74LS74N) that kills the motor LED and latches the jam alarm until a single inverted reset push-button clears the fault.',
    engineerDetails: {
      overview:
        'A copier jams whenever two adjacent paper zones hold sheets simultaneously. The detector latches the jam state so operators can clear the paper safely before restarting the motor with one reset press.',
      architecture: [
        '3 SPDT sensor switches (A, B, C) with indicator LEDs feeding K-map-simplified AOI gates (2× AND / 74LS08D, 1× OR / 74LS32N).',
        'AOI output drives the CLK input of a 74LS74N D flip-flop (D and PR tied high); Q drives Jam LED, Q′ drives Motor LED.',
        'Reset push-button inverted through 74LS04D hex inverter to feed active-low CLR.',
      ],
      engineeringDecisions: [
        'Replaced the reset toggle switch with a momentary push-button plus inverter so users perform a single press instead of flipping a switch off and back on, keeping CLR normally high (1) when unactuated.',
        'Verified full state latching in Multisim before translating to a 220 Ω resistor-protected TinkerCAD breadboard prototype.',
      ],
      challengesAndSolutions: [
        'An unactuated momentary button outputs 0, which would permanently hold active-low CLR in reset; adding a 74LS04 inverter flipped idle state to logic 1.',
      ],
    },
    images: [
      {
        url: './assets/copier-jam-multisim.jpg',
        alt: 'Copier Jam Detector Multisim schematic with 74LS74N flip-flop',
        caption: 'Multisim schematic showing AOI jam-detection logic feeding 74LS74N D flip-flop',
      },
      {
        url: './assets/copier-jam-tinkercad.jpg',
        alt: 'Copier Jam Detector TinkerCAD breadboard simulation',
        caption: 'TinkerCAD virtual breadboard prototype with momentary reset push-button',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Copier%20Jam%20Detector%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Copier%20Jam%20Detector%20-%20Reflection%20-%20Om%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },

  // =========================================================================
  // STATION 3: EMBEDDED LAB BENCH (4 projects)
  // =========================================================================
  {
    id: 'esp32-conveyor-factory-game',
    title: 'ESP32-C6 Conveyor-Belt Factory Game',
    subtitle: 'Real-Time Embedded C Game with Dirty-Cell uLCD Rendering',
    station: 'lab-bench',
    category: 'Embedded Systems',
    courseOrContext: 'ECE 2035 · ESP32-C6 / ESP-IDF',
    date: 'Fall 2026',
    isFlagship: true,
    isNew: true,
    channelLabel: 'CH1',
    featuredOrder: 3,
    tags: ['Embedded C', 'ESP-IDF', 'ESP32-C6', 'uLCD Display', 'Piskel', 'Hardware Audio', 'Git'],
    metrics: [
      { label: 'MCU', value: 'ESP32-C6' },
      { label: 'Sprites', value: '11×11 Piskel BLIT' },
      { label: 'Display Opt.', value: 'prevOcc Diff Cache' },
      { label: 'Audio', value: 'Non-Blocking SFX' },
    ],
    recruiterSummary:
      'Real-time embedded C (ESP-IDF) factory conveyor game running on an ESP32-C6 microcontroller with custom 11×11 pixel-art uLCD sprites (Piskel, uLCD_BLIT). Solved UART display bottlenecking via prevOcc dirty-cell caching and eliminated input stalls using non-blocking speaker SFX.',
    engineerDetails: {
      overview:
        'A fast-paced embedded hardware game combining custom sprite graphics, speed-scaling conveyor belt physics, composite package order validation, a power-up store (slow-motion mode), Meltdown mode, chemical spill obstacles with trip animations, start menu, and a persistent leaderboard.',
      architecture: [
        'Modular firmware split between main.c (game state machine, orders, menu, leaderboard) and conveyor.c (belt physics and dirty-cell rendering).',
        'Custom 11×11 pixel-art sprites authored in Piskel and rendered via uLCD_BLIT, including directional character sprites and chemical spill hazards.',
        'Hardware audio driver triggering pickup, delivery, and error sound effects asynchronously.',
      ],
      engineeringDecisions: [
        'Introduced prevOcc state caching to track cell occupancy across frames and redraw only cells that actually changed.',
        'Decoupled speaker SFX playback from the main polling loop so audio feedback never stalls player button/joystick responsiveness.',
        'Separated gameplay logic from display/physics drivers to simplify debugging and Git collaboration.',
      ],
      optimizationTradeoffs: [
        'Dirty-cell rendering (prevOcc) eliminated severe UART/serial display bottlenecking on the uLCD compared to naive full-screen redraws.',
        'Non-blocking audio trades slightly more state tracking for deterministic input latency during rapid Meltdown-mode pacing.',
      ],
      reflections: [
        'Reinforced how tightly embedded UX depends on profiling real hardware bottlenecks (serial LCD bandwidth and blocking I/O) rather than assuming desktop-style redraw loops scale.',
      ],
    },
    images: [],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'digital-dice',
    title: 'Digital Dice (Discovery Project)',
    subtitle: 'Discrete-IC-to-Arduino Pivot for Group Decision-Making',
    station: 'lab-bench',
    category: 'Microcontroller Prototyping',
    courseOrContext: 'ECE 1100 · Georgia Tech',
    date: 'Nov 11, 2025',
    channelLabel: 'CH2',
    tags: ['Arduino Uno R3', 'C++', 'TinkerCAD', '555 Timer', '7-Segment Display', 'Breadboarding'],
    metrics: [
      { label: 'Range', value: '1 – 6 (RNG)' },
      { label: 'RNG Seed', value: 'analogRead(0)' },
      { label: 'Hardware Pivot', value: 'ICs → Arduino' },
    ],
    recruiterSummary:
      'ECE 1100 discovery project solving group decision paralysis with a physical electronic die. Initially simulated with a 555 timer, 4-bit counter, Schmitt trigger, D flip-flop, and decoder — then pivoted at The Hive Makerspace to an Arduino Uno R3 in C++ with floating-pin RNG seeding when 4-bit counters were unavailable.',
    engineerDetails: {
      overview:
        'Built to replace coin flips and web tools during group choices on campus. Combines digital logic planning with pragmatic hardware adaptation when makerspace parts inventory changed the plan.',
      architecture: [
        'Phase 1 (Discrete IC simulation in TinkerCAD): 555 timer clock pulse → 4-bit binary counter (capped 1–6 via AND reset) → Schmitt trigger & D flip-flop debounce → 7-segment decoder.',
        'Phase 2 (Final Arduino Uno R3 build): Breadboard button + 7-segment display driven in C++ using randomSeed(analogRead(0)) and random(1, 7) to freeze a roll on press.',
      ],
      engineeringDecisions: [
        'Evaluated cascading up/down counters when The Hive lacked 4-bit binary counters, but rejected them due to excessive breadboard footprint and wiring complexity.',
        'Leveraged Python/C fundamentals to pick up Arduino C++ quickly and keep the physical layout compact.',
      ],
      challengesAndSolutions: [
        'Missing 4-bit counters at The Hive blocked the pure-IC build; pivoting to Arduino simulation in TinkerCAD first served as an exact wiring blueprint for the final prototype.',
      ],
    },
    images: [
      {
        url: './assets/final_product_photo.jpeg',
        alt: 'Completed Digital Dice physical Arduino breadboard prototype',
        caption: 'Final working Digital Dice prototype on Arduino Uno R3',
      },
      {
        url: './assets/tinkercad_schematic.png',
        alt: 'Initial TinkerCAD discrete IC schematic with 555 timer',
        caption: 'Initial discrete-IC schematic (555 timer + 4-bit counter + decoder)',
      },
      {
        url: './assets/breadboard_issue.png',
        alt: 'Breadboard space and parts constraint diagram',
        caption: 'Parts constraint triggering the pivot from discrete ICs to Arduino',
      },
      {
        url: './assets/arduino_schematic.png',
        alt: 'Updated Arduino Uno R3 TinkerCAD simulation',
        caption: 'Updated Arduino Uno R3 simulation blueprint',
      },
      {
        url: './assets/code_snippet.png',
        alt: 'Arduino C++ digital dice source code snippet',
        caption: 'C++ roll & display logic using randomSeed(analogRead(0))',
      },
    ],
    links: [
      {
        label: 'View Project Page',
        url: 'https://ompatel257.github.io/ECE-Portfolio/digital-dice.html',
        kind: 'external',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Digital%20Dice%20-%20Project%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'vex-spin-up-robot',
    title: 'VEX Spin-Up Robot',
    subtitle: 'Autonomous Vision-Guided Competition Robot & Pneumatics',
    station: 'lab-bench',
    category: 'Robotics & Control',
    courseOrContext: 'CIM (10th) · BVT',
    date: 'May 12, 2023',
    channelLabel: 'CH3',
    tags: ['VEX V5', 'Pneumatics', 'Vision Sensors', 'Distance Sensor', 'Fusion 360', 'Autonomous Control'],
    metrics: [
      { label: 'Flywheel Speed', value: '3,000 RPM' },
      { label: 'Shot Range', value: '12 ft (Full Field)' },
      { label: 'Expansion', value: '6 String Lines' },
      { label: 'Envelope', value: '18" × 18" × 18"' },
    ],
    recruiterSummary:
      'Built an 18"×18"×18" VEX V5 Spin-Up competition robot featuring a 3,000 RPM dual-motor flywheel (6:1 cartridge + 5:1 gear ratio), rack-gear linear-slide indexer, pneumatic 6-string expansion launcher, dual vision cameras for color-aligned shooting/rollers, and a full Fusion 360 CAD record.',
    engineerDetails: {
      overview:
        'Designed and programmed with a partner under an 8-motor limit and 3-disc capacity cap to score elevated goals, flip field rollers, and expand horizontally in the final 10 seconds.',
      architecture: [
        'Drivetrain: 2-motor tank drive pairing rear traction wheels with front omni wheels for speed and pivot agility.',
        'Intake & Roller: Rubber-band sprocket intake on flexible filed metal strands; roller mechanism coupled to intake motor to stay within the 8-motor cap.',
        'Flywheel & Indexer: Two 6:1 (600 RPM) motors driving a 60T:12T (5:1) reduction for 3,000 RPM with weighted inertia wheel; 36T gear + rack linear-slide indexer.',
        'Endgame Expansion: Dual-acting pneumatic cylinder firing 3 rubber-band-propelled strings per side (6 total).',
        'Sensors & Autonomous: Distance sensor confirms 3-disc stack before firing; two Vision Cameras align flywheel to team goal and stop field rollers on red/blue.',
      ],
      engineeringDecisions: [
        'Replaced solid intake ramps with individual bendable metal strands to slide cleanly under discs.',
        'Swapped a snail-cam indexer (which fought flywheel geometry) for a compact rack-and-pinion linear slide.',
        'Replaced an inconsistent catapult expansion with a pneumatic triple-rubber-band launcher inspired by rubber-band handguns.',
      ],
      optimizationTradeoffs: [
        'Added screw-weighted flywheel inertia mass to stabilize shot velocity across rapid consecutive launches.',
        'Shared the intake motor with the roller arm to preserve motor budget and chassis space.',
      ],
    },
    images: [
      {
        url: './assets/vex-spinup-cover.jpg',
        alt: 'Completed VEX Spin-Up competition robot showing flywheel and expansion string',
        caption: 'VEX Spin-Up robot with weighted flywheel, flexible intake, and string expansion',
      },
      {
        url: './assets/vex-spinup-cad.jpg',
        alt: 'Fusion 360 CAD assembly of VEX Spin-Up robot',
        caption: 'Fusion 360 CAD modeling tracking iterative prototype revisions',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/VEX%20Spin%20Up%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Vex%20Spin%20Up%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },
  {
    id: 'transfer-system-project',
    title: 'Transfer System Project',
    subtitle: 'Sensor-Synchronized Conveyor & Dual Robotic Arm Cell',
    station: 'lab-bench',
    category: 'Automation / Robotics',
    courseOrContext: 'CIM (10th) · BVT',
    date: 'Mar 1, 2023',
    channelLabel: 'CH1',
    tags: ['RobotC', 'VEX Cortex', 'Lynxmotion', 'FlowArm', 'Optical Encoders', 'Ultrasonic Sensors'],
    metrics: [
      { label: 'Robots Integrated', value: '2× Lynxmotion' },
      { label: 'Conveyor Stops', value: '2 Automated' },
      { label: 'Safety', value: 'Async E-Stop Task' },
    ],
    recruiterSummary:
      'Automated VEX Cortex conveyor cell (≥12 in.) synchronized with two Lynxmotion robotic arms via optocoupled digital I/O handshakes. Combined an optical shaft encoder with two ultrasonic range finders for repeatable two-stop positioning and implemented an asynchronous RobotC emergency-stop task.',
    engineerDetails: {
      overview:
        'A miniature manufacturing workcell transferring blocks between two programmed Lynxmotion arms with digital handshaking, flowchart-driven RobotC control, and a bill-of-materials cost optimization.',
      architecture: [
        'Sensors: Two ultrasonic range finders detect block pickup/placement; optical shaft encoder tracks exact angular travel to tighten stop repeatability.',
        'Control: VEX Cortex running RobotC with waitUntil sequencing, digital I/O handshakes, and a dedicated parallel emergency-stop task.',
        'Robotic Arms: Two Lynxmotion arms programmed in FlowArm for pick/place/safe-home cycles synchronized over optocouplers.',
      ],
      engineeringDecisions: [
        'Paired ultrasonic detection with shaft-encoder range checks because range finders alone lacked sufficient positional precision.',
        'Created an independent E-stop task that kills all active tasks regardless of execution step.',
        'Handled active-low optocoupler polarity (0 asserted instead of 1) in Cortex digital handshake logic.',
      ],
      challengesAndSolutions: [
        'Second Lynxmotion arm jittered sporadically during waypoint recording; resolved through careful safe-clearance waypoints above fixtures and iterative capture.',
      ],
    },
    images: [
      {
        url: './assets/transfer-system-overview.jpg',
        alt: 'VEX conveyor transfer system before and after integrating two Lynxmotion robots',
        caption: 'Standalone conveyor (top) upgraded into dual-robot synchronized workcell (bottom)',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Transfer%20System%20Project.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Transfer%20System%20Reflection%20-%20Om%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'blueprint',
  },

  // =========================================================================
  // STATION 5: FOUNDATIONS CORKBOARD (EXACTLY 6 projects)
  // =========================================================================
  {
    id: 'habitat-for-humanity-home',
    title: 'Habitat for Humanity Home Design',
    subtitle: 'Sustainable 900 sq ft Residential Blueprint & Electrical Plan',
    station: 'corkboard',
    category: 'Civil & Architecture',
    courseOrContext: 'CEA (11th) · BVT',
    date: 'Mar 15, 2024',
    tags: ['Autodesk Revit', 'AutoCAD', 'Electrical Plan', 'Hazen-Williams', 'Universal Design'],
    metrics: [
      { label: 'Floor Area', value: '≤900 sq ft' },
      { label: 'Water Pressure', value: '40–80 psi Verified' },
      { label: 'Stormwater', value: '1,600 gal Capture' },
    ],
    recruiterSummary:
      'Designed an accessible, energy-efficient ≤900 sq ft Habitat for Humanity home in Revit with a full AutoCAD electrical plan. Verified residential water head loss (Hazen-Williams), sewer slope, heat loss, 2-yr/24-hr stormwater runoff (1,600-gal rain buckets), and southern solar exposure.',
    engineerDetails: {
      overview:
        'End-to-end residential design balancing strict Habitat affordability, accessibility (5-ft wheelchair turn radii in bedroom and kitchen), and long-term energy efficiency.',
      architecture: [
        'Client survey & bubble diagrams iterated into a dimensioned, code-compliant 2-bedroom floor plan with a 4-ft crawl space foundation.',
        'Revit sheet set covering Site Plan (A101), Floor Plan (A102), Elevations (A103), Kitchen & Bath (A104), Cross Section (A105), and Schedules (A106).',
        'AutoCAD electrical floor plan adhering to GFI wet-zone placement, 6-ft general outlet spacing, and 1–4 ft kitchen counter rules.',
      ],
      engineeringDecisions: [
        'Upgraded exterior walls from 4" to 8" to house structural and insulation layers while preserving interior envelope dimensions.',
        'Oriented home south for passive solar gain and placed windbreak trees west/southwest.',
      ],
    },
    images: [
      {
        url: './assets/habitat-home-cover.jpg',
        alt: 'Habitat for Humanity Autodesk Revit title sheet A100',
        caption: 'Autodesk Revit sheet A100 overview and 3D exterior render',
      },
      {
        url: './assets/habitat-home-electrical.jpg',
        alt: 'Habitat for Humanity AutoCAD electrical plan',
        caption: 'Code-compliant residential electrical plan drafted in AutoCAD',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Habitat%20for%20Humanity%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Habitat%20for%20Humanity%20-%20Project%20Reflection%20-%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: -2,
  },
  {
    id: 'keystone-library-renovation',
    title: 'Keystone Library Renovation',
    subtitle: 'Commercial Code Compliance, Structural Beams & Footings',
    station: 'corkboard',
    category: 'Structural & Civil CAD',
    courseOrContext: 'CEA (11th) · BVT',
    date: 'May 22, 2024',
    tags: ['Autodesk Revit', 'MDSolids', 'Structural Analysis', 'Building Codes', 'Green Roof'],
    metrics: [
      { label: 'Occupancy Class', value: 'Assembly A-3' },
      { label: 'Construction Type', value: 'Type II Non-Comb.' },
      { label: 'Redesigned Footings', value: "8'×8'×2' & 9'×9'×2'" },
    ],
    recruiterSummary:
      'Renovated an existing building into a two-story, ADA-accessible public library with a green roof complying with Noblesville, IN A-3 Type II codes. Evaluated CMU walls, EPDM roofing, cast-in-place composite floors, MDSolids beam shear/moment diagrams, and resized column spread footings.',
    engineerDetails: {
      overview:
        'Commercial renovation balancing architectural programming (elevator, ADA restrooms, meeting rooms, computer stacks, children’s area, mechanical room) with full gravity/snow load structural checks.',
      architecture: [
        'Material selections: fire-resistant CMU walls, EPDM low-slope roof with granular-drainage green roof, and cast-in-place composite concrete floor slab.',
        'Structural checks: hand-calculated reactions, maximum moments, plastic section modulus, and deflection cross-checked in MDSolids.',
        'Foundation analysis: Flood Insurance Rate Map Zone A review (dry floodproofing above base flood elevation) and spread-footing resizing for interior columns on lines 3 (9′×9′×2′) and 4 (8′×8′×2′).',
        'Complete Revit drawing set A-1 through A-6 (floor plans, roof plan, exterior/interior elevations, section views).',
      ],
      engineeringDecisions: [
        'Worked around existing load-bearing interior columns without compromising second-floor or roof integrity.',
        'Chose EPDM membrane for foot-traffic durability and eco-friendliness on the publicly accessible green roof.',
      ],
    },
    images: [
      {
        url: './assets/keystone-elevations.jpg',
        alt: 'Keystone Library Renovation exterior elevations sheet A-4',
        caption: 'Revit sheet A-4 exterior elevations',
      },
      {
        url: './assets/keystone-floorplan.jpg',
        alt: 'Keystone Library Renovation first floor plan sheet A-1',
        caption: 'Revit sheet A-1 first floor layout complying with A-3 egress rules',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Keystone%20Library%20Renovation%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Keystone%20Library%20Renovation%20Reflection%20-%20Patel.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: 1.5,
  },
  {
    id: 'carabiner-pen',
    title: 'Carabiner Pen',
    subtitle: 'Reverse-Engineered Multi-Part Mechanism in Inventor',
    station: 'corkboard',
    category: 'Mechanical CAD',
    courseOrContext: 'Engineering & Robotics · BVT',
    date: 'Mar 2022',
    tags: ['Autodesk Inventor', 'Reverse Engineering', 'Multiview Drawings', 'Exploded Assembly'],
    metrics: [
      { label: 'Sub-Assemblies', value: '3' },
      { label: 'Key Features', value: 'Coil / Sweep / Section' },
    ],
    recruiterSummary:
      'Performed black-box functional analysis and full physical teardown of a spring-loaded carabiner shuttle pen using dial calipers, scale, and water displacement. Modeled every component, coil spring, and sub-assembly in Autodesk Inventor with complete multiview drawings and exploded views.',
    engineerDetails: {
      overview:
        'Full reverse-engineering dossier progressing from functional black-box input/output analysis and structural disassembly chart through parametric CAD assemblies and manufacturing drawings.',
      architecture: [
        '11+ modeled components across 3 sub-assemblies: Carabiner, Pen Body, and Ink Cartridges.',
        'Advanced Inventor features learned: coil feature (torsion/return springs), sweep tool, and section views.',
        'Dimensioned multiview drawing packet documenting every piece plus exploded assembly.',
      ],
      reflections: [
        'Reflected March 3, 2022 (portfolio finalized March 22, 2022): built foundational habits of careful measurement, clear technical communication, and independent CAD troubleshooting.',
      ],
    },
    images: [
      {
        url: './assets/carabiner-pen-exploded.jpg',
        alt: 'Exploded CAD assembly view of the Carabiner Shuttle Pen',
        caption: 'Inventor exploded assembly showing internal springs and plungers',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Carabiner%20Pen%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Carabiner%20Pen%20Portfolio%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: -1,
  },
  {
    id: 'co2-car',
    title: 'CO₂ Car',
    subtitle: '3D-Printed Aerodynamic Dragster & Mass Tradeoff Study',
    station: 'corkboard',
    category: 'CAD & 3D Fabrication',
    courseOrContext: 'Engineering & Robotics · BVT',
    date: 'Apr 2022',
    tags: ['Autodesk Inventor', 'MakerBot 3D Printing', 'Decision Matrix', 'Aerodynamics'],
    metrics: [
      { label: 'Final Mass', value: '135.91 g' },
      { label: 'Fabrication', value: 'MakerBot FDM' },
    ],
    recruiterSummary:
      'Designed, modeled in Inventor, 3D-printed on a MakerBot, and raced a CO₂-powered car (135.91 g assembled). Used a decision matrix and dimensioned drawings to optimize aerodynamics, then diagnosed how print infill/mass impacted race speed versus sleek drag profile.',
    engineerDetails: {
      overview:
        'Complete concept-to-race workflow balancing size/safety rules, aerodynamic surfacing, FDM slicer parameters (infill % and shell count), and head-to-head timing analysis.',
      architecture: [
        'Measured stock wheels/axles with dial calipers; evaluated sketched concepts via weighted decision matrix.',
        'Eliminated flat frontal surfaces and added a stabilizing rear spoiler; produced full part & assembly drawings.',
        'First independent MakerBot slicing tuning infill and shell counts; recorded assembled mass of 135.91 g.',
      ],
      reflections: [
        'Won early heats before losing to lighter cars—an early hands-on lesson that excess mass can outweigh aerodynamic gains.',
      ],
    },
    images: [
      {
        url: './assets/co2-car-assembled.jpg',
        alt: 'Assembled 3D-printed CO2 car prototype',
        caption: 'Completed 135.91 g assembled CO₂ car prototype',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/CO2%20Car%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/CO2%20Car%20Portfolio%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: 2,
  },
  {
    id: 'puzzle-cube',
    title: 'Puzzle Cube',
    subtitle: 'Tolerance-Driven Interlocking Assembly & Retail Packaging',
    station: 'corkboard',
    category: 'CAD & Prototyping',
    courseOrContext: 'Intro to Engineering Design · BVT',
    date: 'Jan 14, 2022',
    tags: ['Autodesk Inventor', 'Dial Calipers', 'Tolerancing', 'Prototyping'],
    metrics: [
      { label: 'Unit Cubes', value: '0.74"–0.76"' },
      { label: 'Assembled Size', value: '2.25" Cube' },
      { label: 'Variations Sketched', value: '20 Concepts' },
    ],
    recruiterSummary:
      'Designed a 5-piece interlocking 2.25" wooden puzzle cube from scrap 0.74"–0.76" hardwood cubes for Fine Office Furniture Inc. Progressed through 20 concept sketches, plastic fit-check prototyping, Inventor CAD/drawings, wooden fabrication, and retail packaging.',
    engineerDetails: {
      overview:
        'Early end-to-end product cycle uniting tolerance measurement, interlocking geometry verification, step-by-step assembly instructions, and point-of-sale packaging.',
      architecture: [
        '5 unique interlocking pieces (4–6 unit cubes each) forming an exact 2.25" cube.',
        'Physical plastic cube prototype validated fit and assembly sequence before cutting/gluing hardwood.',
        'Retail packaging included company branding, UPC, warnings, cost, country of origin, viewing window, and isometric sketch.',
      ],
    },
    images: [
      {
        url: './assets/puzzle-cube-wood.jpg',
        alt: 'Completed colored wooden puzzle cube and individual interlocking pieces',
        caption: 'Finished hardwood interlocking puzzle cube and component pieces',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Puzzle%20Cube%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Puzzle%20Cube%20Project%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: -1.5,
  },
  {
    id: 'automoblox-car',
    title: 'Automoblox Car',
    subtitle: 'Modular Reverse Engineering & Exploded CAD Drawing Set',
    station: 'corkboard',
    category: 'Mechanical CAD',
    courseOrContext: 'Engineering & Robotics · BVT',
    date: 'May 11, 2022',
    tags: ['Autodesk Inventor', 'Dial Calipers', 'Orthographic Drawings', 'Exploded View'],
    metrics: [
      { label: 'Modeled Parts', value: '11 Components' },
      { label: 'Documentation', value: 'Full Drawing Set' },
    ],
    recruiterSummary:
      'Reverse-engineered a modular Automoblox car via dial calipers and reconstructed all 11 sub-components—including body sections, sockets, tires, axles, and windshield—in Autodesk Inventor with full orthographic drawings and an exploded system view.',
    engineerDetails: {
      overview:
        'Focused on precision measurement of curved and hard-to-reach geometry, iterative CAD refinement against the physical toy, and producing clean dimensioned drawings for every part.',
      architecture: [
        'Modeled front end, passenger section, bed section, windshield, removable/double/single socket connectors, wheel, tire, axle, and passenger base insert.',
        'Completed full exploded assembly verifying part clearances and tolerance stack-ups.',
      ],
      reflections: [
        'Reinforced that technical drawings are just as essential as the 3D model because they communicate design intent clearly for fabrication.',
      ],
    },
    images: [
      {
        url: './assets/automoblox-exploded.jpg',
        alt: 'Autodesk Inventor exploded assembly view of Automoblox Car',
        caption: 'Exploded Autodesk Inventor assembly across all 11 reverse-engineered parts',
      },
    ],
    links: [
      {
        label: 'View Portfolio (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Automoblox%20Car%20Portfolio.pdf',
        kind: 'portfolio',
      },
      {
        label: 'View Reflection (PDF)',
        url: 'https://ompatel257.github.io/ECE-Portfolio/Automoblox%20Car%20Reflection.pdf',
        kind: 'reflection',
      },
    ],
    cardStyle: 'polaroid',
    tiltDeg: 1,
  },
];

export function getProjectsByStation(station: StationId): Project[] {
  return PROJECTS.filter((p) => p.station === station);
}

export function getProjectCounts(): Record<StationId, number> {
  return PROJECTS.reduce(
    (acc, project) => {
      acc[project.station] += 1;
      return acc;
    },
    {
      'mission-control': 0,
      'silicon-fab': 0,
      'lab-bench': 0,
      datasheet: 0,
      corkboard: 0,
    } as Record<StationId, number>
  );
}
