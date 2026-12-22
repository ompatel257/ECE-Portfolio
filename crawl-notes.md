# Crawl & Data Extraction Audit Log

Date: 2026-12-22
Source root: `https://ompatel257.github.io/ECE-Portfolio/`
GitHub repo inspected: `https://api.github.com/repos/ompatel257/ECE-Portfolio/contents` (public)

## Summary
- **Root HTML page crawled**: `https://ompatel257.github.io/ECE-Portfolio/` (200 OK)
- **Internal subpage crawled**: `https://ompatel257.github.io/ECE-Portfolio/digital-dice.html` (200 OK)
- **External live link verified**: `https://chaptermap.vercel.app` (200 OK)
- **Total PDFs downloaded & text-extracted**: `32 / 32`
- **Resume downloaded locally**: YES → `public/InternshipResume_OmPatel.pdf` (196,695 bytes) AND original URL preserved as `resumeUrl`.
- **Note on email discrepancy**: Old HTML contact button lists `om.patel1990@icloud.com`, while the newer `InternshipResume_OmPatel.pdf` (GPA 4.00, May 2028) lists `opatel97@gatech.edu`. Used `opatel97@gatech.edu` in `src/data/profile.ts`.
- **Note on availability year**: The older crawled resume PDF (`ECE_1100_LinkedIn_Patel.pdf`) stated "Seeking a Summer 2026 robotics engineering internship", while the user brief specifies Om is targeting **Summer 2027** internships (matching Fall 2026 flagship projects and `MissionControlView` / `DatasheetView`). Updated `PROFILE.availability` to `'Available: Summer 2027 — Hardware, Embedded & Robotics Internships'`.
- **Note on unused local asset**: `public/assets/resume_preview.png` was downloaded from the old portfolio and kept as a static backup thumbnail (currently not referenced directly in `src/`).
- **Note on OSHA date typo**: Old HTML site lists `Issued: 05/20/2Y`. Visually inspected `OSHA.png` — actual card reads **`5/20/2022`**, Card ID `14-702359203`, Trainer `Ricardo Baeza`. Corrected in `profile.ts`.
- **Note on excluded repo files**: `ECE_1100_LinkedIn_Patel.pdf` (older draft resume) was read for context only; no creative/music/gaming/side-quest projects exist or were added.

## Every URL Crawled / Verified

### HTML Pages & Live Apps
1. `https://ompatel257.github.io/ECE-Portfolio/` (200 OK)
2. `https://ompatel257.github.io/ECE-Portfolio/digital-dice.html` (200 OK)
3. `https://chaptermap.vercel.app` (200 OK)

### Resume & Certifications
4. `https://ompatel257.github.io/ECE-Portfolio/InternshipResume_OmPatel.pdf` → copied to `public/InternshipResume_OmPatel.pdf`
5. `https://ompatel257.github.io/ECE-Portfolio/ECE_1100_LinkedIn_Patel.pdf` (text extracted for context; older resume)
6. `https://ompatel257.github.io/ECE-Portfolio/revit.pdf` (`05/21/2024`, ID `wbN7n-Ha2F`)
7. `https://ompatel257.github.io/ECE-Portfolio/inventor.pdf` (`05/17/2022`, score `875/1000`, ref `#41586460`)
8. `https://ompatel257.github.io/ECE-Portfolio/OSHA.png` (`05/20/2022`, card `14-702359203`, trainer `Ricardo Baeza`)
9. `https://ompatel257.github.io/ECE-Portfolio/FAA.pdf` (`05/17/2022`, Embry-Riddle token `ERAU10000023330`)
10. `https://ompatel257.github.io/ECE-Portfolio/sixsigma.pdf` (`04/26/2022`, ID `xAvGqnxtce`)

