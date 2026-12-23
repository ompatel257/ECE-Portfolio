---
description: Enforces Om Patel's writing voice and zero-tolerance punctuation rules across all portfolio copy and data files.
---

# Portfolio Copy & Voice Rules

When writing or editing any prose inside `src/data/projects.ts`, `src/data/profile.ts`, captions,
or UI copy in this repository, activate and follow the global `om-patel-voice` skill.

Hard invariants:
- **0 em-dashes (`—`)** in any prose, summary, reflection, bullet, or caption.
- **0 semicolons (`;`)** in any prose string.
- **0 prose colons (`:`)** in sentences, summaries, reflections, or captions (literal syntax
  tokens like `https://`, `16:10`, `[15:0]`, and gear/scale ratios `6:1` only).
- **0 banned hype words or AI transitions** (`seamless`, `robust`, `leverage`, `cutting-edge`,
  `rigorously`, `furthermore`, `moreover`, `delve`, `showcase`, `empower`, `innovative`).
- Run a string-literal punctuation check after editing `src/data/*.ts`, followed by
  `npx.cmd tsc --noEmit` and `npm.cmd run build`.
