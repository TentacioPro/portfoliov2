---
owner: Abishek M
type: index
title: Design notebook
description: 'Start here: where every design lives, how to ideate the next one, and
  the rules every design session follows.'
id: design.readme
version: 3
content_sha256: "103373f75b9e4036874f838bc493deba384a936a2c44bfaf0144675ff3be171c"
sections:
  start-here: Start here
  where-things-live: Where things live
  preview: Preview
  rules-for-every-design-session: Rules for every design session
  keeping-this-notebook-current: Keeping this notebook current
---
# Design notebook

Everything about how abishek.pro looks: the locked direction, every design tried since September 2026 (in this repo and in the Design-Research-Factory), why each was kept or dropped, and the method that finally produced a direction the owner wanted.

## Start here

1. Read [LOCKED.md](LOCKED.md): the current direction is **Hum**, with photo **p05**. Build from it; do not reopen the pick unless the owner asks.
2. Before ideating anything new, read [LESSONS.md](LESSONS.md) (what he has said about every round) and [PLAYBOOK.md](PLAYBOOK.md) (the method that worked).
3. To look at an old design, open its record under `designs/<round>/` or its round under `rounds/`.

## Where things live

| Path | What it holds |
|---|---|
| `LOCKED.md` | The locked direction, its tokens and rules, the photo, and what the rebuild must keep |
| `PLAYBOOK.md` | The method, in order: inputs, skills, steps, gates, prompts |
| `LESSONS.md` | Owner verdicts in his words, the taste rules they add up to, failure patterns |
| `SKILLS.md` | Each skill and tool used, what it did, how it was validated |
| `rounds/R01.md` to `rounds/R10.md` | One record per round, oldest first, with a table of its designs |
| `designs/<round>/<design>.md` | One record per design: essence, material, how made, how checked, verdict, lesson, files |
| `templates/` | The two switchable templates: `lumen/` (live) and `hum/` (locked mockup, all five pages, p05 photo); `templates/README.md` says how to switch |
| `archive/R08-ten-variants/` | Ten home-page variants and their per-page brief (moved from `design-variants/`) |
| `archive/R09-lab-25/` | The 25-idea lab (moved from `design-lab/`) |
| `archive/R10-lab-2/` | The six-direction lab (moved from `design-lab-2/`); `photos/` is local only |
| `tools/check.mjs` | Browser check: every page at 1440, 1280, 768 and 375 plus reduced motion |
| `tools/build_records.py` | Regenerates the design records and `notebook.toml` from one table |

Designs made outside this repo stay where they were made and are recorded here:

| Rounds | Location |
|---|---|
| R01 | `D:/Job Hunt/Portfolio-Lab/wireframes/` |
| R02, R03, R04 | `D:/Job Hunt/Design-Research-Factory/` (`wireframes-v2/`, `stitch/`, `design/portfolio-v3/`) |
| R05, R06, R07 | this repo's branches `main`, `portfolio-wireframes`, `portfolio-revamp`, `site-v4` |

## Preview

```powershell
cd "D:\Job Hunt\portfoliov2"
python -m http.server 4400 --bind 127.0.0.1
```

Open http://127.0.0.1:4400/design/templates/hum/hum.html (the locked direction) or `.../design/archive/R10-lab-2/index.html` (the six with the photo picker).

## Rules for every design session

- **Facts only.** Copy comes from `site/content.mjs` and `posts/`, which the facts gate checks against the CV ledger. A mockup never invents a number, a quote or a logo.
- **One photo of the owner**, the locked one. Other pictures are line icons, diagrams drawn from the real systems, or credited library photos.
- **Sans only**, softly rounded, real contrast, nothing under 12 px (see LESSONS.md).
- **Every page, every width:** home, writing, essay, note, about at 1440, 1280, 768 and 375, plus reduced motion, through `tools/check.mjs`.
- **Ask before deploying.** Nothing here is published without the owner's go.

## Keeping this notebook current

After any change, regenerate the records, then version and check every file (same scheme as the career notebook: `id`, `version`, `sections`, `content_sha256`):

```powershell
cd "D:\Job Hunt\portfoliov2"
python design\tools\build_records.py
python C:\Users\Abishek\.claude\skills\project-notebook\scripts\notebook.py backfill --root design --config notebook.toml --write
python C:\Users\Abishek\.claude\skills\project-notebook\scripts\notebook.py stamp --root design --config notebook.toml --write
python C:\Users\Abishek\.claude\skills\project-notebook\scripts\notebook.py check --root design --config notebook.toml
```

Edit design records through the tables in `tools/build_records.py`; write round notes and the top-level files by hand.
