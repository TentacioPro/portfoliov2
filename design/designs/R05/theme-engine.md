---
owner: Abishek M
type: design
title: Theme engine and Workbench
description: 'R05 Theme engine and Workbench: All round-4 styles as swappable parts
  in one engine, mixed in a local Workbench editor.'
id: design.designs-r05-theme-engine
version: 1
content_sha256: "17860285538939d18ec21d66f2c0c8e258b6bcbe3f86fe576a456fa4ef0c4644"
sections:
  essence: Essence
  how-it-was-made: How it was made
  how-it-was-checked: How it was checked
  verdict: Verdict
  lesson: Lesson
  files: Files
---
# Theme engine and Workbench

**Round:** R05, Theme engine and Workbench (2026-09-27). **Status:** retired.

## Essence

All round-4 styles as swappable parts in one engine, mixed in a local Workbench editor.

## How it was made

Every round-4 style turned into swappable parts in one theme engine: Round 11 (pixel-identical), the ten Round 10 styles, eight Round 5 animated styles and six Round 6 styles; a local Workbench editor to mix them.

## How it was checked

qa:presets (312 page checks across 25 styles) and qa:mix (720 page checks across 40 combinations), recorded on branch portfolio-revamp docs/REVAMP_DECISIONS.md.

## Verdict

Kept local as a studio; the live page stayed as it was (main, 27 Sep). Retired by the clean v4 rebuild (decision D009).

## Lesson

Mixing parts produced combinations, not ideas; the owner later chose a clean rebuild.

## Files

- portfoliov2 branch main (themes engine, Workbench, qa:presets, qa:mix)
- Round record: `rounds/R05.md`
