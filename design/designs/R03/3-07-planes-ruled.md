---
owner: Abishek M
type: design
title: Planes x Ruled
description: 'R03 Stitch crosses: Sheets on ruled paper with a red margin.'
id: design.designs-r03-3-07-planes-ruled
version: 1
content_sha256: "44a4333fafa90c4c53b3cdd55ccfde0acbbabc0bb156dcd207ea2a106edab780"
sections:
  essence: Essence
  material: Material
  how-it-was-made: How it was made
  how-it-was-checked: How it was checked
  verdict: Verdict
  files: Files
---
# Planes x Ruled

**Round:** R03, Stitch crosses (2026-09-19). **Status:** dropped.

## Essence

Sheets on ruled paper with a red margin.

## Material

#F7F8FC, red margin

## How it was made

Google Stitch through its MCP server: ten design systems, each a round-2 skeleton crossed with a new palette; three screens each (desktop, interaction, phone); exports pulled by script.

## How it was checked

`stitch/tools/review_export.py` (copy diff against product truth, text size, contrast flags) plus contact sheets judged with a six-second recruiter lens.

## Verdict

Drop: sheets crop the text; 12 rewritten lines.

## Files

- D:/Job Hunt/Design-Research-Factory/stitch/ (design-systems/ds-3.*.md, exports/<slug>/, review/, 05_V3_REVIEW_AND_LAYER_PROMPTS.md)
- Round record: `rounds/R03.md`
