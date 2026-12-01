---
owner: Abishek M
type: reference
title: Design playbook
description: 'The method that produced natural outputs: inputs, skills, steps, gates
  and prompts, in order.'
id: design.playbook
version: 2
content_sha256: "94800319420e8b13f811599b4ceb3a1fc2763450c3fbdcc0d3e8094f5274147e"
sections:
  1-inputs-before-any-drawing: 1. Inputs, before any drawing
  2-diverge-with-a-dealer-not-with-taste: 2. Diverge with a dealer, not with taste
  3-check-before-showing: 3. Check before showing
  4-show-then-let-him-choose: 4. Show, then let him choose
  5-after-the-pick: 5. After the pick
  motion: Motion
  prompts-that-worked: Prompts that worked
  stop-rules: Stop rules
---
# Design playbook

How to get a natural, owned design for this owner, distilled from ten rounds (R01 to R10). Round 10 is the first that produced a direction he locked; this is that round written down, with the guards earlier rounds taught.

## 1. Inputs, before any drawing

- **Facts:** `site/content.mjs` and `posts/` (checked against the CV ledger). Generate a data file from them (`archive/R09-lab-25/make-data.mjs` writes `data.js`), so mockups show real copy on every page. Never type copy into a mockup by hand.
- **The owner, as rules not adjectives:** read `LESSONS.md` § taste rules. The hard ones: sans only, softly rounded, real contrast, honest status, content loudest.
- **His world:** voice agents in Tamil, Chennai, the route (diploma, B.E., intern, trainee, AI engineer), hackathons, reading tools (reel-finder), open-world games. Use these as content and as moves, never as a costume over the same résumé block.
- **One photo:** the locked one (see `LOCKED.md`). Other pictures: Lucide line icons, diagrams drawn from the real systems (the call path, the state files, the search), and credited library photos where a picture helps.
- **Pages:** home, writing, essay, note, about. Every direction is judged on all five.

## 2. Diverge with a dealer, not with taste

1. Run Hallmark's dealer across several genres so the themes differ in paper, type and material, and skip the live site's theme:
   `node <hallmark>/scripts/theme.mjs deal --genre <atmospheric|editorial|playful|modern-minimal> --prompt "<who and what>" --n 3`
2. Pick about six that differ on every axis (light, mid, dark paper; serif, sans, mono, rounded; photo-led, words-led, diagram-led). Prefer sans themes for this owner.
3. Give each a **page shape** of its own (Hallmark macrostructures: photographic, broadsheet, bento sheet, workbench, session, map) and a **signature**: the one true thing shown at its best.
4. Write the six as **separate files with their own templates for all five pages**. Share only plumbing (`kit.js`: routing, icons, diagrams, photo) and data. This is the guard against R03 and R09, where one shared skeleton made every idea look the same.

## 3. Check before showing

- `node design/tools/check.mjs --dir <folder> shots`: every page view at 1440, 1280, 768, 375, plus reduced motion. Zero sideways overflow, zero script errors, an h1 and full content on each.
- `node <hallmark>/scripts/sloplint.mjs <file>.html`: zero FAIL. Waive a REFLEX only on the record (stamp comment) with a reason.
- Look at the 1440 and 375 home screenshots side by side as contact sheets. Fix what the eye finds (overlaps, wrapped labels, crops that lose the face).
- Count the photos of him: exactly one, everywhere.

## 4. Show, then let him choose

- Give a gallery page with a screenshot and one line per direction, plus a **photo picker** that swaps his one photo across all directions (`archive/R10-lab-2/index.html`).
- Keep the message short: what changed, what was checked, one question.
- Record his words verbatim in `LESSONS.md` and the round file.

## 5. After the pick

- Lock it in `LOCKED.md` (tokens, photo, rules, gaps) and copy the mockup to `templates/<name>/`.
- Build out with the R06 ladder, one layer per review: master layout, mid layout, inner layout, elements, colour and type, alignment and verification.
- Keep the facts gate and the full check green at each step. Deploy only on his go.

## Motion

He likes ambient arrival that plays once (R08 Shoreline and Live call). Use transform and opacity, under about 3 seconds, once per tab, paused off-screen, and complete and still with reduced motion. Skill: `motion-director`. Never motion as the only carrier of meaning.

## Prompts that worked

- Direction brief: "Theme <name> as a material, not a plan. Shape: <macrostructure>. Signature: <the one true thing>. One photo of him. All five pages with real content. Sans only, softly rounded."
- Steering a revision (from R04): "Make <target> more <adjective>. Here that means <observable change>. Preserve <invariants>. Judge success by <visible outcome>. Produce one revision."

## Stop rules

- If two directions share a skeleton, rewrite one before showing.
- If he says the set "looks the same", the fix is layouts, not colours.
- Six directions is enough; 25 was too many to make distinct.
