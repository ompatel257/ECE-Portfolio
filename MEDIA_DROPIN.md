# Media & Artifact Drop-In Guide (`MEDIA_DROPIN.md`)

Every project slot, video player, and compiled-portfolio download button in this site is wired to look for exact relative filenames inside `public/`. **Drop the file in with the exact name below and rebuild (`npm run build`) — zero code edits required.**

> Keep images in **WebP** format (`< 160 KB` for hero images, `< 120 KB` for extracted/gallery figures) and videos in **H.264 MP4** (`1080p` or `720p`, `< 15 MB` recommended, `faststart` enabled) for smooth loading and 120 FPS rendering.

## 1. Demo Videos (`public/videos/`)

| File Path | Status | Project | What Shows When Present |
| --- | --- | --- | --- |
| `public/videos/digital_dice_demo.mp4` | **Included** | Digital Dice (Discovery Project) | Plays inline in **Visuals & Demo** tab with `final_product_photo.webp` poster. |
| `public/videos/timer_demo.mp4` | Optional drop-in | 16-Bit Multi-Channel Timer Peripheral (`ECE 2031`) | Auto-replaces the EDA `SCOMP ↔ 0x70–0x74` fallback diagram in the project modal. |
| `public/videos/esp32_game_demo.mp4` | Optional drop-in | ESP32-C6 Conveyor-Belt Factory Game (`ECE 2035`) | Auto-replaces the `main.c ↔ conveyor.c` fallback diagram in the project modal. |

## 2. Optional Hero Visuals for Flagship / NDA Projects (`public/assets/`)

These 4 projects currently display bespoke station-themed SVG architectural/telemetry diagrams automatically (no broken images). To swap in real screenshots or hardware photos, save the WebP files at these exact paths:

| File Path | Project | Notes |
| --- | --- | --- |
| `public/assets/chaptermap-hero.webp` | ChapterMap | Recommended `16:10` screenshot (`1400×875`, `< 160 KB`) of the semester-spine node graph or course constellation search. *(Note: add `./assets/chaptermap-hero.webp` to `chaptermap.images` in `src/data/projects.ts` when adding your screenshot.)* |
| `public/assets/touch-screen-tester-hero.webp` | Touch Screen Tester | NDA-safe photo or sanitized Flask dashboard screenshot (`16:10`, `< 160 KB`). |
| `public/assets/timer-de10-hero.webp` | 16-Bit Multi-Channel Timer Peripheral | Altera DE10-Lite hardware photo or ModelSim waveform capture (`16:10`, `< 160 KB`). |
| `public/assets/esp32-game-hero.webp` | ESP32-C6 Conveyor-Belt Factory Game | uLCD gameplay photo or Piskel sprite sheet preview (`16:10`, `< 160 KB`). |

## 3. Compiled Full Portfolio PDF (`public/`)

| File Path | Status | Where It Activates |
| --- | --- | --- |
| `public/Om_Patel_Engineering_Portfolio.pdf` | Optional drop-in | **Datasheet → 01 Resume & Portfolio** performs a lightweight `HEAD` check on `./Om_Patel_Engineering_Portfolio.pdf`. Once present (compiled via `portfolio-to-pdf`), the third button automatically switches from disabled placeholder to an active download button. |

## 4. Existing Kept Public Files (Do Not Rename)

- `public/InternshipResume_OmPatel.pdf` — 1-page resume downloaded from the Datasheet and TopNav.
- `public/assets/resume_preview.webp` — Rendered page 1 of `InternshipResume_OmPatel.pdf` (re-run `python scripts/extract_pdf_assets.py` whenever you replace the resume PDF).
- `public/assets/om_patel.webp` — Portrait used on Datasheet & profile metadata.
- `public/assets/extracted/<project-id>/fig-01.webp` … `fig-06.webp` — Deduplicated figures extracted from the original BVT/GT engineering portfolios and reflections (re-run `python scripts/extract_pdf_assets.py` anytime).
- `public/revit.pdf`, `public/inventor.pdf`, `public/OSHA.png`, `public/FAA.pdf`, `public/sixsigma.pdf` — Verified certification credentials linked from the Datasheet certifications table.

## 5. Archiving Raw School PDFs

All 26 raw school project/reflection PDFs, `ECE_1100_LinkedIn_Patel.pdf`, and legacy `digital-dice.html` live in **`archive-pdfs/`** (gitignored, excluded from `dist/`). Nothing in the live app links to those bulky raw files anymore.
