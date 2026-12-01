# portfoliov2: Abishek M, AI engineer (voice agents)

Source for https://tentaciopro.github.io/portfoliov2/: a home page and a build-in-public blog.

- Home page text: `site/content.mjs`
- Posts: `posts/*.md` (essays are `kind: written`, reading notes are `kind: curated`)
- Build: `npm run build` writes `dist/`; `npm run dev` builds and serves it at http://localhost:4321/portfoliov2/
- Publish: `npm run deploy` (runs the facts check first)

- Design: every design, the locked direction (Hum) and the design notebook are in the private repo `portfolio-design-journey` (`D:/Job Hunt/portfolio-design-journey`, https://github.com/TentacioPro/portfolio-design-journey).

Working rules for coding agents are in [AGENTS.md](AGENTS.md).