### Project PDFs (All Downloaded & Text-Extracted)
11. `https://ompatel257.github.io/ECE-Portfolio/Digital%20Dice%20-%20Project%20Reflection.pdf`
12. `https://ompatel257.github.io/ECE-Portfolio/Touch%20Screen%20Tester%20-%20Project%20Reflection.pdf`
13. `https://ompatel257.github.io/ECE-Portfolio/VEX%20Spin%20Up%20Portfolio.pdf`
14. `https://ompatel257.github.io/ECE-Portfolio/Vex%20Spin%20Up%20Reflection.pdf`
15. `https://ompatel257.github.io/ECE-Portfolio/Majority%20Vote%20Portfolio.pdf`
16. `https://ompatel257.github.io/ECE-Portfolio/Majority%20Vote%20Reflection%20-%20Om%20Patel.pdf`
17. `https://ompatel257.github.io/ECE-Portfolio/Date%20of%20Birth%20Portfolio.pdf`
18. `https://ompatel257.github.io/ECE-Portfolio/Date%20of%20Birth%20Reflection%20-%20Om%20Patel.pdf`
19. `https://ompatel257.github.io/ECE-Portfolio/Power%20Grid%20Project%20Portfolio.pdf`
20. `https://ompatel257.github.io/ECE-Portfolio/Power%20Grid%20Project%20Reflection.pdf`
21. `https://ompatel257.github.io/ECE-Portfolio/Transfer%20System%20Project.pdf`
22. `https://ompatel257.github.io/ECE-Portfolio/Transfer%20System%20Reflection%20-%20Om%20Patel.pdf`
23. `https://ompatel257.github.io/ECE-Portfolio/Copier%20Jam%20Detector%20Portfolio.pdf`
24. `https://ompatel257.github.io/ECE-Portfolio/Copier%20Jam%20Detector%20-%20Reflection%20-%20Om%20Patel.pdf`
25. `https://ompatel257.github.io/ECE-Portfolio/Habitat%20for%20Humanity%20Portfolio.pdf`
26. `https://ompatel257.github.io/ECE-Portfolio/Habitat%20for%20Humanity%20-%20Project%20Reflection%20-%20Patel.pdf`
27. `https://ompatel257.github.io/ECE-Portfolio/Keystone%20Library%20Renovation%20Portfolio.pdf`
28. `https://ompatel257.github.io/ECE-Portfolio/Keystone%20Library%20Renovation%20Reflection%20-%20Patel.pdf`
29. `https://ompatel257.github.io/ECE-Portfolio/Carabiner%20Pen%20Portfolio.pdf`
30. `https://ompatel257.github.io/ECE-Portfolio/Carabiner%20Pen%20Portfolio%20Reflection.pdf`
31. `https://ompatel257.github.io/ECE-Portfolio/CO2%20Car%20Portfolio.pdf`
32. `https://ompatel257.github.io/ECE-Portfolio/CO2%20Car%20Portfolio%20Reflection.pdf`
33. `https://ompatel257.github.io/ECE-Portfolio/Puzzle%20Cube%20Portfolio.pdf`
34. `https://ompatel257.github.io/ECE-Portfolio/Puzzle%20Cube%20Project%20Reflection.pdf`
35. `https://ompatel257.github.io/ECE-Portfolio/Automoblox%20Car%20Portfolio.pdf`
36. `https://ompatel257.github.io/ECE-Portfolio/Automoblox%20Car%20Reflection.pdf`

### Images Downloaded to `public/assets/`
- Direct from GitHub Pages `images/`:
  - `om_patel.JPG`
  - `resume_preview.png`
  - `tinkercad_schematic.png`
  - `breadboard_issue.png`
  - `arduino_schematic.png`
  - `code_snippet.png`
  - `final_product_photo.jpeg` (optimized to 903×1200, ~200 KB)
- Rendered & white-border-trimmed preview JPEGs from authentic portfolio PDF pages:
  - `majority-vote-multisim.jpg`, `majority-vote-evidence.jpg`
  - `date-of-birth-breadboard.jpg`, `date-of-birth-multisim.jpg`
  - `power-grid-final.jpg`
  - `copier-jam-multisim.jpg`, `copier-jam-tinkercad.jpg`
  - `vex-spinup-cover.jpg`, `vex-spinup-cad.jpg`
  - `transfer-system-overview.jpg`
  - `habitat-home-cover.jpg`, `habitat-home-electrical.jpg`
  - `keystone-elevations.jpg`, `keystone-floorplan.jpg`
  - `carabiner-pen-exploded.jpg`
  - `co2-car-assembled.jpg`
  - `puzzle-cube-wood.jpg`
  - `automoblox-exploded.jpg`

### Existing Repo Media Intentionally Skipped
- `images/graduation.jpg` (1.6 MB), `images/atlanta.jpg` (6.3 MB), `images/buddha.jpg` (9.0 MB) — personal decorative photos, not needed locally.
- `images/group_decision_cartoon.png` — decorative cartoon for Digital Dice page.
- `videos/digital_dice_demo.mp4` (3.9 MB) — kept as absolute URL reference if needed later; not bundled to keep repo lightweight.

## Project Counts per Station
- `mission-control`: 2 (`chaptermap`, `touch-screen-tester`)
- `silicon-fab`: 5 (`multi-channel-timer-peripheral`, `majority-vote-circuit`, `date-of-birth-display`, `power-grid-project`, `copier-jam-detector`)
- `lab-bench`: 4 (`esp32-conveyor-factory-game`, `digital-dice`, `vex-spin-up-robot`, `transfer-system-project`)
- `datasheet`: 0 (resume, certifications, skills, contact station)
- `corkboard`: 6 (`habitat-for-humanity-home`, `keystone-library-renovation`, `carabiner-pen`, `co2-car`, `puzzle-cube`, `automoblox-car`)
- **Total**: 17 engineering projects

## Missing / Unavailable Media
- The 3 new Fall 2026 flagship projects (`chaptermap`, `multi-channel-timer-peripheral`, `esp32-conveyor-factory-game`) have no screenshots/photos available online yet (`images: []`).
- `touch-screen-tester` has no public photo (covered by Comark LLC NDA; reflection PDF linked).
- SkillsUSA & BVT Math Team achievements have no certificate PDFs or issue dates published on the old portfolio (`date: ''`, no URL).
