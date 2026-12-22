# Om Patel — Interactive Engineering Lab Portfolio

Georgia Tech Electrical Engineering (Robotics & Circuit Tech threads) — Summer 2027 Internship Portfolio.

Built with **React 18**, **TypeScript**, **Vite 6**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

## Stations

- **Room View (`#room`)** — 2.5D dimetric SVG lab room with animated camera transitions and live oscilloscope trace.
- **STA-01 // Mission Control (`#mission-control`)** — Aerospace/Telemetry HUD: ChapterMap, Touch Screen Tester.
- **STA-02 // Silicon Fab (`#silicon-fab`)** — EDA/KiCAD dark mode: 16-Bit Multi-Channel Timer Peripheral (with live `0x70–0x74` register simulator), Majority Vote Circuit, Date of Birth Display, Power Grid Project, Copier Jam Detector.
- **STA-03 // Lab Bench (`#lab-bench`)** — Oscilloscope view: ESP32-C6 Conveyor-Belt Factory Game, Digital Dice, VEX Spin-Up Robot, Transfer System Project.
- **STA-04 // Datasheet & Resume (`#datasheet`)** — Swiss Industrial layout: Resume preview & download, About Me & Career Goals, layered hardware skills stack, certifications, and contact.
- **STA-05 // The Scratchpad (`#corkboard`)** — Foundations & CAD archive (Light/Dark cork toggle).

## Local Development

```bash
npm install
npm run dev
```

## Build & Typecheck

```bash
npx tsc --noEmit
npm run build
```

## Deployment

Deployed to GitHub Pages via `.github/workflows/deploy.yml` on pushes to `main`.
Legacy project PDFs, certification documents, `OSHA.png`, and `digital-dice.html` are preserved inside `public/` so all existing direct links remain valid.
