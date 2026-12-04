# AGENTS.md: portfoliov2 (v4)

Static site at https://abishek.pro: a home page and a build-in-public blog. No framework, no client script. Rebuilt on 1 Dec 2026 (branch `site-v4`). Every earlier version, including the theme engine and Workbench editor, is kept in the private repo `portfolio` (code in its `code/<month>` tags).

## Files

| Path | What it holds |
|---|---|
| `site/content.mjs` | Every word on the home page |
| `posts/<slug>.md` | Posts: front matter `title`, `date`, `kind: written\|curated`, `status: draft\|published`, `summary`, optional `link`, `source`, `project` |
| `site/build.mjs` | Renders `dist/`: home, `writing/`, one page per post, `feed.xml`, `sitemap.xml`, `404.html` |
| `site/templates/<name>/` | Switchable templates: `lumen` (live; `template.json` plus `styles/tokens.css`, `base.css`, `site.css`) and `hum` (locked, build pending). `SITE_TEMPLATE` picks one; Lumen is the default |
| `site/check-facts.mjs` | Facts gate: every number on the home page and in essays must appear in the CV ledger; client names and phone numbers never appear |
| `site/serve.mjs` | Local preview at http://localhost:4321/portfoliov2/ |
| `site/templates/` | The two switchable templates: `lumen` (live) and `hum` (locked, styles arrive with the rebuild); `SITE_TEMPLATE` picks one |

## Rules

- Design work lives in the private repo `portfolio` (`D:/Job Hunt/portfolio`): every design since Jan 2025 as self-contained HTML with a record each, the locked direction (`method/LOCKED.md`, Hum with photo p05, whose files are in `site/images/me-p05-*.webp` here), the method, owner verdicts and the tools (`tools/capture.mjs`, `tools/check.mjs`, `tools/make-data.mjs`). New designs get their file and record there, not here.

- Facts only. A number goes into `career-ops/cv.md` (tracked copy: `learning-tracker/career/evidence/master-facts.md`) before it goes on the site. Never weaken `check-facts.mjs` to pass.
- No client or partner names, no phone number, no commit counts.
- Colours and fonts only through tokens in the template's `styles/tokens.css`; spacing through `--space-*`; no dashes in copy; lowercase display heads.
- Reading notes (`kind: curated`) are short notes in my words with a link to the source, never copies.
- Never deploy without the owner's go. The live site stays Lumen with analytics: `npm run deploy` runs `site/check-deploy.mjs`, which stops on any other template or a build without the beacon, Search Console tag or share tags (needs the git-ignored `site/analytics.local.json`, see `docs/ANALYTICS_AND_SEO.md`). Never bypass it with a bare `gh-pages` call; new designs are stored, not deployed.

## Commands

```powershell
npm run dev      # build and preview
npm run check    # build and facts gate
npm run deploy   # check, then publish dist/ to gh-pages
```

Design checks: `npm run design:check` (every page view at four widths plus reduced motion, on the locked Hum mockup); `node <hallmark-skill>/scripts/sloplint.mjs <page>.html`.
