# AGENTS.md: portfoliov2 (v4)

Static site at https://tentaciopro.github.io/portfoliov2/: a home page and a build-in-public blog. No framework, no client script. Rebuilt on 1 Dec 2026 (branch `site-v4`); the old theme engine and Workbench editor live on the `main`, `portfolio-v3`, `portfolio-revamp` and `portfolio-wireframes` branches.

## Files

| Path | What it holds |
|---|---|
| `site/content.mjs` | Every word on the home page |
| `posts/<slug>.md` | Posts: front matter `title`, `date`, `kind: written\|curated`, `status: draft\|published`, `summary`, optional `link`, `source`, `project` |
| `site/build.mjs` | Renders `dist/`: home, `writing/`, one page per post, `feed.xml`, `sitemap.xml`, `404.html` |
| `site/styles/` | `tokens.css` (Lumen theme tokens), `base.css`, `site.css` (stamp and page styles) |
| `site/check-facts.mjs` | Facts gate: every number on the home page and in essays must appear in the CV ledger; client names and phone numbers never appear |
| `site/serve.mjs` | Local preview at http://localhost:4321/portfoliov2/ |

## Rules

- Facts only. A number goes into `career-ops/cv.md` (tracked copy: `learning-tracker/career/evidence/master-facts.md`) before it goes on the site. Never weaken `check-facts.mjs` to pass.
- No client or partner names, no phone number, no commit counts.
- Colours and fonts only through tokens in `site/styles/tokens.css`; spacing through `--space-*`; no dashes in copy; lowercase display heads.
- Reading notes (`kind: curated`) are short notes in my words with a link to the source, never copies.
- Never deploy without the owner's go.

## Commands

```powershell
npm run dev      # build and preview
npm run check    # build and facts gate
npm run deploy   # check, then publish dist/ to gh-pages
```

Design check (optional): `node <hallmark-skill>/scripts/sloplint.mjs dist/index.html --genre atmospheric --render`.
