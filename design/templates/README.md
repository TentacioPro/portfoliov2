---
owner: Abishek M
type: reference
title: Templates
description: The two switchable templates, Lumen (live) and Hum (locked), where their
  files live and how to switch.
id: design.templates-readme
version: 1
content_sha256: "c4ce05456881e670eae1082059a6f28df009a34aa4fdebb1379c69680c5b630f"
sections:
  switch: Switch
  adding-hum-to-the-build: Adding Hum to the build
---
# Templates

Two templates the site can switch between. Everything else is an archived round under `../archive/` or a record under `../designs/`.

| Template | State | Design files | Build files | Record |
|---|---|---|---|---|
| **Lumen** | Live at https://abishek.pro since 1 Dec 2026 | `lumen/README.md` (the build files are the design) | `site/templates/lumen/` (template.json, styles/) | `../designs/R07/lumen.md` |
| **Hum** | Locked 1 Dec 2026; mockup ready, build not started | `hum/hum.html` (all five pages), `hum/me-p05-*.webp` | `site/templates/hum/template.json` (styles arrive with the rebuild) | `../designs/R10/d-hum.md`, `../LOCKED.md` |

## Switch

```powershell
cd "D:\Job Hunt\portfoliov2"
npm run build            # Lumen, the default (identical to the live build)
npm run build:hum        # Hum: stops with a message until its styles exist
```

`site/build.mjs` reads `SITE_TEMPLATE` (default `lumen`), loads `site/templates/<name>/template.json` for the font links and the stylesheet list, and copies `site/templates/<name>/styles/` into `dist/assets/`. Content, posts and the facts gate are shared by both.

## Adding Hum to the build

1. Write `site/templates/hum/styles/` (tokens from `../LOCKED.md`) and list the files in its `template.json`.
2. Where Hum's page markup differs from Lumen's (the essay pile, torn sheets, the writing board), add Hum page functions to `site/build.mjs` behind `TEMPLATE === 'hum'`.
3. Check with `npm run design:check`, the facts gate and a visual pass at 1440, 1280, 768 and 375 before switching the deploy.
