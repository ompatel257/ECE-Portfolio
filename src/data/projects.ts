import type { Project, StationId, StationMeta } from '../types/portfolio';

export const STATIONS: StationMeta[] = [
  {
    id: 'mission-control',
    label: 'Mission Control',
    shortLabel: 'Systems',
    code: 'STA-01',
    themeName: 'Control Terminal & Web/Automation',
    description:
      'Full-stack tools, browser data pipelines, and automated QA control software built to clear out manual bottlenecks.',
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
      'Custom VHDL FPGA peripherals, memory-mapped registers, combinational and sequential logic builds, and power circuit testing.',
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
      'Real-time ESP32-C6 embedded C firmware, microcontroller prototyping, VEX autonomous robotics, and sensor-gated conveyor automation.',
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
      'Complete engineering dossier with a one-page resume, verified certifications and honors, layered technical skills, career goals, and contact info.',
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
      'Six earlier engineering archives covering Revit building design, structural calculations, Inventor reverse engineering, and fabrication.',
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
    subtitle: 'Academic Planning and Course-Tracking Web App for GT Lambda Chi Alpha',
    station: 'mission-control',
    category: 'Full-Stack Web App',
    courseOrContext: 'Georgia Tech Lambda Chi Alpha',
    role: 'Solo Full-Stack Engineer',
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
      'Built a full-stack academic planner for Georgia Tech Lambda Chi Alpha with Next.js, Supabase, and Vercel. A client-side pdf.js parser reads DegreeWorks PDFs in the browser and strips GTIDs before any database write.',
    engineerDetails: {
      overview:
        'ChapterMap gives brothers in the chapter a shared, searchable map of majors, threads, minors, and completed terms. Raw DegreeWorks and Banner PDFs stay on the student’s own computer because parsing runs locally inside browser memory.',
      architecture: [
        'Next.js frontend styled with Tailwind CSS, animated with Framer Motion, and deployed live on Vercel.',
        'Browser-side pdf.js parser reading DegreeWorks and Banner PDFs locally to extract majors, threads, minors, terms, courses, and professors.',
        'Supabase PostgreSQL database protected by Row Level Security (RLS) policies with real-time sync across members.',
        'Google OAuth login gated behind chapter invite links so only verified members can access chapter data.',
      ],
      engineeringDecisions: [
        'Ran PDF extraction strictly in the browser and dropped GTIDs before assembling any network request so private student records never hit the backend.',
        'Structured the degree tables for double majors, multiple minors, and multiple Georgia Tech threads like Robotics and Circuit Technology instead of hard-coding one rigid track.',
        'Paired an interactive semester-spine node graph with a spotlight command bar so users can jump straight to a course or filter by professor and term.',
      ],
      optimizationTradeoffs: [
        'Skipping server-side PDF storage shrinks the security surface, cuts backend compute cost, and makes transcript import feel instant.',
        'Putting access rules inside PostgreSQL RLS enforces per-user and chapter permissions at the database layer rather than repeating checks in every frontend route.',
      ],
      reflections: [
        'Building for brothers I see every day made onboarding friction obvious right away. Nobody wants to type 40 classes into a spreadsheet by hand, so letting them drop one PDF and strip their GTID locally made adoption much easier.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Brothers across majors, threads, and minors had no simple, private way to see who had taken a specific course, compare overlapping degree plans, or track progress together without trading awkward screenshots or raw spreadsheets.',
      designProcess: [
        'Mapped out flexible relational tables that handle double majors, multiple minors, and multi-thread Georgia Tech degrees without breaking on transfer credits or unusual schedules.',
        'Built a client-side pdf.js pipeline that parses DegreeWorks and Banner PDFs in browser memory, normalizes terms and professor names, and strips GTIDs before writing anything to Supabase.',
        'Wired Google OAuth behind invite-link gating and locked down every table with PostgreSQL Row Level Security and live sync.',
        'Designed the interactive semester-spine node graph alongside a spotlight command bar for quick filtered course constellation searches.',
      ],
      verificationAndResults: [
        'Deployed live in production on Vercel at chaptermap.vercel.app.',
        'Verified zero raw DegreeWorks PDFs or GTIDs are ever uploaded or stored on the backend.',
      ],
      reflectionFull: [
        'This project reminded me that real adoption comes down to removing friction first. People will gladly use an academic tool when they trust how it handles their transcript and can import everything in a single drop.',
      ],
    },
    storySections: [
      {
        id: 'mission',
        code: '01',
        title: 'Why Brothers Needed One Shared Map',
        body: [
          'Across our chapter, guys were constantly asking who already took a professor, which electives overlapped, or how two threads lined up across semesters. Spreadsheets always went stale after one registration cycle.',
          'Any real tool also had to treat DegreeWorks transcripts carefully, which meant no storing raw PDFs or student IDs on a server.',
        ],
        bullets: [
          'Supports double majors, multiple minors, and multi-thread tracks like Robotics and Circuit Technology.',
          'Zero server-side PDF storage removes file-bucket exposure completely.',
        ],
      },
      {
        id: 'parser',
        code: '02',
        title: 'Client-Side DegreeWorks PDF Parser',
        body: [
          'Using pdf.js right inside browser memory, ChapterMap pulls terms, courses, professors, majors, threads, and minors directly from dropped DegreeWorks and Banner PDFs.',
          'Before any request leaves the laptop, GTIDs and personal identifiers are stripped out so only the clean course graph hits the database.',
        ],
        bullets: [
          'Fast local parsing with zero upload wait time.',
          'Normalization maps messy transcript formatting into consistent database rows.',
        ],
      },
      {
        id: 'architecture',
        code: '03',
        title: 'Semester Spine, RLS, and Live Sync',
        body: [
          'Sign-in runs through Google OAuth with chapter invite-link gating. PostgreSQL Row Level Security handles read and write rules directly in Supabase, and updates sync live across open clients.',
          'The semester-spine node graph pairs with a spotlight command bar so finding peers by course or professor takes two keystrokes.',
        ],
        bullets: [
          'Built with Next.js, Tailwind CSS, and Framer Motion, deployed on Vercel.',
          'Live production link is chaptermap.vercel.app.',
        ],
      },
      {
        id: 'takeaway',
        code: '04',
        title: 'What I Learned Shipping to Peers',
        body: [
          'When you build for friends instead of a grade, you find every rough edge in five minutes. Turning manual class entry into one private PDF drop made the biggest difference in whether people actually came back to use it.',
        ],
      },
    ],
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
    courseOrContext: 'Comark Corporation, R&D Co-op',
    role: 'Project Lead, R&D Co-op',
    date: 'May 2024 – Oct 2025',
    featuredOrder: 4,
    tags: ['Python', 'G-code', 'Flask', 'C', 'CSV Analytics', 'Beagle USB Analyzer'],
    metrics: [
      { label: 'QA Time Cut', value: '94% (8h → 30m)' },
      { label: 'Products Evaluated', value: '600+' },
      { label: 'Defect Types', value: 'Missed / Double' },
    ],
    recruiterSummary:
      'Turned an old 3D printer into an automated touchscreen QA rig at Comark LLC. Python, G-code, and a Flask web UI cut manual test time by 94% (8 hours down to 30 minutes) across 600+ displays.',
    engineerDetails: {
      overview:
        'Repurposed an idle 3D printer head into a programmable stylus gantry that runs the same touch checks technicians used to perform by hand on military displays. Certain details stay out of this public write-up because of a Comark NDA.',
      architecture: [
        'Motion layer uses parametric G-code generated straight from screen width, height, and point spacing, loaded onto the printer via SD card.',
        'Flask web portal collects dimensions, spacing, and test checkboxes, outputting both runnable G-code and a predicted-coordinates CSV.',
        'Verification compares predicted CSV points against live X and Y touch captures from a Beagle USB analyzer to emit an anomaly-highlighted accuracy report.',
      ],
      engineeringDecisions: [
        'Started by hand-writing G-code to verify perimeter accuracy on the bed before automating sweeps in Python with for-loops and pass counters.',
        'Added a four-line lift-and-tap sequence on grid tests so the head leaves the screen between every touch and catches double-click faults where one tap registers twice.',
        'Built the Flask web UI so anyone on the floor can generate tests and upload Beagle CSV files without ever opening Python code.',
      ],
      optimizationTradeoffs: [
        'Replacing 8 hours of repetitive manual tapping cut QA time by 94% down to 30 minutes while removing fatigue errors and keeping runs repeatable across 600+ products.',
        'Keeping test patterns modular makes it quick to adjust sweep spacing for new customer display sizes or add extra routines later.',
      ],
      reflections: [
        'Turning a slow manual check into a tool anyone could run was the most rewarding part of my co-op. My reflection was reviewed and approved by Jarrett Schroeder, Electrical Engineer at Comark LLC, on January 7, 2025.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Before shipping ruggedized displays for harsh military environments, one technician had to tap and drag across each screen for hours by hand to catch dead spots, coordinate drift, and double clicks. Comark needed a repeatable automated rig using existing shop hardware.',
      designProcess: [
        'Started with hand-written G-code files on an SD card to confirm the old 3D printer head could travel cleanly across every corner of the bed.',
        'Asked my supervisor which checks mattered most and learned they ran top-to-bottom, left-to-right, diagonal, and every-pixel tap tests looking specifically for missed touches and double clicks.',
        'Moved the movement math into Python using screen width and height as min and max bounds, swapping X and Y axes to reuse horizontal sweep code for vertical passes.',
        'Added a four-line lift-off sequence for discrete grid taps so the stylus physically lifted off the screen between points just like a human finger.',
        'Wrapped the generator in a Flask web page that creates both the G-code file and a ground-truth predicted CSV, then accepts an uploaded Beagle USB analyzer CSV to highlight missed touches, double clicks, and off-target taps.',
      ],
      verificationAndResults: [
        'Cut manual QA time by 94%, dropping runs from roughly 8 hours down to 30 minutes across 600+ products.',
        'Generated client-ready accuracy reports and anomaly-highlighted CSVs proving displays met test standards.',
        'Public reflection approved by Jarrett Schroeder, Electrical Engineer at Comark LLC, on January 7, 2025.',
      ],
      reflectionFull: [
        'This project turned a slow manual process into something faster, more reliable, and repeatable. It taught me how to repurpose hardware like a 3D printer in a new way, tie it cleanly to Python and Flask, and automate CSV comparison instead of checking points by eye. Taking feedback straight from my supervisor and turning it into real features on the page also showed me what good engineering collaboration looks like.',
      ],
    },
    storySections: [
      {
        id: 'nda-problem',
        code: '01',
        title: 'From 8 Hours of Tapping to Automated QA',
        body: [
          'Comark displays go into harsh military environments, so every touchscreen had to be checked thoroughly before shipment. One person used to sit there tapping and dragging for up to 8 hours per unit.',
          'Because of an NDA I can only share approved details here, but the core rig started with a simple idea. Take an idle 3D printer and make its head run the exact same paths automatically.',
        ],
      },
      {
        id: 'gantry-gcode',
        code: '02',
        title: 'Hand-Written G-Code to Python Sweeps',
        body: [
          'At first I typed G-code commands by hand, saved them to an SD card, and traced the printer bed edges to prove accuracy. Once movement worked, I realized Python could generate every coordinate straight from screen width and height.',
        ],
        bullets: [
          'Horizontal passes step up one pixel per loop, and vertical passes swap X and Y values.',
          'Diagonal sweeps verify corner-to-corner tracking consistency.',
          'Discrete grid taps add four lift-off lines so every point tests separately for double clicks.',
        ],
      },
      {
        id: 'flask-beagle',
        code: '03',
        title: 'Flask Web Portal and Beagle USB Diffing',
        body: [
          'I did not want coworkers editing Python just to test a new screen size, so I built a Flask page asking for width, height, point spacing, and test checkboxes.',
          'Submitting builds both the G-code file and a predicted CSV of target points. After a run, the Beagle USB analyzer records real touch X and Y coordinates like a mouse, and uploading that CSV outputs an accuracy report highlighting every missed touch or double click.',
        ],
      },
      {
        id: 'impact',
        code: '04',
        title: '94% Time Saved and Approved Under NDA',
        body: [
          'Testing dropped from 8 hours down to 30 minutes across 600+ products with far less human error. The exported CSV report also gives clients clear proof that each screen passed.',
          'Reflection reviewed and approved by Jarrett Schroeder, Electrical Engineer at Comark LLC, on January 7, 2025.',
        ],
      },
    ],
    images: [],
    links: [],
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
    courseOrContext: 'ECE 2031, Altera DE10-Lite',
    role: 'RTL & FPGA Systems Engineer',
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
      'Built a custom VHDL timer peripheral for the SCOMP soft-core processor on an Altera DE10-Lite FPGA. It maps five 16-bit registers from 0x70 to 0x74 onto a 10 Hz clock so programs run three hardware timers in parallel without delay loops.',
    engineerDetails: {
      overview:
        'Software delay loops freeze SCOMP while counting and drift whenever branches take uneven cycles. This peripheral gives assembly programs three independent hardware channels for elapsed time, one-shot countdowns, and periodic event tracking, plus one register for status flags and software reset.',
      architecture: [
        'Five memory-mapped 16-bit I/O registers across 0x70 through 0x74 sharing a unified 10 Hz tick clock.',
        'Clean SCOMP IN and OUT bus interface using explicit address-decode strobes and muxed readback.',
        'Clear VHDL signal naming such as channel0_run, select70, holdData, and read_data so teammates could read the RTL fast.',
        'Verification spanned ModelSim waveform simulation, Intel Quartus Prime synthesis, and live Altera DE10-Lite hardware testing.',
      ],
      registerMap: [
        {
          address: '0x70',
          name: 'CH0_STOPWATCH',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Pauseable stopwatch (how long)',
          details:
            'Bit 0 controls run or pause, and Bit 1 clears the count. Reads return elapsed 10 Hz ticks and hold steady whenever paused.',
        },
        {
          address: '0x71',
          name: 'CH1_COUNTDOWN',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'One-shot countdown (is it done)',
          details:
            'Writing loads target ticks that count down to zero and stop without underflowing. Reads return ticks remaining.',
        },
        {
          address: '0x72',
          name: 'CH2_PERIOD',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Periodic interval configuration',
          details: 'Sets how many 10 Hz ticks pass between completed Channel 2 periodic events.',
        },
        {
          address: '0x73',
          name: 'CH2_EVENTS',
          bits: '[15:0]',
          access: 'R',
          purpose: 'Periodic event counter (how many times)',
          details:
            'A latched acknowledgement read returns newly completed periods and clears unread events automatically without resetting the running tick counter.',
        },
        {
          address: '0x74',
          name: 'TIMER_STATUS',
          bits: '[15:0]',
          access: 'R/W',
          purpose: 'Unified status and master reset',
          details:
            'Reading returns flags across all three channels without changing state. Writing any value resets every timer in one instruction instead of pressing KEY0 on the board.',
        },
      ],
      engineeringDecisions: [
        'Used latched acknowledgement reads on 0x73 so software does not drop or double-count completed periods while the internal phase counter keeps ticking in the background.',
        'Mapped any write to 0x74 as a single-instruction global reset so assembly test programs can restart cleanly without someone reaching for physical KEY0.',
        'Added saturation protection on the counters so long runs stop cleanly at zero or max instead of wrapping around silently.',
      ],
      optimizationTradeoffs: [
        'Moving timing out of CPU loops frees SCOMP instructions for real control logic and keeps resolution steady at 0.1 seconds per tick regardless of code path length.',
        'Tracked milestones with a Gantt chart across RTL drafting, ModelSim testbenches, Quartus synthesis, and DE10-Lite integration.',
      ],
      challengesAndSolutions: [
        'Bad bus decoding can cause ghost reads or wipe flags by accident. Splitting decode strobes like select70 and keeping 0x74 reads non-destructive prevented side effects during polling.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Busy-wait delay loops on SCOMP tie up the whole processor and lose timing accuracy whenever branches run different instruction counts. ECE 2031 needed a clean multi-channel hardware timer peripheral that offloads stopwatch, countdown, and periodic pacing onto concurrent FPGA logic.',
      designProcess: [
        'Organized the register contract around five 16-bit addresses from 0x70 to 0x74 driven by one 10 Hz tick clock, letting each channel answer a plain timing question.',
        'Wrote readable VHDL with explicit decode signals (channel0_run, select70, holdData, read_data) and saturation protection to block underflow and wraparound bugs.',
        'Built latched acknowledgement behavior on 0x73 so reading completed periodic events clears the unread count without disturbing the live phase accumulator.',
        'Tracked every stage on a Gantt chart through ModelSim waveform tests, Quartus synthesis, and physical DE10-Lite board bring-up.',
      ],
      verificationAndResults: [
        'Confirmed clean IN and OUT bus handshakes, pause/resume/clear stopwatch holds, zero-floor countdown saturation, latched event reads, and single-instruction reset via 0x74.',
      ],
      reflectionFull: [
        'Keeping the register contract predictable made debugging way easier. When only 0x73 clears on read and one OUT instruction to 0x74 resets everything without pressing KEY0, both ModelSim checks and assembly drivers stay easy to follow.',
      ],
    },
    storySections: [
      {
        id: 'bus-motivation',
        code: '01',
        title: 'Moving Off SCOMP Software Delay Loops',
        body: [
          'Counting delays inside SCOMP assembly locks up the processor and drifts every time a branch runs an extra instruction. Offloading timing to FPGA hardware lets code keep running while three timers tick in parallel.',
          'All five 16-bit registers share a 10 Hz clock, so each tick equals 0.1 seconds with over an hour of range before filling a 16-bit counter.',
        ],
      },
      {
        id: 'register-map',
        code: '02',
        title: 'Five Memory-Mapped Registers (0x70 to 0x74)',
        body: [
          'Every channel answers one simple question for assembly drivers, how long, is it done, and how many times. You can test saturation, latched event clearing, and single-instruction reset right in the simulator below.',
        ],
        bullets: [
          '0x70 CH0_STOPWATCH (R/W) uses Bit 0 for run/pause and Bit 1 to clear while holding elapsed ticks.',
          '0x71 CH1_COUNTDOWN (R/W) loads target ticks and saturates at zero without underflowing.',
          '0x72 CH2_PERIOD (R/W) configures the tick interval for periodic events.',
          '0x73 CH2_EVENTS (R) returns completed periods and clears unread events without resetting phase.',
          '0x74 TIMER_STATUS (R/W) reads channel flags safely and resets every timer on any write.',
        ],
      },
      {
        id: 'rtl-craft',
        code: '03',
        title: 'Readable VHDL and Safe Bus Decoding',
        body: [
          'I stuck with plain signal names like channel0_run, select70, holdData, and read_data so anyone reading the entity could trace IN and OUT strobes fast without guessing.',
          'Adding software reset on 0x74 also saved constant button presses on KEY0 during board testing.',
        ],
      },
      {
        id: 'verification',
        code: '04',
        title: 'ModelSim, Quartus, and DE10-Lite Testing',
        body: [
          'A Gantt chart kept our team on schedule across RTL drafting, ModelSim simulation waveforms, Intel Quartus Prime synthesis, and live hardware validation on the Altera DE10-Lite FPGA.',
        ],
      },
    ],
    videos: [
      {
        src: './videos/timer_demo.mp4',
        title: 'DE10-Lite FPGA Live Hardware Demo',
        caption: 'SCOMP soft-core driving timer registers 0x70 to 0x74 on a 10 Hz clock.',
        durationLabel: '7m 51s',
        expectedFilePath: 'public/videos/timer_demo.mp4',
      },
    ],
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
    courseOrContext: 'Digital Electronics (11th), BVT',
    role: 'Digital Logic Designer',
    date: 'Sep 28, 2023',
    tags: ['Boolean Algebra', 'AOI Logic', 'Multisim', 'TinkerCAD', '74LS08 / 74LS32'],
    metrics: [
      { label: 'Gate Reduction', value: '77% Fewer' },
      { label: 'Un-simplified', value: '35 Gates' },
      { label: 'Simplified', value: '8 Gates (0 NOT)' },
    ],
    recruiterSummary:
      'Built a 4-member electronic voting circuit with President tie-breaking using 2-input AOI gates. Boolean algebra cut the logic from 35 gates down to 8 (VST + PV + PS + PT), removing every inverter.',
    engineerDetails: {
      overview:
        'Designed to replace error-prone paper ballots for a four-member cabinet made up of the President, Vice President, Secretary, and Treasurer. Any three yes votes pass, and a 2 to 2 tie passes when the President votes yes.',
      architecture: [
        'Binary truth table across inputs P, V, S, and T identifying all 8 positive minterms.',
        'Un-simplified SOP required 24 AND gates, 7 OR gates, and 4 inverters for 35 total gates.',
        'Simplified SOP collapsed to Decision = VST + PV + PS + PT using just 5 AND gates, 3 OR gates, and zero inverters.',
        'Physical breadboard build wired with two 74LS08 Quad AND ICs, one 74LS32 Quad OR IC, four switches, and one output LED.',
      ],
      engineeringDecisions: [
        'Simulated both the raw 35-gate circuit and the simplified 8-gate version in MultiSIM so I could prove identical outputs before comparing chip count.',
        'Drafted a color-coded TinkerCAD layout before touching physical wire, which made breadboard assembly quick and easy to trace.',
      ],
      optimizationTradeoffs: [
        'Cutting 27 gates (77% fewer) drops part cost, shrinks board space, lowers propagation delay, and speeds up manufacturing.',
      ],
      reflections: [
        'This was my first full digital electronics build from truth table and Boolean proofs through MultiSIM, TinkerCAD, and real TTL chips. Seeing 35 gates shrink to 8 made simplification feel practical instead of just algebra homework.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Paper ballots can get over-counted or under-counted and cause election disputes. The brief asked for a strictly 2-input AOI voting machine counting four cabinet votes (President, Vice President, Secretary, Treasurer) with the President acting as the tie-breaker, finished on a breadboard by September 29, 2023.',
      designProcess: [
        'Built the binary truth table first, marking every row with three yes votes or two yes votes including the President as a positive minterm.',
        'Wrote out the un-simplified SOP equation and modeled it in MultiSIM (24 AND, 7 OR, and 4 inverters) so I had a working baseline to compare against.',
        'Worked through Boolean algebra theorems including commutative, associative, distributive, consensus, and DeMorgan rules to reduce the equation to Decision = VST + PV + PS + PT.',
        'Verified the 8-gate simplified design in MultiSIM, created a color-coded TinkerCAD virtual breadboard with zero wasted wire, and built the final hardware with two 74LS08 ICs and one 74LS32 IC.',
      ],
      verificationAndResults: [
        'Achieved a 77% gate reduction from 35 gates down to 8 gates with zero inverters needed.',
        'Stepped through every binary input combination on the physical switches and verified the decision LED matched the truth table.',
      ],
      reflectionFull: [
        'This project taught me how to organize a larger electronics build step by step. Practicing truth tables, Boolean theorems, MultiSIM, TinkerCAD, and physical TTL wiring all together showed me why fewer gates directly mean cheaper, smaller, and faster hardware.',
      ],
    },
    storySections: [
      {
        id: 'brief-truth-table',
        code: '01',
        title: 'Replacing Paper Ballots with a 35-Gate Baseline',
        body: [
          'The cabinet had four voters, President (P), Vice President (V), Secretary (S), and Treasurer (T). A vote passes on three or more yes votes, or on a 2 to 2 tie when the President votes yes.',
          'Adding all 8 positive minterms straight off the truth table took 24 AND gates, 7 OR gates, and 4 inverters. That baseline worked in MultiSIM, but it was far too big to build comfortably.',
        ],
        bullets: [
          'Strictly limited to 2-input AND, OR, and inverter gates.',
          'Un-simplified equation was P′SVT + PV′ST + PVS′T + PVST′ + PVST + PV′S′T + PV′ST′ + PVS′T′.',
        ],
        imageIndex: 4,
      },
      {
        id: 'boolean-derivation',
        code: '02',
        title: 'Boolean Theorems Cut 77% of the Gates',
        body: [
          'Working through Boolean algebra felt a lot like writing geometry proofs. Applying distributive, consensus, and DeMorgan rules collapsed those 8 minterms down to 4 clean terms.',
          'Once simplified to Decision = VST + PV + PS + PT, every single inverter disappeared.',
        ],
        bullets: [
          'Gate count dropped from 35 down to 8 (5 AND, 3 OR, 0 inverters).',
          'Fewer chips means less space, lower build cost, and faster signal travel.',
        ],
        imageIndex: 3,
      },
      {
        id: 'multisim-tinkercad',
        code: '03',
        title: 'MultiSIM Check and Color-Coded TinkerCAD',
        body: [
          'Testing in MultiSIM and TinkerCAD first let me make mistakes without wasting wires or frying parts. I re-checked every binary input combo against the truth table before moving to hardware.',
        ],
        imageIndex: 1,
      },
      {
        id: 'hardware-ethics',
        code: '04',
        title: 'Physical TTL Build and Trust Question',
        body: [
          'Wiring the final board was much faster than expected because I just followed my TinkerCAD picture with two 74LS08 Quad AND chips, one 74LS32 Quad OR chip, four switches, and an LED.',
          'The portfolio also asked whether we should trust electronic voting machines. Even a tiny circuit shows why hardware has to stay verifiable and transparent if people are going to rely on the count.',
        ],
        imageIndex: 0,
      },
    ],
    images: [
      {
        url: './assets/extracted/majority-vote-circuit/fig-01.webp',
        alt: 'Physical Majority Vote TTL breadboard on Digilent myDigital Protoboard',
        caption: 'Physical TTL breadboard using two 74LS08 ICs and one 74LS32 IC.',
        presentation: 'photo',
        figLabel: 'FIG 01 // TTL BREADBOARD',
      },
      {
        url: './assets/extracted/majority-vote-circuit/fig-02.webp',
        alt: 'Simplified Multisim schematic for Decision = VST + PV + PS + PT',
        caption: 'Simplified MultiSIM schematic using 5 AND, 3 OR, and zero inverters.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // SIMPLIFIED MULTISIM',
      },
      {
        url: './assets/extracted/majority-vote-circuit/fig-03.webp',
        alt: 'Color-coded TinkerCAD breadboard layout',
        caption: 'Color-coded TinkerCAD virtual breadboard mapped before physical wiring.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // TINKERCAD LAYOUT',
      },
      {
        url: './assets/extracted/majority-vote-circuit/fig-04.webp',
        alt: 'Handwritten Boolean algebra simplification derivation',
        caption: 'Handwritten Boolean theorem steps cutting 8 minterms down to 4.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // BOOLEAN DERIVATION',
      },
      {
        url: './assets/extracted/majority-vote-circuit/fig-05.webp',
        alt: 'Un-simplified 35-gate Multisim baseline schematic',
        caption: 'Un-simplified 35-gate MultiSIM baseline before Boolean reduction.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // BASELINE MULTISIM',
      },
      {
        url: './assets/extracted/majority-vote-circuit/fig-06.webp',
        alt: 'Initial hand sketch of un-simplified gate logic',
        caption: 'First hand sketch turning raw SOP minterms into gates.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // HAND SKETCH',
      },
    ],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'date-of-birth-display',
    title: 'Date of Birth Display',
    subtitle: '7-Segment Combinational Decoder (AOI, NAND & NOR)',
    station: 'silicon-fab',
    category: 'Digital Logic',
    courseOrContext: 'Digital Electronics (11th), BVT',
    role: 'Digital Logic Designer',
    date: 'Oct 19, 2023',
    tags: ['K-Mapping', 'NAND / NOR Logic', '7-Segment Display', 'Multisim', 'TinkerCAD', 'myDAQ'],
    metrics: [
      { label: 'Target Output', value: '82-73-64' },
      { label: 'Logic Families', value: 'AOI / NAND / NOR' },
      { label: 'Resistors', value: '150–270 Ω' },
    ],
    recruiterSummary:
      'Built a 3-bit 7-segment display circuit showing "82-73-64" using K-map simplified AOI, NAND-only, and NOR-only logic. Color-coded shared buses kept the physical multi-breadboard build clean.',
    engineerDetails: {
      overview:
        'Built to demonstrate the Birthday Paradox by stepping through three binary switches (X, Y, Z) from 0 to 7 to render the digits and dashes of 82-73-64 using strictly 2-input gates.',
      architecture: [
        'Three-input truth table driving segments A through G across all eight binary combinations.',
        'Individual Karnaugh maps simplified every segment equation before drawing gates.',
        'Five AOI subcircuits share four reused AND and inverter product terms as buses, paired with one NAND-only segment and one NOR-only segment.',
        'MultiSIM bus layout translated into color-coded vertical wires across TinkerCAD and physical breadboards.',
      ],
      engineeringDecisions: [
        'Picked NAND-only and NOR-only conversions where a single chip family reduced extra ICs, while keeping AOI on five segments so four repeated AND terms could be shared instead of inverting every input three times.',
        'Ran vertical color-coded signal buses down multiple breadboards copied straight from MultiSIM’s bus tool so debugging stayed straightforward.',
      ],
      challengesAndSolutions: [
        'The first live test showed zero output even though the myDAQ power LED was glowing. Probing the rails with a multimeter revealed nothing was getting power because the USB port was faulty, and switching sockets brought "82-73-64" right up.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Build a 7-segment display circuit illustrating the Birthday Paradox by reading binary inputs X, Y, and Z from 0 to 7 and outputting "82-73-64". Constraints required 2-input gates only, 150 to 270 Ω resistors, at least one NAND-only segment, and at least one NOR-only segment.',
      designProcess: [
        'Mapped all eight binary counts onto segments A through G in a truth table based on which LED bars stay lit for each digit and dash.',
        'Filled out a Karnaugh map for every segment, grouping isolated ones, pairs, quads, and octets to trim repeated terms.',
        'Separated four frequently repeated AND gates and inverters into shared subcircuit buses inside MultiSIM to keep IC count low across the five AOI segments.',
        'Converted one segment strictly to NAND gates and another strictly to NOR gates by replacing AOI gates and canceling double inversions.',
        'Mirrored the MultiSIM bus concept in TinkerCAD using vertical color-coded wires before building alphabetically subcircuit by subcircuit on real breadboards.',
      ],
      verificationAndResults: [
        'Isolated a dead power rail caused by a faulty USB port using a multimeter even though the myDAQ light still turned on.',
        'After moving to a working USB port and adding the NAND and NOR boards, every input combination matched the truth table and displayed "82-73-64" cleanly.',
      ],
      reflectionFull: [
        'Planning shared signal buses before cutting wire saved hours on a multi-breadboard build. That dead USB port also taught me not to trust a status LED alone. Checking power rails with a multimeter first saves a ton of guessing.',
      ],
    },
    storySections: [
      {
        id: 'truth-kmaps',
        code: '01',
        title: 'Truth Table and Seven Karnaugh Maps',
        body: [
          'Counting in binary from 000 to 111 steps the display through "82-73-64". For a 2, segments F and C stay off while the rest turn on, and every other digit followed the same rule.',
          'Each segment got its own K-map so I could group pairs, quads, and octets to eliminate repeat wiring before picking chips.',
        ],
        imageIndex: 2,
      },
      {
        id: 'nand-nor-conversion',
        code: '02',
        title: 'Mixing AOI, NAND-Only, and NOR-Only',
        body: [
          'To convert a circuit to NAND or NOR, I drew the AOI version first, swapped each gate for its NAND or NOR counterpart, and crossed out double inversions.',
          'Keeping five segments in AOI made sense here because four common AND gates and inverters were reused across multiple outputs, while universal gates would have needed three gates just to invert one signal.',
        ],
        imageIndex: 3,
      },
      {
        id: 'multisim-bus',
        code: '03',
        title: 'Color-Coded Vertical Signal Buses',
        body: [
          'Inspired by MultiSIM’s bus tool, I ran long vertical wire lanes down the breadboards so every chip could tap the exact same rail. Wire colors mapped Z white, Y orange, X yellow, inverted signals green, light blue, and blue, and shared terms pink, brown, grey, and purple.',
        ],
        imageIndex: 4,
      },
      {
        id: 'bringup-debug',
        code: '04',
        title: 'The Glowing myDAQ Trap and Multimeter Fix',
        body: [
          'When I powered up the AOI half to test, nothing lit up even though the myDAQ indicator LED was on. That was confusing until a multimeter showed zero voltage on the breadboard rails.',
          'The USB port itself was faulty. Moving the cable to a different socket fixed everything immediately, and once the NAND and NOR segments went in, the display read "82-73-64" cleanly.',
        ],
        imageIndex: 0,
      },
    ],
    images: [
      {
        url: './assets/extracted/date-of-birth-display/fig-01.webp',
        alt: 'Physical dual-breadboard displaying digit 8 on 7-segment display',
        caption: 'Physical dual-breadboard prototype showing 8 in the 82-73-64 sequence.',
        presentation: 'photo',
        figLabel: 'FIG 01 // BREADBOARD LIVE',
      },
      {
        url: './assets/extracted/date-of-birth-display/fig-02.webp',
        alt: 'Consolidated Multisim schematic driving 7-segment display',
        caption: 'MultiSIM schematic sharing four common AND and inverter buses.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // MULTISIM SCHEMATIC',
      },
      {
        url: './assets/extracted/date-of-birth-display/fig-03.webp',
        alt: 'Handwritten Karnaugh maps for segments A through G',
        caption: 'Handwritten Karnaugh map sheets simplifying segments A through G.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // K-MAPS A-G',
      },
      {
        url: './assets/extracted/date-of-birth-display/fig-04.webp',
        alt: 'Hand-drawn AOI, NAND-only, and NOR-only conversion sketches',
        caption: 'AOI to NAND-only and NOR-only equivalent conversion sketches.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // NAND/NOR SKETCH',
      },
      {
        url: './assets/extracted/date-of-birth-display/fig-05.webp',
        alt: 'TinkerCAD multi-breadboard vertical bus wiring blueprint',
        caption: 'TinkerCAD layout mapping 10 color-coded vertical signal buses.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // TINKERCAD BUSES',
      },
      {
        url: './assets/extracted/date-of-birth-display/fig-06.webp',
        alt: 'Physical breadboard displaying digit 6 in test sequence',
        caption: 'Physical breadboard test check rendering digit 6 cleanly.',
        presentation: 'photo',
        figLabel: 'FIG 06 // SEQUENCE CHECK',
      },
    ],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'power-grid-project',
    title: 'Power Grid Project',
    subtitle: 'Steam-Driven Generator Array & Series-Parallel LED Grid',
    station: 'silicon-fab',
    category: 'Power Circuits',
    courseOrContext: 'Principles of Engineering (10th), BVT',
    role: 'Power Systems & CAD Teammate',
    date: 'Oct 28, 2022',
    tags: ['Ohm’s Law', 'Series-Parallel', 'Multisim', '3D Printing', 'Multimeter Testing'],
    metrics: [
      { label: 'Theoretical Max', value: '217 LEDs' },
      { label: 'Actual Max Lit', value: '62 LEDs' },
      { label: 'Measured Output', value: '4.0V / 190mA' },
      { label: 'System Efficiency', value: '9.7%' },
    ],
    recruiterSummary:
      'Coupled a steam engine to five generators with a 3D-printed split-clamp pulley mount. Compared theoretical math (217 LEDs) against measured output (4 V, 190 mA) to light 62 LEDs at 9.7% efficiency.',
    engineerDetails: {
      overview:
        'Connected a classroom steam engine to miniature generators via a custom 3D-printed pulley holder, then built the largest series-parallel LED grid the real measured output could drive.',
      architecture: [
        'Theoretical 2 by 2 series-parallel generator array using 1.8 V, 0.87 A rated units gave 3.6 V and 1.74 A (7.83 W ideal).',
        '3D-printed holder with five generator bores, five pulley wheels, and rubber-band belts driven off the steam engine, later revised into a bolted split-half clamp.',
        'Final load grid wired 31 parallel branches with 2 LEDs in series per branch and 330 Ω resistors, totaling 62 LEDs.',
      ],
      engineeringDecisions: [
        'Replaced the loose single-piece mount and unused clip with a split top-and-bottom bolted clamp that spaced generators farther apart to add belt tension.',
        'Tested breadboards every 10 LEDs on a 4 V bench supply so we did not have to fire up the steam engine for every wiring check.',
      ],
      optimizationTradeoffs: [
        'Dropping one branch (60 LEDs instead of 62) traded two LEDs off the peak count for noticeably brighter light under the real 0.76 W output.',
        'Compared ideal output (7.83 W) against live steam-coupled delivery (0.76 W) to quantify the real 9.7% efficiency.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Build a mechanical coupling from a steam engine to five miniature generators and design a series-parallel LED grid that lights as many LEDs as possible based on actual measured power.',
      designProcess: [
        'Practiced calculating max LEDs in series, parallel, and series-parallel using a 12 V, 1 A supply and checked every answer in MultiSIM.',
        'Computed an ideal upper bound from generator specs (1.8 V, 0.87 A each), giving a 3.6 V and 1.74 A array theoretically able to run 217 single-LED branches.',
        'Printed a five-hole generator holder with pulley wheels and rubber bands, then redesigned it after the first test showed generators slipping out and weak band tension. Splitting it into bolted top and bottom halves fixed both issues.',
        'Measured real output at 4 V and 190 mA with a multimeter, found two LEDs worked in series while three did not, and redesigned the breadboards into 31 branches of 2 LEDs (62 total) at 0.006 A per branch.',
      ],
      verificationAndResults: [
        'Tested every 10-LED section safely on a 4 V bench source before connecting the steam engine.',
        'All 62 LEDs lit live on steam power (60 looked noticeably brighter). Dividing 0.76 W measured by 7.83 W rated gave 9.7% efficiency.',
      ],
      reflectionFull: [
        'Seeing datasheet math say 217 LEDs while the real rig powered 62 at 9.7% efficiency made bench measurements stick with me. Theory sets the ceiling, but friction and real parts decide what actually lights up.',
      ],
    },
    storySections: [
      {
        id: 'theory-baseline',
        code: '01',
        title: 'Ideal Generator Math and 217-LED Ceiling',
        body: [
          'First we modeled series, parallel, and series-parallel limits in MultiSIM, proving series-parallel makes the best use of a supply.',
          'Using rated generator specs (1.8 V and 0.87 A each), a 2 by 2 array gives 3.6 V and 1.74 A. Even knowing we would never hit it with real belt friction, 217 LEDs gave us a clean number to compare against.',
        ],
        imageIndex: 3,
      },
      {
        id: 'pulley-rig',
        code: '02',
        title: 'Redesigning the 3D-Printed Pulley Mount',
        body: [
          'Our first printed block held the generators too loosely, kept the rubber bands slack, and had a clip we did not even need.',
          'Splitting the holder into top and bottom halves let us bolt it tight around each generator and spread the holes farther apart so the belts gripped cleanly.',
        ],
        imageIndex: 0,
      },
      {
        id: 'empirical-redesign',
        code: '03',
        title: 'Multimeter Testing and the 62-LED Redesign',
        body: [
          'Under real steam power, the multimeter read 4 V and 190 mA. Tests showed two LEDs could run in series while three would not.',
          'At 0.006 A per branch, 0.19 A supported 31 branches, giving 62 LEDs total across the breadboards.',
        ],
        imageIndex: 4,
      },
      {
        id: 'final-validation',
        code: '04',
        title: 'Bench Checks and 9.7% Measured Efficiency',
        body: [
          'We checked every 10 LEDs with a 4 V bench supply so we did not have to restart the steam engine after each step. On the final run all 62 lit dimly, and pulling one branch (60 LEDs) gave full brightness.',
          'Comparing 0.76 W delivered against 7.83 W rated came out to 9.7% real efficiency.',
        ],
        imageIndex: 1,
      },
    ],
    images: [
      {
        url: './assets/extracted/power-grid-project/fig-01.webp',
        alt: 'Steam engine driving 5 generators wired to LED breadboard grid',
        caption: 'Steam engine coupled to five generators on the split-clamp pulley rig.',
        presentation: 'photo',
        figLabel: 'FIG 01 // STEAM TEST RIG',
      },
      {
        url: './assets/extracted/power-grid-project/fig-02.webp',
        alt: 'Close-up of 62 red LEDs illuminated on series-parallel breadboards',
        caption: 'Final 31 by 2 series-parallel breadboard grid lighting 62 LEDs.',
        presentation: 'photo',
        figLabel: 'FIG 02 // 62-LED GRID',
      },
      {
        url: './assets/extracted/power-grid-project/fig-03.webp',
        alt: 'Notebook derivation for rated generator array',
        caption: 'Notebook derivation for the rated 3.6 V, 1.74 A generator array.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // SUPPLY CALCS',
      },
      {
        url: './assets/extracted/power-grid-project/fig-04.webp',
        alt: 'Notebook calculation showing theoretical 217-LED upper bound',
        caption: 'Theoretical upper-bound math giving 217 parallel LED branches.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // 217-LED BOUND',
      },
      {
        url: './assets/extracted/power-grid-project/fig-05.webp',
        alt: 'Experimental grid redesign math for 31 branches x 2 LEDs = 62 LEDs',
        caption: 'Redesign math from 4 V, 190 mA down to 62 LEDs total.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // REDESIGN MATH',
      },
      {
        url: './assets/extracted/power-grid-project/fig-06.webp',
        alt: 'Preliminary series and parallel reference calculations',
        caption: 'Reference worksheets comparing series, parallel, and combined grids.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // REF WORKSHEETS',
      },
    ],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'copier-jam-detector',
    title: 'Copier Jam Detector',
    subtitle: 'Sequential D Flip-Flop & AOI Fault Latch Circuit',
    station: 'silicon-fab',
    category: 'Sequential Logic',
    courseOrContext: 'Digital Electronics (11th), BVT',
    role: 'Digital Logic Designer',
    date: 'Dec 12, 2023',
    tags: ['D Flip-Flop', '74LS74N', 'K-Mapping', 'AOI Logic', 'Multisim', 'TinkerCAD'],
    metrics: [
      { label: 'Sensors', value: '3 Adjacent (A/B/C)' },
      { label: 'Latch IC', value: '74LS74N (Active-Low CLR)' },
      { label: 'Simulators', value: 'Multisim + TinkerCAD' },
    ],
    recruiterSummary:
      'Sequential fault-latching circuit detecting adjacent paper jams across three copier sensors (A, B, C). K-map AOI logic clocks an active-low D flip-flop (74LS74N) that halts the motor LED until reset.',
    engineerDetails: {
      overview:
        'A copier jams whenever two neighboring paper zones hold sheets at the same time. This circuit latches the jam alarm and shuts off the motor LED so a technician can clear the jam safely before restarting with one reset press.',
      architecture: [
        'Three SPDT switches (A, B, C) with blue indicator LEDs feeding K-map simplified AOI logic built from two AND gates (74LS08D) and one OR gate (74LS32N).',
        'AOI output clocks a 74LS74N D flip-flop with D and PR tied high. Q drives the red Jam LED while inverted Q drives the green Motor LED.',
        'One momentary reset button passes through a 74LS04D inverter into active-low CLR, protected by six 220 Ω resistors in TinkerCAD.',
      ],
      engineeringDecisions: [
        'Swapped the reset toggle switch for a momentary button in TinkerCAD so clearing a jam takes one press instead of flipping a switch off and back on.',
        'Added an inverter after the button because an unpressed button outputs 0, while active-low CLR must stay at logic 1 until someone resets the copier.',
      ],
      challengesAndSolutions: [
        'Without the inverter on the push-button, idle state held CLR low and cleared the flip-flop nonstop. Adding one 74LS04 gate inverted idle back to 1 and restored clean latching.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Monitor three copier paper-path sensors (A, B, and C) using only AOI logic and one active-low D flip-flop. When two adjacent zones contain paper together, stop the motor LED and latch the Jam LED until a fourth reset input clears the fault.',
      designProcess: [
        'Created the 3-input truth table marking jam outputs high only for adjacent pairs (AB, BC, and ABC), leaving A and C alone clear.',
        'Grouped ones on a Karnaugh map to derive the minimal AB + BC decision expression.',
        'Wired the AOI gates into the CLK pin of a 74LS74N D flip-flop in MultiSIM with D and PR tied to VCC, Q driving the Jam LED, and inverted Q driving the Motor LED.',
        'Built the TinkerCAD breadboard version with a realistic momentary push-button plus 74LS04 inverter so CLR stays normally high and drops low only during a single reset press.',
      ],
      verificationAndResults: [
        'Tested normal running, adjacent-pair latching, safe non-adjacent pass (A and C), and single-press recovery across both MultiSIM and TinkerCAD.',
      ],
      reflectionFull: [
        'Planning the whole sequential loop before placing gates saved a lot of rework. Swapping a toggle switch for a real push-button also gave me a good reminder to always check whether asynchronous control pins like CLR are active-low before wiring them up.',
      ],
    },
    storySections: [
      {
        id: 'kmap-logic',
        code: '01',
        title: 'Adjacent-Sensor Truth Table and K-Map',
        body: [
          'The copier moves sheets across three zones, A, B, and C. Jams happen only when two neighboring sensors fire together (AB, BC, or ABC), while sheets in A and C alone keep running normally.',
          'Karnaugh mapping stripped out extra terms and left AB + BC.',
        ],
        imageIndex: 2,
      },
      {
        id: 'multisim-latch',
        code: '02',
        title: 'MultiSIM Latch with 74LS74N',
        body: [
          'Two AND gates and one OR gate feed the clock input on a 74LS74N D flip-flop with D and PR tied to VCC. On a rising jam pulse, Q lights the red Jam LED while inverted Q turns off the green Motor LED and holds that state.',
        ],
        imageIndex: 0,
      },
      {
        id: 'tinkercad-reset',
        code: '03',
        title: 'Momentary Push-Button and Active-Low Fix',
        body: [
          'In TinkerCAD I switched the reset toggle to a push-button because nobody wants to flip a switch twice to restart a copier. An unpressed button outputs 0, so I placed a 74LS04 inverter in front of active-low CLR to hold it at 1 during normal runs.',
        ],
        imageIndex: 1,
      },
    ],
    images: [
      {
        url: './assets/extracted/copier-jam-detector/fig-01.webp',
        alt: 'Copier Jam Detector Multisim schematic with 74LS74N flip-flop',
        caption: 'MultiSIM schematic showing AB + BC logic clocking a 74LS74N flip-flop.',
        presentation: 'schematic',
        figLabel: 'FIG 01 // MULTISIM SCHEMATIC',
      },
      {
        url: './assets/extracted/copier-jam-detector/fig-02.webp',
        alt: 'TinkerCAD virtual breadboard prototype with momentary reset button',
        caption: 'TinkerCAD breadboard prototype with inverted momentary reset button.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // TINKERCAD LAYOUT',
      },
      {
        url: './assets/extracted/copier-jam-detector/fig-03.webp',
        alt: 'Color-coded Karnaugh map yielding AB + BC',
        caption: 'Karnaugh map grouping adjacent sensor pairs into AB + BC.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // K-MAP AB + BC',
      },
    ],
    links: [],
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
    courseOrContext: 'ECE 2035, ESP32-C6 and ESP-IDF',
    role: 'Embedded Firmware Engineer',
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
      'Built a real-time factory game in Embedded C with ESP-IDF on an ESP32-C6 and custom 11x11 uLCD sprites. Caching prior cell state in prevOcc stopped serial display lag while non-blocking speaker calls keep input responsive.',
    engineerDetails: {
      overview:
        'A real-time conveyor sorting game featuring speed-scaling belts, composite package orders, a slow-motion power-up store, Meltdown mode, chemical spills with trip animations, a start menu, and a persistent leaderboard.',
      architecture: [
        'Split firmware across main.c for game state, orders, menu, and leaderboard logic, plus conveyor.c for belt physics and uLCD rendering.',
        'Drew custom 11x11 pixel sprites in Piskel including directional character frames and chemical spill obstacles, pushed via uLCD_BLIT.',
        'Asynchronous speaker audio driver firing pickup, delivery, and error sound effects without halting button polling.',
      ],
      engineeringDecisions: [
        'Tracked previous frame occupancy in prevOcc so the firmware sends serial draw commands only when a tile actually changes.',
        'Moved sound playback off the main loop so audio chimes never freeze controls during fast Meltdown rounds.',
        'Kept belt physics separate from gameplay state so teammates could debug and merge code cleanly in Git.',
      ],
      optimizationTradeoffs: [
        'Redrawing only changed cells fixed serial UART bottlenecks on the uLCD compared with wiping and repainting the full belt every tick.',
        'Non-blocking audio tracks a tiny bit more state in exchange for consistent button latency at top belt speed.',
      ],
      reflections: [
        'This build taught me how different embedded work feels from desktop coding. When a serial screen or blocking buzzer sits in your loop, profiling the hardware bottleneck matters way more than fancy logic.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Run a fast real-time sorting game on an ESP32-C6 driving a bandwidth-limited serial uLCD screen, making sure sprite blits and sound effects never stall joystick or button input.',
      designProcess: [
        'Split firmware cleanly into main.c for rules, orders, store, menu, and leaderboard, and conveyor.c for physics and cell rendering.',
        'Authored custom 11x11 pixel-art sprites in Piskel for directional player motion, packages, and chemical spill hazards with trip animations.',
        'Added prevOcc diff caching so only changed conveyor cells push draw calls over the serial uLCD link.',
        'Built non-blocking hardware speaker SFX for pickup, delivery, and error cues so input polling stays steady during Meltdown mode.',
      ],
      verificationAndResults: [
        'Cleared visible frame stalls and tearing during high-speed scaling and Meltdown rounds.',
        'Kept button response immediate while sprites updated and SFX played simultaneously.',
      ],
      reflectionFull: [
        'Seeing the uLCD choke on full-belt redraws forced me to fix the real bottleneck instead of slowing down gameplay. Tracking prevOcc per cell turned sluggish serial updates into crisp play.',
      ],
    },
    storySections: [
      {
        id: 'modular-firmware',
        code: '01',
        title: 'Splitting main.c and conveyor.c',
        body: [
          'Separating game state from hardware drawing kept Git merges clean and made bugs easier to isolate. main.c owns composite order checks, the slow-motion power-up store, Meltdown mode, and the leaderboard, while conveyor.c owns belt movement and uLCD drawing.',
        ],
      },
      {
        id: 'piskel-sprites',
        code: '02',
        title: 'Custom 11x11 Piskel Sprites',
        body: [
          'Every directional character sprite, package type, and chemical spill obstacle with trip animations was drawn as an 11x11 bitmap in Piskel and pushed to the screen using uLCD_BLIT.',
        ],
      },
      {
        id: 'prevocc-opt',
        code: '03',
        title: 'Stopping Serial Lag with prevOcc Caching',
        body: [
          'Repainting the entire conveyor belt every frame flooded the serial link to the uLCD and made movement stutter. Saving each cell’s previous state in prevOcc let us redraw only the tiles that actually changed.',
        ],
      },
      {
        id: 'nonblocking-audio',
        code: '04',
        title: 'Non-Blocking Speaker Sound Effects',
        body: [
          'Blocking audio calls freeze the whole game loop while a tone plays. Triggering pickup, delivery, and error SFX asynchronously kept controls snappy even during fast Meltdown waves.',
        ],
      },
    ],
    videos: [
      {
        youtubeId: 'DcJg8MPdgCg',
        title: 'ECE 2035 Demo P2-2 Advanced Features',
        caption: 'ESP32-C6 uLCD gameplay showing Meltdown mode, slow-motion store, spills, and persistent leaderboard.',
        durationLabel: 'YouTube',
        expectedFilePath: 'https://youtu.be/DcJg8MPdgCg',
      },
      {
        youtubeId: 'SJWLXNqXoqo',
        rotateDeg: -90,
        title: 'ECE 2035 Demo P2-2 Baseline',
        caption: 'Core conveyor belt loop, composite package validation, 11x11 sprites, and non-blocking SFX.',
        durationLabel: 'YouTube',
        expectedFilePath: 'https://youtu.be/SJWLXNqXoqo',
      },
    ],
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
    courseOrContext: 'ECE 1100, Georgia Tech',
    role: 'Solo Hardware & Firmware Builder',
    date: 'Nov 11, 2025',
    channelLabel: 'CH2',
    tags: ['Arduino Uno R3', 'C++', 'TinkerCAD', '555 Timer', '7-Segment Display', 'Breadboarding'],
    metrics: [
      { label: 'Range', value: '1 – 6 (RNG)' },
      { label: 'RNG Seed', value: 'analogRead(0)' },
      { label: 'Hardware Pivot', value: 'ICs → Arduino' },
    ],
    recruiterSummary:
      'ECE 1100 discovery project solving group decision paralysis with a physical electronic die. Pivoted at The Hive from a 555-timer and 4-bit counter plan to an Arduino Uno R3 in C++ after hitting a parts shortage.',
    engineerDetails: {
      overview:
        'Started from a common campus annoyance, picking a spot to eat or meet without flipping a coin or pulling out a phone. Combines digital logic planning with a fast hardware pivot when makerspace inventory changed the plan.',
      architecture: [
        'Initial discrete-IC blueprint in TinkerCAD paired a 555 timer clock with a 4-bit binary counter capped at 6, a Schmitt trigger and D flip-flop debouncer, and a 7-segment decoder.',
        'Final Arduino Uno R3 build wires a button and 7-segment display to C++ code seeding random(1, 7) via floating pin noise on analogRead(0).',
      ],
      engineeringDecisions: [
        'Considered cascading up/down counters when The Hive ran out of 4-bit binary counters, but dropped that idea because wiring would take over the whole breadboard.',
        'Used TinkerCAD’s Arduino simulator as a wiring map before touching physical jumpers so assembly matched cleanly.',
      ],
      challengesAndSolutions: [
        'Missing 4-bit binary counters stopped the pure-IC build mid-project. Switching to an Arduino Uno R3 kept the footprint compact and pushed me to learn embedded C++ from basic Python and C.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Friends constantly stalled out on simple choices like where to eat or where to meet for a project. I wanted a physical Digital Dice that rolls 1 through 6 on a 7-segment display instead of opening another phone app.',
      designProcess: [
        'First designed the entire circuit from scratch with discrete ICs in TinkerCAD, using a 555 timer to pulse a 4-bit binary counter limited to 6, a Schmitt trigger and D flip-flop to debounce the button, and a 7-segment decoder.',
        'Went to The Hive to wire it up and hit a roadblock. There were no 4-bit binary counters on the shelf, and chaining up/down counters would crowd the breadboard with messy wiring.',
        'Pivoted to an Arduino Uno R3, simulating the new breadboard layout in TinkerCAD first so it acted as a blueprint.',
        'Using basic Python and C, I taught myself enough C++ to call randomSeed(analogRead(0)) and freeze a roll from 1 to 6 whenever the button is pressed.',
      ],
      verificationAndResults: [
        'Built and recorded a live working breadboard demo rolling fair 1 to 6 values on button press.',
      ],
      reflectionFull: [
        'The progress of this project was not straightforward. Hitting that missing-part roadblock was frustrating at first, but pivoting to an Arduino forced me across the bridge between hardware gates and software. Watching the display land cleanly on a roll pushed me toward embedded systems.',
      ],
    },
    storySections: [
      {
        id: 'discrete-plan',
        code: '01',
        title: 'First Plan Using Discrete ICs',
        body: [
          'I started with a pure hardware approach in TinkerCAD. A 555 timer pulsed continuously into a 4-bit binary counter capped at 6, a Schmitt trigger and D flip-flop debounced the button, and a decoder drove the 7-segment display.',
        ],
        imageIndex: 1,
      },
      {
        id: 'hive-pivot',
        code: '02',
        title: 'Missing Counters at The Hive',
        body: [
          'When I walked into The Hive to build it for real, there were no 4-bit binary counters left. Up/down counters could have worked, but they would eat up way too much breadboard space and make the wiring a mess.',
        ],
        imageIndex: 2,
      },
      {
        id: 'arduino-firmware',
        code: '03',
        title: 'Pivoting to Arduino and C++',
        body: [
          'I switched to my roommate’s Arduino kit and built a fresh simulation in TinkerCAD first. Relying on basic Python and C, I learned enough C++ to seed random() from analogRead(0) so each press freezes a fair roll between 1 and 6.',
        ],
        imageIndex: 4,
      },
      {
        id: 'live-build',
        code: '04',
        title: 'Working Prototype and Demo Video',
        body: [
          'Wiring the breadboard straight off the simulation made assembly clean. The live hardware clip at the top of this window shows button-triggered rolls landing across 1 through 6.',
        ],
        imageIndex: 0,
      },
    ],
    videos: [
      {
        src: './videos/digital_dice_demo.mp4',
        poster: './assets/final_product_photo.webp',
        title: 'Digital Dice Live Hardware Demo',
        caption: 'Button-triggered Arduino RNG displaying rolls across 1 through 6.',
        expectedFilePath: 'public/videos/digital_dice_demo.mp4',
      },
    ],
    images: [
      {
        url: './assets/final_product_photo.webp',
        alt: 'Completed Digital Dice physical Arduino breadboard prototype',
        caption: 'Final Arduino Uno R3 and 7-segment Digital Dice breadboard build.',
        presentation: 'photo',
        figLabel: 'FIG 01 // LIVE PROTOTYPE',
      },
      {
        url: './assets/tinkercad_schematic.webp',
        alt: 'Initial TinkerCAD discrete IC schematic with 555 timer',
        caption: 'First TinkerCAD schematic using a 555 timer and 4-bit counter.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // 555 SCHEMATIC',
      },
      {
        url: './assets/breadboard_issue.webp',
        alt: 'Breadboard space and parts constraint diagram',
        caption: 'Parts constraint note showing why I pivoted off discrete ICs.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // CONSTRAINT PIVOT',
      },
      {
        url: './assets/arduino_schematic.webp',
        alt: 'Updated Arduino Uno R3 TinkerCAD simulation',
        caption: 'Updated Arduino Uno R3 breadboard simulation blueprint.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // ARDUINO BLUEPRINT',
      },
      {
        url: './assets/code_snippet.webp',
        alt: 'Arduino C++ digital dice source code snippet',
        caption: 'Arduino C++ code seeding randomness with analogRead(0).',
        presentation: 'schematic',
        figLabel: 'FIG 05 // C++ FIRMWARE',
      },
    ],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'vex-spin-up-robot',
    title: 'VEX Spin-Up Robot',
    subtitle: 'Autonomous Vision-Guided Competition Robot & Pneumatics',
    station: 'lab-bench',
    category: 'Robotics & Control',
    courseOrContext: 'CIM (10th), BVT',
    role: 'Co-Builder, CAD & Autonomous Programmer',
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
      'Built an 18-inch VEX V5 robot with a 3,000 RPM dual-motor flywheel, rack-and-pinion indexer, pneumatic 6-string expansion launcher, dual vision sensors, and full Fusion 360 CAD tracking.',
    engineerDetails: {
      overview:
        'Built with a partner under an 8-motor limit and 3-disc cap to launch foam discs into elevated goals (5 pts each, -1 pt low miss), flip color rollers (10 pts), and cover tiles in the final 10 seconds (3 pts each).',
      architecture: [
        'Tank drivetrain using 2 motors, 2 rear traction wheels, and 2 front omni wheels for agility and stability.',
        'Intake built from bendable filed metal strands with rubber bands stretched across sprockets, sharing its motor with the field roller arm.',
        'Two 6:1 (600 RPM) motors geared 60T:12T (5:1) push the flywheel to 3,000 RPM, weighted with extra screws and a second wheel for rotational inertia.',
        '36-tooth gear driving a linear-slide rack pushes discs cleanly into the flywheel, paired with mirrored double-acting pneumatic string launchers (6 lines total).',
        'Distance sensor gates rapid firing until 3 discs stack, while Vision Cameras align to the goal and stop rollers on our team color.',
      ],
      engineeringDecisions: [
        'Solid triangle and sheet-metal intake ramps could not slide under discs, so we switched to thin individual metal strands that bent and flexed flush against the floor.',
        'Our first snail-cam indexer fought the flywheel angle. Swapping to a 36T rack-and-pinion linear slide solved the tight space constraint.',
        'A catapult expansion was too bulky and inconsistent. When a classmate shot me with a rubber band while we were fixing the robot, it sparked the pneumatic rubber-band string shooter idea.',
      ],
      optimizationTradeoffs: [
        'Sharing one motor between the intake and roller stayed under the 8-motor cap and freed chassis room.',
        'Adding screw weight to the flywheel increased rotational inertia so back-to-back shots stayed smooth across 12 feet.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Design a VEX V5 robot starting inside an 18-inch cube with max 8 motors and 3 held discs to shoot elevated goals across a 12-foot field, spin dual-color rollers, and expand horizontally in the final 10 seconds.',
      designProcess: [
        'Built a nimble 2-motor tank drivetrain pairing rear traction wheels with front omni wheels, then tested multiple intakes before landing on bendable metal strands and rubber-band sprocket rollers.',
        'Geared two 6:1 (600 RPM) motors through a 60T:12T (5:1) reduction to spin a weighted flywheel at 3,000 RPM capable of full-field 12-foot shots.',
        'Replaced a failing snail-cam indexer with a compact 36T rack linear slide and replaced a bulky catapult with mirrored double-acting pneumatic cylinders firing 6 strings.',
        'Wrote modular VEX V5 functions using a distance sensor to confirm 3 discs loaded before shooting, plus Vision Cameras to align with red or blue goals and stop rollers on the right color.',
        'Modeled every revision in Fusion 360 so my partner and I could keep building even when we were not in the shop together.',
      ],
      verificationAndResults: [
        'Hit 12-foot full-field elevated shots and tuned a one-minute autonomous path shooting 5 discs, spinning 2 rollers, and expanding across the tiles.',
      ],
      reflectionFull: [
        'This robot pushed us through real mechanical failures and tight rules. Modeling every version in Fusion 360 kept our iterations organized, and pairing Vision and Distance Sensors with clean functions gave me a much stronger grip on VEX V5 code.',
      ],
    },
    storySections: [
      {
        id: 'game-drivetrain',
        code: '01',
        title: 'Constraints, Drivetrain, and Flexible Intake',
        body: [
          'Spin-Up limited us to an 18-inch cube, 8 motors, and 3 discs at a time. Elevated discs score 5 points, rollers score 10 points, endgame tiles score 3 points, and misses into the low goal cost 1 point.',
          'Solid sheet-metal ramps kept bouncing off discs, so we replaced them with filed individual metal strands and rubber-band sprockets on top of a rear-traction, front-omni tank drive.',
        ],
        imageIndex: 3,
      },
      {
        id: 'flywheel-indexer',
        code: '02',
        title: '3,000 RPM Flywheel and Rack Indexer',
        body: [
          'Two 6:1 motors (600 RPM) driving a 60-tooth to 12-tooth (5:1) gear stage spin the flywheel at 3,000 RPM. We bolted on an extra wheel and screws for rotational inertia so shots stay smooth from 12 feet out.',
          'When our snail-cam indexer fought the flywheel angle, we switched to a compact 36-tooth gear on a linear rack slide.',
        ],
        imageIndex: 4,
      },
      {
        id: 'pneumatic-expansion',
        code: '03',
        title: 'The Rubber-Band Expansion Pivot',
        body: [
          'Our first catapult endgame was huge, inconsistent, and ate too many bands. One day while fixing the bot, a classmate shot me with a rubber band, and that sparked our pneumatic launcher.',
          'Mirroring a double-acting cylinder on both sides fired 3 string lines per side (6 total) across the field, while the roller arm shared the intake motor to save space and motors.',
        ],
        imageIndex: 6,
      },
      {
        id: 'vision-auton',
        code: '04',
        title: 'Vision Alignment and Distance-Gated Shooting',
        body: [
          'A distance sensor checked for 3 stacked discs before launching, spinning the intake if a disc jammed. Vision Cameras centered the flywheel on the red or blue goal and stopped rollers on our color.',
          'That let our autonomous path shoot 5 discs, spin 2 rollers, and deploy expansion inside one minute, all documented in Fusion 360.',
        ],
        imageIndex: 7,
      },
    ],
    images: [
      {
        url: './assets/extracted/vex-spin-up-robot/fig-01.webp',
        alt: 'Completed VEX Spin-Up competition robot angled front view',
        caption: 'Completed VEX Spin-Up robot inside its 18-inch starting cube.',
        presentation: 'photo',
        figLabel: 'FIG 01 // ROBOT HERO',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-02.webp',
        alt: 'Alternate rear view of VEX Spin-Up flywheel and intake',
        caption: 'Side and rear view showing intake rails and geared flywheel.',
        presentation: 'photo',
        figLabel: 'FIG 02 // REAR ASSEMBLY',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-03.webp',
        alt: 'Full Fusion 360 CAD assembly of VEX Spin-Up robot',
        caption: 'Full Fusion 360 assembly kept updated across build revisions.',
        presentation: 'photo',
        figLabel: 'FIG 03 // FUSION 360 CAD',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-04.webp',
        alt: 'Fusion 360 tank drivetrain CAD render',
        caption: 'Two-motor tank drive with rear traction and front omni wheels.',
        presentation: 'photo',
        figLabel: 'FIG 04 // DRIVETRAIN CAD',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-05.webp',
        alt: 'Fusion 360 3,000 RPM flywheel CAD render',
        caption: 'Weighted 60T:12T flywheel built for consistent 12-foot shots.',
        presentation: 'photo',
        figLabel: 'FIG 05 // FLYWHEEL CAD',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-06.webp',
        alt: 'Fusion 360 rack-gear linear-slide indexer CAD',
        caption: '36-tooth rack-and-pinion slide indexer replacing the snail cam.',
        presentation: 'photo',
        figLabel: 'FIG 06 // INDEXER CAD',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-07.webp',
        alt: 'Fusion 360 pneumatic rubber-band expansion launcher',
        caption: 'Double-acting pneumatic launcher firing 6 expansion strings.',
        presentation: 'photo',
        figLabel: 'FIG 07 // PNEUMATIC EXPANSION',
      },
      {
        url: './assets/extracted/vex-spin-up-robot/fig-08.webp',
        alt: 'VEX V5 Vision Sensor for goal and roller color alignment',
        caption: 'VEX V5 Vision Sensor for goal aiming and roller color stops.',
        presentation: 'photo',
        figLabel: 'FIG 08 // VISION SENSOR',
      },
    ],
    links: [],
    cardStyle: 'blueprint',
  },
  {
    id: 'transfer-system-project',
    title: 'Transfer System Project',
    subtitle: 'Sensor-Synchronized Conveyor & Dual Robotic Arm Cell',
    station: 'lab-bench',
    category: 'Automation / Robotics',
    courseOrContext: 'CIM (10th), BVT',
    role: 'Controls & RobotC Programmer',
    date: 'Mar 1, 2023',
    channelLabel: 'CH1',
    tags: ['RobotC', 'VEX Cortex', 'Lynxmotion', 'FlowArm', 'Optical Encoders', 'Ultrasonic Sensors'],
    metrics: [
      { label: 'Robots Integrated', value: '2× Lynxmotion' },
      { label: 'Conveyor Stops', value: '2 Automated' },
      { label: 'Safety', value: 'Async E-Stop Task' },
    ],
    recruiterSummary:
      'Built an automated VEX Cortex conveyor cell synced to two Lynxmotion robotic arms over optocouplers. Pairing a shaft encoder with two ultrasonic sensors locked down repeatable stops alongside an async RobotC E-stop.',
    engineerDetails: {
      overview:
        'A two-phase manufacturing cell moving a block down a 12-inch conveyor between two programmed Lynxmotion arms using digital handshakes, flowcharts, and a cost-tracked VEX BOM.',
      architecture: [
        'Two ultrasonic range finders detect block pickup and return, while an optical shaft encoder tracks exact belt rotation so stops hit the same spot.',
        'VEX Cortex running RobotC waitUntil logic plus a separate parallel task calling stopAllTasks() on emergency stop.',
        'Two FlowArm-programmed Lynxmotion arms wired across optocouplers that assert active-low digital signals (0 instead of 1).',
      ],
      engineeringDecisions: [
        'Added the shaft encoder because ultrasonic sensors alone drifted too much for tight robotic pickup spots.',
        'Drew full flowcharts before coding so my partner could teach Robot 1 waypoints while I programmed the Cortex in parallel.',
        'Stopped the block cleanly at the belt end in Phase 2 instead of dropping it into a bin so Robot 2 could loop the cycle continuously.',
      ],
      challengesAndSolutions: [
        'The second Lynxmotion arm jittered randomly while we recorded waypoints and missed clearance paths early on. Adding safe overhead approach points and taking patience through FlowArm glitches got the loop running cleanly.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Build a budget-conscious VEX conveyor at least 12 inches long with an unconditional emergency stop and two automated stops, then integrate two Lynxmotion robotic arms for continuous synchronized handoffs.',
      designProcess: [
        'Paired two ultrasonic range finders with one optical shaft encoder to cancel sonar drift and repeat pickup coordinates tightly.',
        'Tracked every VEX part price inside a cost estimate sheet to keep the build economical.',
        'Mapped both phases in flowcharts before coding RobotC waitUntil gating and an independent parallel emergency-stop task.',
        'Wired digital I/O handshakes to two FlowArm-programmed Lynxmotion arms through optocouplers, accounting for active-low logic where asserted signals read 0.',
      ],
      verificationAndResults: [
        'After overcoming jitter on Robot 2 and a few FlowArm hiccups, we filmed a full continuous cycle passing the block from Robot 1 through two stops to Robot 2 and back to start.',
      ],
      reflectionFull: [
        'Connecting two separate robotic arms to a VEX Cortex taught me how machines coordinate across isolated active-low signals. Drawing flowcharts before touching code also made debugging way calmer when things went out of order.',
      ],
    },
    storySections: [
      {
        id: 'conveyor-mechanics',
        code: '01',
        title: 'Conveyor Hardware and Sensor Pairing',
        body: [
          'The conveyor had to stretch at least 12 inches, stop twice automatically, and resume only after a block returned. Ultrasonic sensors alone were not exact enough, so we paired them with an optical shaft encoder tracking belt degrees.',
          'Every VEX bracket, gear, and track went into a cost estimate so we stayed frugal.',
        ],
        imageIndex: 1,
      },
      {
        id: 'flowchart-robotc',
        code: '02',
        title: 'Flowcharts and Parallel RobotC E-Stop',
        body: [
          'After trying complicated approaches that stalled, waitUntil statements mapped straight off our flowcharts worked cleanly. An independent emergency-stop task runs alongside main so pressing E-stop halts every task at any step.',
        ],
        imageIndex: 4,
      },
      {
        id: 'optocoupled-arms',
        code: '03',
        title: 'Optocouplers and Active-Low Handshakes',
        body: [
          'Phase 2 wired two Lynxmotion arms into Cortex digital I/O through optocouplers. One tricky quirk was that optocouplers only output 0 when asserted instead of 1, so we flipped our handshake checks to match.',
        ],
        imageIndex: 0,
      },
      {
        id: 'closed-loop',
        code: '04',
        title: 'Debugging Robot 2 Jitter to Loop Continuously',
        body: [
          'Forgetting overhead clearance waypoints caused collisions early on, and Robot 2 jittered badly during recording. Fighting through FlowArm glitches took several video takes, but the finished cell stopped the block right at the end so Robot 2 could recycle it continuously.',
        ],
        imageIndex: 6,
      },
    ],
    images: [
      {
        url: './assets/extracted/transfer-system-project/fig-01.webp',
        alt: 'Dual Lynxmotion arms integrated with VEX conveyor workcell',
        caption: 'Phase 2 workcell linking two optocoupled Lynxmotion arms and conveyor.',
        presentation: 'photo',
        figLabel: 'FIG 01 // FULL WORKCELL',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-02.webp',
        alt: 'Standalone VEX conveyor track with encoder and ultrasonic sensors',
        caption: 'Phase 1 conveyor with dual ultrasonic sensors and shaft encoder.',
        presentation: 'photo',
        figLabel: 'FIG 02 // CONVEYOR TRACK',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-03.webp',
        alt: 'Side angle photo of live workcell during operation',
        caption: 'Side view showing arm reach clearances above pickup fixtures.',
        presentation: 'photo',
        figLabel: 'FIG 03 // LIVE TEST BENCH',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-04.webp',
        alt: 'Isometric sketch of standalone transfer conveyor',
        caption: 'Early sketch mapping conveyor stops before arm placement.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // CONCEPT SKETCH',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-05.webp',
        alt: 'System control flowchart for sensors and robot handshakes',
        caption: 'Control flowchart documenting encoder gating and E-stop logic.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // FLOWCHART',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-06.webp',
        alt: 'Bill of materials and cost estimate table',
        caption: 'Component cost sheet tracking VEX frame and sensor budget.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // BOM COST SHEET',
      },
      {
        url: './assets/extracted/transfer-system-project/fig-07.webp',
        alt: 'RobotC digital handshake and async E-stop source code',
        caption: 'Phase 2 RobotC firmware with active-low handshake and E-stop task.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // ROBOTC CODE',
      },
    ],
    links: [],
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
    courseOrContext: 'CEA (11th), BVT',
    role: 'Student Architectural & Civil Designer',
    date: 'Mar 15, 2024',
    tags: ['Autodesk Revit', 'AutoCAD', 'Electrical Plan', 'Hazen-Williams', 'Universal Design'],
    metrics: [
      { label: 'Floor Area', value: '≤900 sq ft' },
      { label: 'Water Pressure', value: '40–80 psi Verified' },
      { label: 'Stormwater', value: '1,600 gal Capture' },
    ],
    recruiterSummary:
      'Designed an accessible 900 sq ft Habitat for Humanity home in Revit with an AutoCAD electrical plan, Hazen-Williams water pressure checks, 1,600-gallon rainwater capture, and passive southern exposure.',
    engineerDetails: {
      overview:
        'Residential design focused on keeping both upfront build cost and long-term energy bills low while fitting wheelchair turning clearances, two bedrooms, and a patio inside 900 sq ft.',
      architecture: [
        'Client survey and two bubble diagrams narrowed into a scaled 2-bedroom plan with 5-foot wheelchair turning circles and a 4-foot frost-depth crawl space.',
        'Revit sheet set covering A100 through A106 including site plan, floor plan, elevations, kitchen/bath, cross section, and schedules.',
        'First-time AutoCAD electrical floor plan following GFI wet-zone rules, 6-foot wall receptacle spacing, and 1 to 4 foot kitchen counter rules.',
      ],
      engineeringDecisions: [
        'Started perimeter walls at 4 inches in Revit, then widened them to 8 inches to hold real insulation layers while keeping the overall home footprint unchanged.',
        'Added 1,600-gallon rain barrels to catch 2-year, 24-hour storm runoff for reuse and laid down mulch to cut landscaping water use.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Design an affordable, accessible home under 900 sq ft meeting Habitat for Humanity guidelines for a couple with two children of the same gender, factoring in long-term energy cost, utility calculations, and a compliant electrical plan.',
      designProcess: [
        'Ran a client survey to capture family needs and patio requests, turned two bubble diagrams into sketches, and adjusted bedroom walls to fit 5-foot wheelchair turning circles.',
        'Transferred the plan into Revit with black steel doors and windows, expanded exterior walls from 4 to 8 inches to fit all wall layers, and built a 4-foot crawl space checked against soil and frost depth.',
        'Calculated Hazen-Williams water head loss (confirming acceptable 40 to 80 psi pressure), POTW sewer main slope, heat loss, and 2-year, 24-hour peak stormwater runoff sized for 1,600-gallon rain buckets.',
        'Exported the floor plan into AutoCAD to wire lighting, fans, switches, and outlets, then oriented the house south for solar exposure with western trees blocking wind.',
      ],
      verificationAndResults: [
        'Finished Revit sheets A100 through A106 plus the AutoCAD electrical layout meeting municipal code and Habitat accessibility rules.',
      ],
      reflectionFull: [
        'AutoCAD felt intimidating the first day because I had never opened it before, but laying out outlets and switches under real code rules clicked fast. Connecting architecture, plumbing, runoff, and electrical work on one house showed how every choice impacts affordability.',
      ],
    },
    storySections: [
      {
        id: 'client-accessibility',
        code: '01',
        title: 'Client Survey and 5-Foot Turn Clearances',
        body: [
          'The survey showed our client needed two bedrooms, closets, a bath, a family room, and a patio, all kept within 900 sq ft. After showing two bubble-diagram concepts, I moved bedroom walls slightly so a wheelchair had a full 5-foot turn diameter in both the bedroom and kitchen.',
        ],
        imageIndex: 1,
      },
      {
        id: 'revit-envelope',
        code: '02',
        title: '8-Inch Revit Walls and Crawl Space',
        body: [
          'I began with 4-inch perimeter walls in Revit and quickly realized the wall layers would not fit. Expanding to 8-inch walls took time because the outer footprint could not grow, and the 4-foot crawl space had to account for local frost depth and footing ties.',
        ],
        imageIndex: 3,
      },
      {
        id: 'civil-calcs',
        code: '03',
        title: 'Water Pressure, Sewer Slope, and Runoff',
        body: [
          'Major pipe friction plus elbow and valve losses fed the Hazen-Williams equation to confirm residential pressure stayed inside 40 to 80 psi. For the 2-year, 24-hour storm runoff total, 1,600-gallon rain buckets captured water the family could reuse.',
        ],
        imageIndex: 6,
      },
      {
        id: 'electrical-autocad',
        code: '04',
        title: 'First AutoCAD Electrical Plan and Site Layout',
        body: [
          'Exporting the floor plan into AutoCAD was my first time using it. Placing GFIs near water, keeping general outlets within 6 feet, and putting kitchen outlets every 1 to 4 feet got easier with each room, while facing the home south captured winter sunlight.',
        ],
        imageIndex: 5,
      },
    ],
    images: [
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-01.webp',
        alt: 'Habitat for Humanity Autodesk Revit title sheet A100',
        caption: 'Autodesk Revit Sheet A100 cover and 3D exterior render.',
        presentation: 'schematic',
        figLabel: 'FIG 01 // SHEET A100',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-02.webp',
        alt: 'Revit Sheet A102 accessible residential floor plan',
        caption: 'Sheet A102 floor plan with 5-foot wheelchair turning radii.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // FLOOR PLAN A102',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-03.webp',
        alt: 'Revit Sheet A103 four-side exterior elevations',
        caption: 'Sheet A103 north, south, east, and west exterior elevations.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // ELEVATIONS A103',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-04.webp',
        alt: 'Revit Sheet A105 wall and crawl space cross section',
        caption: 'Sheet A105 detail showing 8-inch walls and 4-foot crawl space.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // SECTION A105',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-05.webp',
        alt: 'Revit Sheet A101 site plan with zoning and orientation',
        caption: 'Sheet A101 site plan facing south for passive solar gain.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // SITE PLAN A101',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-06.webp',
        alt: 'AutoCAD electrical plan showing receptacles, GFIs and lighting',
        caption: 'AutoCAD electrical layout with GFIs, lighting, and outlet rules.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // ELECTRICAL PLAN',
      },
      {
        url: './assets/extracted/habitat-for-humanity-home/fig-07.webp',
        alt: 'Wastewater POTW sewer slope calculation worksheet',
        caption: 'POTW sewer main slope and invert elevation worksheet.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // SEWER CALCS',
      },
    ],
    links: [],
    cardStyle: 'polaroid',
    tiltDeg: -2,
  },
  {
    id: 'keystone-library-renovation',
    title: 'Keystone Library Renovation',
    subtitle: 'Commercial Code Compliance, Structural Beams & Footings',
    station: 'corkboard',
    category: 'Structural & Civil CAD',
    courseOrContext: 'CEA (11th), BVT',
    role: 'Student Structural & Revit Designer',
    date: 'May 22, 2024',
    tags: ['Autodesk Revit', 'MDSolids', 'Structural Analysis', 'Building Codes', 'Green Roof'],
    metrics: [
      { label: 'Occupancy Class', value: 'Assembly A-3' },
      { label: 'Construction Type', value: 'Type II Non-Comb.' },
      { label: 'Redesigned Footings', value: "8'×8'×2' & 9'×9'×2'" },
    ],
    recruiterSummary:
      'Renovated a commercial building into a two-story ADA public library with a green roof under Noblesville, IN A-3 Type II codes, complete with MDSolids beam checks and resized column footings.',
    engineerDetails: {
      overview:
        'Commercial renovation fitting an elevator, ADA restrooms, meeting rooms, computer stacks, children’s area, mechanical room, and green roof into an existing building shell without removing load-bearing columns.',
      architecture: [
        'Selected fire-resistant CMU walls, foot-traffic EPDM roofing with granular-drainage green roof, and cast-in-place composite concrete floors.',
        'Hand-calculated dead, live, and snow loads, reaction forces, moments, plastic section modulus, and deflection, then verified in MDSolids.',
        'FEMA Zone A flood map review paired with spread footing resizing for interior columns on line 3 (9x9x2 ft) and line 4 (8x8x2 ft).',
        'Complete Revit construction set covering sheets A-0 through A-6.',
      ],
      engineeringDecisions: [
        'Chose cast-in-place composite slab over precast hollow-core panels because pouring on-site fits irregular existing spans more simply.',
        'Picked EPDM membrane and granular drainage for the green roof because both handle public foot traffic while keeping maintenance low.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Turn a worn-down building in Noblesville, Indiana into a code-compliant two-story Assembly A-3 public library with Type II non-combustible construction, two exits, an elevator, ADA restrooms, and a publicly accessible green roof.',
      designProcess: [
        'Researched Noblesville zoning and Section 303.4 A-3 occupancy rules, then sketched two floor plans routing rooms around existing structural columns while fitting both men’s and women’s ADA restrooms.',
        'Compared five commercial wall systems before picking CMU, evaluated EPDM vs. BUR vs. vinyl roofs to pick EPDM plus granular green-roof drainage, and chose cast-in-place composite floors over precast panels.',
        'Computed design and snow loads to pick steel roof decking and joists, solved shear and moment diagrams by hand and with formulas, checked deflection, and verified beams in MDSolids.',
        'Reviewed the Flood Insurance Rate Map (Zone A dry floodproofing) and resized spread footings from soil bearing pressure for three columns, replacing line 4 with 8x8x2 ft and line 3 with 9x9x2 ft.',
      ],
      verificationAndResults: [
        'Delivered full Revit sheet set A-0 through A-6 with verified beam deflections, wall/roof section cuts, and resized footing dimensions.',
      ],
      reflectionFull: [
        'Working around existing columns and large public ADA bathrooms made space planning much harder than a blank residential lot. Pairing code research, MDSolids checks, and Revit cross-sections gave me a clear look at how commercial structures hold together.',
      ],
    },
    storySections: [
      {
        id: 'codes-programming',
        code: '01',
        title: 'Noblesville Codes and Tight ADA Layout',
        body: [
          'Assembly A-3 rules required Type II non-combustible materials and two exits. Sizing both men’s and women’s accessible bathrooms took a huge chunk of both floors while dodging interior columns we could not remove.',
        ],
        imageIndex: 1,
      },
      {
        id: 'commercial-systems',
        code: '02',
        title: 'CMU Walls, EPDM Green Roof, and Floor Slab',
        body: [
          'CMU beat the other wall options on fire resistance and durability. Low-slope EPDM membrane handled foot traffic on the public green roof with granular drainage underneath, and cast-in-place composite concrete beat precast panels for adaptability on-site.',
        ],
        imageIndex: 5,
      },
      {
        id: 'beams-loads',
        code: '03',
        title: 'Design Loads and MDSolids Beam Checks',
        body: [
          'Combining material dead load, live load, and local snow load sized double-span roof decking and joists. Shear and moment diagrams checked nominal moment, plastic section modulus, and maximum deflection before confirming each beam in MDSolids.',
        ],
        imageIndex: 6,
      },
      {
        id: 'foundations-elevations',
        code: '04',
        title: 'Resized Spread Footings and Full Sheet Set',
        body: [
          'Flood Insurance Rate Maps placed the site in Zone A requiring dry floodproofing above base flood elevation. Soil bearing pressure math flagged two undersized interior columns, resizing line 4 to 8x8x2 ft and line 3 to 9x9x2 ft.',
        ],
        imageIndex: 3,
      },
    ],
    images: [
      {
        url: './assets/extracted/keystone-library-renovation/fig-01.webp',
        alt: 'Revit Sheet A-0 title sheet and 3D exterior render',
        caption: 'Revit Sheet A-0 cover sheet and 3D exterior library render.',
        presentation: 'schematic',
        figLabel: 'FIG 01 // SHEET A-0',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-02.webp',
        alt: 'Revit Sheet A-1 first floor plan',
        caption: 'Sheet A-1 first floor plan meeting A-3 dual-exit rules.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // FLOOR PLAN A-1',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-03.webp',
        alt: 'Revit Sheet A-2 second floor plan',
        caption: 'Sheet A-2 second floor bookstacks and accessible restroom core.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // FLOOR PLAN A-2',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-04.webp',
        alt: 'Revit Sheet A-4 exterior elevations',
        caption: 'Sheet A-4 commercial exterior elevations.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // ELEVATIONS A-4',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-05.webp',
        alt: 'Revit Sheet A-5 interior elevations',
        caption: 'Sheet A-5 interior room and ADA clearance elevations.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // INTERIOR A-5',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-06.webp',
        alt: 'Revit Sheet A-6 structural wall, floor & green-roof section',
        caption: 'Sheet A-6 CMU wall, composite slab, and EPDM green-roof section.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // SECTION A-6',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-07.webp',
        alt: 'Beam shear and moment analysis diagrams in MDSolids',
        caption: 'MDSolids shear and moment diagrams checking beam sizing.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // BEAM ANALYSIS',
      },
      {
        url: './assets/extracted/keystone-library-renovation/fig-08.webp',
        alt: 'FEMA Zone A flood map and site foundation reference',
        caption: 'Zone A flood map and foundation sizing reference.',
        presentation: 'schematic',
        figLabel: 'FIG 08 // SITE & FLOOD MAP',
      },
    ],
    links: [],
    cardStyle: 'polaroid',
    tiltDeg: 1.5,
  },
  {
    id: 'carabiner-pen',
    title: 'Carabiner Pen',
    subtitle: 'Reverse-Engineered Multi-Part Mechanism in Inventor',
    station: 'corkboard',
    category: 'Mechanical CAD',
    courseOrContext: 'Engineering & Robotics, BVT',
    role: 'Mechanical CAD Engineer',
    date: 'Mar 2022',
    tags: ['Autodesk Inventor', 'Reverse Engineering', 'Multiview Drawings', 'Exploded Assembly'],
    metrics: [
      { label: 'Sub-Assemblies', value: '3' },
      { label: 'Key Features', value: 'Coil / Sweep / Section' },
    ],
    recruiterSummary:
      'Reverse-engineered a spring-loaded carabiner shuttle pen using calipers, a scale, and water displacement. Modeled 11+ parts across 3 Inventor sub-assemblies with coil springs and multiview drawings.',
    engineerDetails: {
      overview:
        'Full reverse-engineering dossier moving from a black-box functional diagram and physical teardown chart into parametric Autodesk Inventor sub-assemblies and manufacturing drawings.',
      architecture: [
        'Three sub-assemblies covering Carabiner, Pen Body, and Ink Cartridges across 11+ individual components.',
        'Used Inventor’s coil, sweep, and section-view tools for the torsion spring, return spring, and curved upper body.',
        'Delivered dimensioned multiview drawings for every piece plus an exploded view.',
      ],
      reflections: [
        'This was one of the first builds where I stopped just following instructions and figured out tricky CAD geometry on my own using tutorials and patience.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Take apart a commercial carabiner shuttle pen, measure every piece accurately, and rebuild it digitally in Autodesk Inventor with exploded assemblies and complete multiview drawings.',
      designProcess: [
        'Started with a black-box model and functional analysis breaking down inputs, outputs, and mechanism purpose.',
        'Disassembled the pen completely and recorded material, weight, texture, volume via water displacement, density, and dial caliper dimensions in a disassembly chart.',
        'Learned new Inventor tools like coil, sweep, and section views while modeling tricky parts such as the torsion spring and upper pen body.',
        'Assembled all three sub-assemblies, created an exploded view, and drafted dimensioned drawings for every single part.',
      ],
      verificationAndResults: [
        'Digital parts aligned cleanly inside the full assembly, matching the physical carabiner gate and shuttle mechanism.',
      ],
      reflectionFull: [
        'Modeling that torsion spring forced me to think differently in 3D, and building drawings for every piece showed me drawings are the shared language manufacturers actually read. Measure carefully, document clearly, and refine until it fits.',
      ],
    },
    storySections: [
      {
        id: 'teardown',
        code: '01',
        title: 'Black-Box Analysis and Teardown',
        body: [
          'Before touching CAD, I mapped inputs and outputs in a black-box model. Taking the pen apart meant logging weights on a scale, volume by water displacement, and tiny dimensions with a dial caliper.',
        ],
        imageIndex: 0,
      },
      {
        id: 'exploded-cad',
        code: '02',
        title: 'Three Sub-Assemblies and Exploded View',
        body: [
          'Bringing the Carabiner, Pen Body, and Ink Cartridge sub-assemblies together required exact dimensions so every pin and sleeve lined up. An exploded view showed how the whole mechanism goes back together.',
        ],
        imageIndex: 1,
      },
      {
        id: 'manufacturing-drawings',
        code: '03',
        title: 'Coil Springs and Multiview Drawings',
        body: [
          'The torsion spring and upper body were frustrating at first, pushing me to learn coil, sweep, and section views in Inventor. Finishing multiview drawings for every piece turned the model into instructions someone else could actually build.',
        ],
        imageIndex: 4,
      },
    ],
    images: [
      {
        url: './assets/extracted/carabiner-pen/fig-01.webp',
        alt: 'Physical carabiner shuttle pen photographed prior to teardown',
        caption: 'Source carabiner shuttle pen photographed before full teardown.',
        presentation: 'photo',
        figLabel: 'FIG 01 // SOURCE PRODUCT',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-02.webp',
        alt: 'Exploded Autodesk Inventor assembly of carabiner pen',
        caption: 'Exploded Inventor assembly across all 11+ internal parts.',
        presentation: 'photo',
        figLabel: 'FIG 02 // EXPLODED CAD',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-03.webp',
        alt: 'Carabiner gate sub-assembly 3D render',
        caption: 'Carabiner clip and spring-loaded gate sub-assembly render.',
        presentation: 'photo',
        figLabel: 'FIG 03 // SUB-ASSEMBLY',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-04.webp',
        alt: 'Multiview drawing of carabiner clip housing',
        caption: 'Dimensioned multiview drawing of the carabiner clip housing.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // CLIP HOUSING',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-05.webp',
        alt: 'Coil return spring drawing with Detail A section',
        caption: 'Return coil spring drawing with Detail A zoomed 6 to 1.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // COIL SPRING',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-06.webp',
        alt: 'Refill guide sleeve multiview CAD drawing',
        caption: 'Refill guide sleeve internal bore drawing.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // GUIDE SLEEVE',
      },
      {
        url: './assets/extracted/carabiner-pen/fig-07.webp',
        alt: 'Upper pen body multiview CAD drawing',
        caption: 'Upper pen body orthographic drawing sheet.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // UPPER BODY',
      },
    ],
    links: [],
    cardStyle: 'polaroid',
    tiltDeg: -1,
  },
  {
    id: 'co2-car',
    title: 'CO₂ Car',
    subtitle: '3D-Printed Aerodynamic Dragster & Mass Tradeoff Study',
    station: 'corkboard',
    category: 'CAD & 3D Fabrication',
    courseOrContext: 'Engineering & Robotics, BVT',
    role: 'Designer & 3D Print Fabricator',
    date: 'Apr 2022',
    tags: ['Autodesk Inventor', 'MakerBot 3D Printing', 'Decision Matrix', 'Aerodynamics'],
    metrics: [
      { label: 'Final Mass', value: '135.91 g' },
      { label: 'Fabrication', value: 'MakerBot FDM' },
    ],
    recruiterSummary:
      'Designed, modeled in Inventor, 3D-printed on a MakerBot, and raced a 135.91 g CO₂ car. Class races showed firsthand how excess print mass outweighs sleek aerodynamics on a short track.',
    engineerDetails: {
      overview:
        'Concept-to-track project balancing size and safety rules, aerodynamic surfacing, independent MakerBot slicer tuning (infill and shells), and Excel race timing.',
      architecture: [
        'Measured given wheels, axles, and washers with dial calipers and ranked sketches using a decision matrix.',
        'Removed flat frontal surfaces and added a rear spoiler for track stability, then generated full part and assembly drawings.',
        'Tuned infill percentage and shell count on a MakerBot independently, finishing at 135.91 g assembled.',
      ],
      reflections: [
        'I won a few rounds before losing to lighter cars. That race taught me sleek shapes mean little if you carry too much mass.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Design, model, 3D print, and race a rules-compliant CO₂ dragster from scratch balancing aerodynamics, weight, strength, and printability.',
      designProcess: [
        'Measured standard wheels, axles, and cartridge clearances with a dial caliper to ground the Inventor model.',
        'Sketched multiple silhouettes and picked the top option in a decision matrix grading aerodynamics, printability, and rule compliance.',
        'Eliminated flat front edges, added a stabilizing spoiler, created dimensioned drawings, and tuned MakerBot infill and shells on my own for the first time.',
        'Assembled the 135.91 g prototype, raced it in class brackets, and tracked competitor times in Excel.',
      ],
      verificationAndResults: [
        'Final assembled car weighed 135.91 g and won early rounds before losing out to lighter competitors.',
      ],
      reflectionFull: [
        'Holding the physical car after weeks in Inventor felt great, and losing later heats taught me my first real tradeoff lesson. If I redesigned it today, I would cut mass through smarter print settings and hollowing without giving up strength.',
      ],
    },
    storySections: [
      {
        id: 'sketch-cad',
        code: '01',
        title: 'Decision Matrix and Sleek Body CAD',
        body: [
          'After measuring stock wheels and axles with calipers, I ranked body sketches in a decision matrix. I trimmed flat frontal faces to cut drag and added a rear spoiler to keep the car steady down the track.',
        ],
        imageIndex: 2,
      },
      {
        id: 'fdm-build',
        code: '02',
        title: 'First Solo MakerBot Print at 135.91 g',
        body: [
          'This was my first time dialing in infill percentage and shell count myself. Both settings directly traded structural strength against total weight, landing the finished car at 135.91 g.',
        ],
        imageIndex: 0,
      },
      {
        id: 'race-tradeoff',
        code: '03',
        title: 'What the Race Spreadsheet Proved',
        body: [
          'I won a few early rounds before lighter cars edged me out. Looking back at the bracket times made it obvious that mass beat styling on a short launch track.',
        ],
        imageIndex: 6,
      },
    ],
    images: [
      {
        url: './assets/extracted/co2-car/fig-01.webp',
        alt: 'Assembled purple 3D-printed aerodynamic CO2 car',
        caption: 'Completed 135.91 g MakerBot 3D-printed CO₂ dragster.',
        presentation: 'photo',
        figLabel: 'FIG 01 // ASSEMBLED CAR',
      },
      {
        url: './assets/extracted/co2-car/fig-02.webp',
        alt: 'Disassembled CO2 car body, wheels, axles, and cartridge',
        caption: 'Disassembled body, wheels, axles, washers, and CO₂ cartridge.',
        presentation: 'photo',
        figLabel: 'FIG 02 // KIT BREAKDOWN',
      },
      {
        url: './assets/extracted/co2-car/fig-03.webp',
        alt: 'Autodesk Inventor 3D CAD assembly of CO2 car body',
        caption: 'Parametric Inventor 3D body and rear spoiler model.',
        presentation: 'photo',
        figLabel: 'FIG 03 // INVENTOR CAD',
      },
      {
        url: './assets/extracted/co2-car/fig-04.webp',
        alt: 'Isometric aerodynamic hand sketch of CO2 car',
        caption: 'Isometric hand sketch refining nose profile and spoiler.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // HAND SKETCH',
      },
      {
        url: './assets/extracted/co2-car/fig-05.webp',
        alt: 'Dimensioned full CO2 car assembly drawing set',
        caption: 'Dimensioned full CO₂ car assembly orthographic sheets.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // ASSEMBLY DRAWINGS',
      },
      {
        url: './assets/extracted/co2-car/fig-06.webp',
        alt: 'Dimensioned CO2 car wheel drawing Detail A 2:1',
        caption: 'Wheel orthographic drawing with Detail A zoomed 2 to 1.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // WHEEL DRAWING',
      },
      {
        url: './assets/extracted/co2-car/fig-07.webp',
        alt: 'Excel sheet comparing competitor CO2 car race times',
        caption: 'Excel sheet logging competitor race times and results.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // RACE DATA',
      },
    ],
    links: [],
    cardStyle: 'polaroid',
    tiltDeg: 2,
  },
  {
    id: 'puzzle-cube',
    title: 'Puzzle Cube',
    subtitle: 'Tolerance-Driven Interlocking Assembly & Retail Packaging',
    station: 'corkboard',
    category: 'CAD & Prototyping',
    courseOrContext: 'Intro to Engineering Design, BVT',
    role: 'Product Designer',
    date: 'Jan 14, 2022',
    tags: ['Autodesk Inventor', 'Dial Calipers', 'Tolerancing', 'Prototyping'],
    metrics: [
      { label: 'Unit Cubes', value: '0.74"–0.76"' },
      { label: 'Assembled Size', value: '2.25" Cube' },
      { label: 'Variations Sketched', value: '20 Concepts' },
    ],
    recruiterSummary:
      'Turned scrap 0.74 to 0.76 inch hardwood cubes into a 5-piece interlocking 2.25 inch puzzle cube. Sketched 20 concepts, tested fit in plastic, modeled in Inventor, and built retail packaging.',
    engineerDetails: {
      overview:
        'Early end-to-end product project moving from scrap material variance checks and plastic mock-ups through CAD drawings, wood fabrication, and store-ready packaging.',
      architecture: [
        'Five unique interlocking pieces built from 4 to 6 unit cubes each, assembling into an exact 2.25 inch cube.',
        'Physical plastic cube prototype checked fit before cutting and gluing final hardwood.',
        'Packaging box included company name, UPC barcode, warnings, price, country of origin, viewing window, and isometric sketch.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Fine Office Furniture Inc. wanted to turn scrap hardwood cubes (0.74 to 0.76 inches) into a challenging, marketable 5-piece interlocking 2.25 inch desktop puzzle.',
      designProcess: [
        'Measured individual hardwood cubes with dial calipers since slight size drift could throw off the finished cube.',
        'Sketched 20 piece variations and assembled a plastic mock-up first to verify interlocking fit before gluing wood.',
        'Modeled all five pieces in Inventor to check clearances, generated drawings for every piece, and built step-by-step solution instructions.',
        'Cut, colored, glued, and cured the final hardwood pieces, then built retail packaging with a clear viewing window and UPC label.',
      ],
      verificationAndResults: [
        'All five unique pieces interlock cleanly into a snug 2.25 inch cube meeting every project rule.',
      ],
      reflectionFull: [
        'Testing with plastic blocks first saved wasted wood and time. Even designing the box taught me engineers have to think about how a finished product reaches a customer, not just whether the parts fit.',
      ],
    },
    storySections: [
      {
        id: 'tolerance-proto',
        code: '01',
        title: 'Calipers, 20 Sketches, and Plastic Fit-Check',
        body: [
          'Every scrap block ranged between 0.74 and 0.76 inches, so careful caliper measurements came first. After sketching 20 options, building a plastic mock-up let me catch fit issues before touching hardwood.',
        ],
        imageIndex: 2,
      },
      {
        id: 'inventor-drawings',
        code: '02',
        title: 'Inventor Clearance Check and Drawings',
        body: [
          'Modeling all five unique interlocking pieces in Inventor confirmed they packed into an exact 2.25 inch cube. Dimensioned drawings and step-by-step instructions documented the build so anyone could follow it.',
        ],
        imageIndex: 4,
      },
      {
        id: 'final-packaging',
        code: '03',
        title: 'Hardwood Cube and Retail Box',
        body: [
          'Once glued and cured, I built a retail box with a viewing window, UPC barcode, company name, warnings, cost, and an isometric sketch to make it feel like a real store product.',
        ],
        imageIndex: 6,
      },
    ],
    images: [
      {
        url: './assets/extracted/puzzle-cube/fig-01.webp',
        alt: 'Completed 2.25-inch hardwood interlocking puzzle cube',
        caption: 'Finished 2.25 inch interlocking hardwood puzzle cube.',
        presentation: 'photo',
        figLabel: 'FIG 01 // FINISHED CUBE',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-02.webp',
        alt: 'Five individual colored hardwood interlocking puzzle pieces',
        caption: 'Five unique stained hardwood interlocking pieces.',
        presentation: 'photo',
        figLabel: 'FIG 02 // 5 WOOD PIECES',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-03.webp',
        alt: 'Plastic cube fit-check prototype',
        caption: 'Plastic prototype verifying interlocking fit before wood gluing.',
        presentation: 'photo',
        figLabel: 'FIG 03 // PLASTIC PROTOTYPE',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-04.webp',
        alt: 'Autodesk Inventor color-coded 5-piece assembly',
        caption: 'Inventor 3D assembly confirming clean piece clearances.',
        presentation: 'photo',
        figLabel: 'FIG 04 // INVENTOR ASSEMBLY',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-05.webp',
        alt: 'Dimensioned orthographic drawing of assembled puzzle cube',
        caption: 'Assembled 2.25 inch cube dimensioned orthographic drawing.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // CUBE DRAWING',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-06.webp',
        alt: 'Dimensioned drawing of red L-shaped interlocking piece',
        caption: 'Multiview drawing of one interlocking puzzle piece.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // PIECE DRAWING',
      },
      {
        url: './assets/extracted/puzzle-cube/fig-07.webp',
        alt: 'Finished retail puzzle cube packaging with viewing window',
        caption: 'Retail box with viewing window, UPC barcode, and labeling.',
        presentation: 'photo',
        figLabel: 'FIG 07 // PACKAGING',
      },
    ],
    links: [],
    cardStyle: 'polaroid',
    tiltDeg: -1.5,
  },
  {
    id: 'automoblox-car',
    title: 'Automoblox Car',
    subtitle: 'Modular Reverse Engineering & Exploded CAD Drawing Set',
    station: 'corkboard',
    category: 'Mechanical CAD',
    courseOrContext: 'Engineering & Robotics, BVT',
    role: 'Mechanical CAD Engineer',
    date: 'May 11, 2022',
    tags: ['Autodesk Inventor', 'Dial Calipers', 'Orthographic Drawings', 'Exploded View'],
    metrics: [
      { label: 'Modeled Parts', value: '11 Components' },
      { label: 'Documentation', value: 'Full Drawing Set' },
    ],
    recruiterSummary:
      'Reverse-engineered a modular Automoblox car with dial calipers, rebuilding all 11 components in Autodesk Inventor alongside dimensioned orthographic drawings and an exploded assembly view.',
    engineerDetails: {
      overview:
        'Focused on measuring hard-to-reach curved parts, iteratively tightening rough CAD solids against the real toy, and producing clean drawings for every piece.',
      architecture: [
        'Modeled front end, passenger section, bed, windshield, three socket connector types, wheel, tire, axle, and passenger base insert.',
        'Finished exploded assembly view proving tolerances and part alignments across all 11 components.',
      ],
      reflections: [
        'Making a drawing for every single part fixed one of my weakest habits. Precision matters, documentation matters, and patience matters.',
      ],
    },
    fullDossier: {
      problemStatement:
        'Measure every piece of a modular Automoblox car with dial calipers and reconstruct the full vehicle in Autodesk Inventor with dimensioned part drawings and an exploded view.',
      designProcess: [
        'Broke curved and recessed parts like tires and socket connectors into smaller measurable features, estimating only where calipers could not reach directly.',
        'Refined rough first-pass Inventor models by remeasuring and checking visual fit against the real car.',
        'Created clear orthographic dimensioned drawings for every one of the 11 parts and assembled an exploded system view.',
      ],
      verificationAndResults: [
        'All 11 parts fit cleanly in the final Inventor assembly with an itemized exploded BOM and complete drawing packet.',
      ],
      reflectionFull: [
        'Before this build, dimensioned drawings were a weak skill for me. Making eleven consistent sheets in a row showed me drawings matter just as much as the 3D model because they are the instructions others actually read.',
      ],
    },
    storySections: [
      {
        id: 'caliper-capture',
        code: '01',
        title: 'Measuring What Calipers Cannot Reach',
        body: [
          'Edges on connectors and curved tires could not always be measured straight across. Breaking tricky geometry into smaller pieces, estimating carefully, and remeasuring after checking the assembly taught me patience early on.',
        ],
        imageIndex: 0,
      },
      {
        id: 'exploded-parts',
        code: '02',
        title: 'Exploded View and Tolerance Stack-Up',
        body: [
          'Building the exploded view pulled all 11 parts together and proved how one sloppy measurement throws off the whole car.',
        ],
        imageIndex: 1,
      },
      {
        id: 'orthographic-set',
        code: '03',
        title: 'Turning Drawings Into a Strength',
        body: [
          'Making a dimensioned drawing for every single piece finally made orthographic views and cross-sections click. Precision, documentation, and patience started here and carried into every circuit and building plan after it.',
        ],
        imageIndex: 4,
      },
    ],
    images: [
      {
        url: './assets/extracted/automoblox-car/fig-01.webp',
        alt: 'Reconstructed Automoblox Car Inventor 3D render',
        caption: 'Reconstructed Automoblox T-9 modular 3D assembly.',
        presentation: 'photo',
        figLabel: 'FIG 01 // 3D CAD MODEL',
      },
      {
        url: './assets/extracted/automoblox-car/fig-02.webp',
        alt: 'Exploded Inventor assembly with parts list',
        caption: 'Exploded assembly view with parts list across all 11 components.',
        presentation: 'schematic',
        figLabel: 'FIG 02 // EXPLODED BOM',
      },
      {
        url: './assets/extracted/automoblox-car/fig-03.webp',
        alt: 'Front-end body section orthographic drawing',
        caption: 'Front-end section dimensioned orthographic drawing.',
        presentation: 'schematic',
        figLabel: 'FIG 03 // FRONT SECTION',
      },
      {
        url: './assets/extracted/automoblox-car/fig-04.webp',
        alt: 'Automoblox windshield orthographic drawing',
        caption: 'Curved windshield multi-view CAD drawing.',
        presentation: 'schematic',
        figLabel: 'FIG 04 // WINDSHIELD',
      },
      {
        url: './assets/extracted/automoblox-car/fig-05.webp',
        alt: 'Tire drawing with cross-section Detail B 2:1',
        caption: 'Tire drawing with Section A-A and Detail B zoomed 2 to 1.',
        presentation: 'schematic',
        figLabel: 'FIG 05 // TIRE SECTION',
      },
      {
        url: './assets/extracted/automoblox-car/fig-06.webp',
        alt: 'Wheel hub orthographic drawing',
        caption: 'Wheel hub geometry and spoke drawing sheet.',
        presentation: 'schematic',
        figLabel: 'FIG 06 // WHEEL HUB',
      },
      {
        url: './assets/extracted/automoblox-car/fig-07.webp',
        alt: 'Double socket connector snap-fit drawing',
        caption: 'Double socket connector tolerance drawing.',
        presentation: 'schematic',
        figLabel: 'FIG 07 // SOCKET CONNECTOR',
      },
    ],
    links: [],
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
