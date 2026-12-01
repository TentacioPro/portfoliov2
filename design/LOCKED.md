---
owner: Abishek M
type: checkpoint
title: 'Locked direction: Hum'
description: The design the owner locked on 1 Dec 2026, its tokens, photo and rules,
  and what the rebuild must keep.
id: design.locked
version: 2
content_sha256: "c65cca5f5a350643af9b5b28bc0144739bc71b74597183f97c9016a108753713"
sections:
  the-idea: The idea
  photo: Photo
  material-from-the-hallmark-theme-hum: Material (from the Hallmark theme Hum)
  what-the-rebuild-must-keep: What the rebuild must keep
  known-gaps-to-close-in-the-build-from-hallmarks-sloplint: Known gaps to close in
    the build (from Hallmark's sloplint)
  open-decision: Open decision
---
# Locked direction: Hum

**Locked:** 1 December 2026, by the owner: "I am liking Hum. Lock Hum. p05 suited."
**Mockup:** `templates/hum/hum.html` (home, writing, essay, note and about, real content). Archived original: `archive/R10-lab-2/d-hum.html`. Record: `designs/R10/d-hum.md`.

## The idea

Cut paper, made by hand: warm, curious and readable. His reading and writing are the material. Essays sit pinned as torn sheets beside his photo, the measured figures sit on one pear-yellow field, and the writing board can be sorted. It says "curious engineer who reads and builds", not "résumé in a costume".

Why it won, in the light of every earlier round: it keeps what he picked in September (Soft and Ink: warm, softly rounded, three surfaces with soft shadows, sans only) and adds what every later round lacked: colour with character, a layout of its own, and his own interests as the content rather than a borrowed metaphor.

## Photo

The only photograph of the owner anywhere on the site: **p05** (Pics2, 8 Nov 2026), seated on a sofa, leaning back, dark leaf-print shirt. Files: `templates/hum/me-p05-1280.webp` and `me-p05-640.webp` (metadata removed). Crop focus: 58% across, 50% down. In the rebuild it moves to `site/images/` and replaces every other portrait.

## Material (from the Hallmark theme Hum)

| Token | Value | Job |
|---|---|---|
| paper | `oklch(97% 0.012 95)` with a generated grain | page |
| paper-2, paper-3 | `oklch(94.5% 0.018 95)`, `oklch(91% 0.022 95)` | bands, wells |
| card | `oklch(98.8% 0.007 95)` | torn sheets, card stock |
| ink | `oklch(20% 0.014 255)` | text |
| muted | `oklch(45% 0.014 255)` | labels |
| pear (accent) | `oklch(87% 0.175 96)`, deep `oklch(72% 0.16 92)` | the primary action and the figures field only |
| blue (accent-2) | `oklch(50% 0.17 250)` | links and the focus ring |
| coral (accent-3) | `oklch(70% 0.2 22)` | one loud moment at most |
| mint | `oklch(82% 0.15 152)` | growth (side quests, counts) |
| sugar, hill-1, hill-2 | `oklch(89% 0.035 236)`, `oklch(94.5% 0.03 118)`, `oklch(91.5% 0.045 135)` | sheet tints, the closing hills |

- **Type:** Chillax 500 and 600 throughout (Fontshare), sentence case, display tracking -0.03em. Emphasis is a pear highlighter band behind words, never inside a head.
- **Shape:** 24 px surfaces, 16 px card stock, 14 px inputs, pills for tabs and filters. No square corners.
- **Surfaces:** every sheet has a torn edge from seeded noise (no two alike) and stacked drop shadows falling down and right; grain on paper and fills.
- **Controls:** card stock with a 5 px edge that rises on hover and presses on click; spring easing on the primary button only.
- **Icons:** Lucide line icons in tinted rounded chips. **Pictures:** his one photo and essay cover diagrams drawn from the real systems; no stock in Hum.
- **Motion:** state changes only, plus a once-only arrival if added later (he liked ambient arrival in R08); reduced motion shows the end state.

## What the rebuild must keep

1. All five pages in Hum: home (hero with the essay pile, figures field, work cards, reading notes, closing hills), writing (filterable board), essay (one torn reading sheet, cover diagram, author, comments, subscribe), note (source scrap, body, more notes), about (route as steps, side quests, how I work, looking for).
2. The facts gate (`site/check-facts.mjs`), the build (`site/build.mjs`) and the light reading comfort: body 17 to 19 px, line height 1.5 to 1.7.
3. Alignment at 1440, 1280, 768 and 375, checked with `tools/check.mjs`.
4. Reader features in Hum's material: Cloudflare Web Analytics, giscus comments and reactions, subscribe box (service still to choose: Buttondown or Substack), RSS.

## Known gaps to close in the build (from Hallmark's sloplint)

- Spacing in the mockup was set by eye; move it onto the 4 px token scale.
- Controls need all eight states (`:active`, `:disabled` and so on).
- Decide whether the light-only Hum gets a dark mode (Soft and Ink had both).

## Open decision

None about the look. The build follows the R06 ladder: master layout, mid layout, inner layout, elements, colour and type, alignment and verification, each shown to the owner on real content.
