---
owner: Abishek M
type: reference
title: Skills used
description: 'Each design skill and tool used across the rounds: what it contributed,
  how it was validated, and when to reach for it.'
id: design.skills
version: 1
content_sha256: "34900eb14fb9e382e870ea98eb871f498af3398c0a570d0c8bb8b5dd2393290d"
sections:
  used-by-stage: Used, by stage
  installed-but-not-yet-used-for-this-site: Installed but not yet used for this site
  rule-of-thumb: Rule of thumb
---
# Skills used

What each design skill or tool did across the rounds, how its output was validated, and when to reach for it again. Full research on 30 design skills is in `D:/Job Hunt/Design-Research-Factory/15_Design_Skills_and_Reference_Research.md`.

## Used, by stage

| Stage | Skill or tool | Rounds | What it contributed | How it was validated | Verdict |
|---|---|---|---|---|---|
| Diverge | Impeccable `concept-seed` | R01, R02 | Assigned one direction from an ordered list and dealt challengers | Rerun with the owner's pick recorded | Useful to break a tie; did not prevent costumes |
| Diverge | Bakaus video method (adjective plus "moves X, never touches Y") and the adjective atlas (DRF docs 03, 18) | R02, R04 | Steering words and one-sentence revisions | Critic scores, owner verdicts | Keep the steering sentence; adjectives alone do not make a layout |
| Diverge | DESIGN.md corpus, getdesign (77 files), UI UX Pro Max, 21st.dev, galleries (DRF docs 04, 05, 07, 08) | R02, R04 | One transferable move per direction; a blocklist of effects | Reference-originality overlap check | Good for moves, never a skin |
| Diverge | Google Stitch through MCP | R03 | Fast visual comps of ten crosses | `stitch/tools/review_export.py`: copy diff, sizes, contrast | Invents copy, leaks labels, fixed widths; look only |
| Diverge | Claude Design canvas | R04 | One board per frame, eleven rounds | Validation boards per round | Produced Soft and Ink; slow to iterate on all pages |
| Diverge | Hallmark macrostructures | R04 rounds 3 to 9 | Named page shapes per direction | Owner review | Good vocabulary for shape |
| Diverge | **Hallmark `theme.mjs deal`, themes and the Floor** | **R10** | Themes dealt across genres, each with material, type and range; the Floor rules | `sloplint.mjs` 0 FAIL on all six | **Produced the locked direction.** First choice next time |
| Motion | `motion-director` | R09 | Once-only arrival motion with reduced-motion fallbacks | `check.mjs` reduced-motion run | Good guidance; did not fix sameness |
| Check | Impeccable `detect`, axe-core WCAG 2.2 AA, DOM checks | R04 | Per-board scripted gate (`qa/validate.mjs` in DRF) | Clean boards 14 of 14 in R11 | Keep |
| Check | Checklists: Hallmark slop test, Impeccable craft floor, Emil review-animations, Vercel Web Interface Guidelines, better-accessibility, better-writing | R04 | Written verdicts per direction | Owner review | Keep as a final pass |
| Check | Playwright `design/tools/check.mjs` | R09, R10, locked | Every page view at four widths, reduced motion, screenshots | Pass or fail per page view | Keep for every round |
| Check | Hallmark `sloplint.mjs` | R10 | Floor and reflex gates on the stylesheet | 0 FAIL; reflexes waived on the record | Keep |
| Images | Hallmark `theme.mjs photos` (Wikimedia Commons, credited) | R10 | Stand-in photos that are licensed and credited | Credit line in each footer | Use sparingly; Hum needs none |
| Records | `project-notebook` | this notebook | `id`, `version`, `sections`, `content_sha256` on every file | `notebook.py check` | Keep |

## Installed but not yet used for this site

Worth trying when Hum is built out or when a new direction is wanted:

| Skill | When |
|---|---|
| `impeccable` (full: critique, audit, polish, animate) | Polishing Hum's build; an audit before deploy |
| `emil-design-eng` | Component polish and animation decisions in the Hum build |
| `web-motion-auditor` | Checking the arrival motion and hover states |
| `design-taste-frontend` | A second opinion with its own checker and finish gate |
| `frontend-design-deslop`, `unslop` | If a build drifts toward generic |
| `site-motion-excellence-director` | A motion system across all pages |
| `generative-media-director` | If Hum ever needs generated artwork (for example cover art per essay) |
| `web-design-guidelines` | Accessibility and interface guidelines review |

## Rule of thumb

Diverge with a dealer (Hallmark), give every direction its own layout, check with scripts, judge with the owner. Skills supply moves and gates; the owner's words decide.
