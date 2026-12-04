# Analytics, search and share previews for abishek.pro

Branch `seo-analytics` (worktree `D:/Job Hunt/portfoliov2-wt/seo`), cut from `design-lab-25` on 4 Dec 2026. Its Lumen build was byte-identical to what `gh-pages` served that day (`site-v4` builds the same output; `design-lab-25` is `site-v4` plus the template split). **Nothing here is deployed yet.**

## What the build now does

| Piece | Where | Notes |
|---|---|---|
| Cloudflare Web Analytics beacon | every page, end of `<body>` | token from `site/analytics.local.json` (`cloudflareToken`) or env `CF_BEACON_TOKEN`; without it the page carries an HTML comment and the build prints `cloudflare off` |
| Google Search Console tag | home page `<head>` | `googleSiteVerification` in the same file, or env `GOOGLE_SITE_VERIFICATION` |
| Title and description | every page | home copy from `D:/career-notebook/discoverability/portfolio.md` (in `site/content.mjs`) |
| Canonical, `og:*`, `twitter:*` | every page | `og:type` profile on home, article on posts, website on `/writing/`; `og:image` 1200x630 with width, height and alt; `summary_large_image` |
| Person JSON-LD | home | Applied AI Engineer, Chennai IN, `knowsAbout`, `sameAs` GitHub and LinkedIn (`content.mjs` `person`) |
| BlogPosting JSON-LD | every post | headline, date, image, author |
| `sitemap.xml` | dist | home, `/writing/` and every published post with `lastmod`; 404 left out and marked `noindex` |
| `robots.txt` | dist | `Sitemap: https://abishek.pro/sitemap.xml` |
| Share images | `site/og/` (committed), copied to `dist/og/` | `home.png` plus one per post in `og/writing/<slug>.png`; all 1200x630, 38 to 69 KB |

`site/analytics.local.json` is git-ignored (`*.local.*`). Copy `site/analytics.example.json` to it and paste the two values. Only letters, digits, `_` and `-` are accepted; anything else stops the build, so a pasted whole `<script>` or `<meta>` tag is caught.

Commands:

```powershell
npm run check   # build, facts gate, meta gate (site/check-meta.mjs)
npm run og      # re-render site/og/*.png after changing the hero or adding a post
node site/render-og.mjs --banner "D:/career-notebook/discoverability/linkedin-banner.png"   # also the LinkedIn banner
```

A new post without its own image falls back to `og/home.png`; run `npm run og` and commit the new PNG.

## Owner steps

**Status 4 Dec 2026:** step 1 is done. `abishek.pro` was already a JS-snippet site in Cloudflare Web Analytics, so its token was read rather than a new site added. The Search Console URL-prefix property `https://abishek.pro/` was added and its HTML-tag code read; Verify is not pressed yet. Both values are in the git-ignored `site/analytics.local.json` of this worktree, and `npm run check` prints `cloudflare on, search console tag on`. The beacon uses Cloudflare's current snippet form (`type="module"`).


**Status 4 Dec 2026, after deploy:** deployed with `npm run deploy` (gh-pages `be3d0cd`); https://abishek.pro/ serves the beacon, the verification tag, the share tags and `/og/*.png`. Search Console: ownership verified by HTML tag, `sitemap.xml` submitted, indexing requested for `/`, `/writing/` and `/writing/when-sari-is-not-yes/`. Google's last crawl of `/` was 30 Nov, before the domain served this site; it saw a `noindex` tag and picked another site as canonical, so the home page shows "Excluded by noindex" until Google recrawls (the live page has no `noindex`). Still open: LinkedIn Post Inspector on `https://abishek.pro/` (needs your LinkedIn sign-in) and uploading the banner.

1. **Get the two values and put them in the worktree** (you sign in; Claude never does).
   - Cloudflare: dash.cloudflare.com, Analytics and Logs, Web Analytics, **Add a site**, hostname `abishek.pro`, choose the **JS snippet** option (the DNS is not proxied by Cloudflare). From the snippet copy only the token, the value after `"token": "`.
   - Google Search Console: search.google.com/search-console, **Add property**, choose **URL prefix**, enter `https://abishek.pro/`, pick **HTML tag** under other methods. Copy only the `content="…"` value. Leave that tab open; do not press Verify yet.
   - Save both in `D:/Job Hunt/portfoliov2-wt/seo/site/analytics.local.json` (see the example file), or paste them to Claude and it writes the file. Run `npm run check`; it should print `cloudflare on, search console tag on`.
2. **Say go, then deploy** from the worktree: `npm run deploy` (runs the check, then publishes `dist/` to `gh-pages`). Merge `seo-analytics` into the branch you keep the site on when you're happy.
3. **After it is live (a minute or two):**
   - Search Console: press **Verify**. Then **Sitemaps**, enter `sitemap.xml`, Submit. Then **URL inspection**: paste `https://abishek.pro/`, **Request indexing**; repeat for `https://abishek.pro/writing/` and `https://abishek.pro/writing/when-sari-is-not-yes/`.
   - LinkedIn: open linkedin.com/post-inspector, inspect `https://abishek.pro/` so LinkedIn drops its cached preview and shows the new card. Do the same for any post URL before you share it.
   - Upload `D:/career-notebook/discoverability/linkedin-banner.png` as the LinkedIn background photo.
   - Cloudflare shows visits within a few minutes of the first real visit.

## Tagged links (UTM)

Use these instead of the bare URL so each source is labelled. `utm_content` on posts takes a short name for the post.

| Where | Link |
|---|---|
| LinkedIn profile (Contact info website, Featured) | `https://abishek.pro/?utm_source=linkedin&utm_medium=profile&utm_campaign=job_search` |
| LinkedIn post | `https://abishek.pro/?utm_source=linkedin&utm_medium=post&utm_campaign=job_search&utm_content=POST_NAME` |
| LinkedIn post about an essay | `https://abishek.pro/writing/when-sari-is-not-yes/?utm_source=linkedin&utm_medium=post&utm_campaign=job_search` |
| GitHub bio website field | `https://abishek.pro/?utm_source=github&utm_medium=profile&utm_campaign=job_search` |
| GitHub profile README | `https://abishek.pro/?utm_source=github&utm_medium=readme&utm_campaign=job_search` |
| Naukri profile | `https://abishek.pro/?utm_source=naukri&utm_medium=profile&utm_campaign=job_search` |
| Email signature | `https://abishek.pro/?utm_source=email&utm_medium=signature&utm_campaign=job_search` |
| CV (PDF link) | `https://abishek.pro/?utm_source=cv&utm_medium=pdf&utm_campaign=job_search` |
| WhatsApp group or channel | `https://abishek.pro/?utm_source=whatsapp&utm_medium=group&utm_campaign=job_search` |

Know the limits: the canonical tag points every tagged URL back to the clean one, so search is not split. Cloudflare Web Analytics reports by path, referrer, country and device; check in its dashboard whether it shows query strings at all. LinkedIn and GitHub visits are recognisable by referrer even without tags. WhatsApp, email and PDF clicks usually arrive with no referrer, so if the dashboard cannot filter on `utm_source`, the next step is small redirect pages per source (for example `/go/cv/`, `noindex`, forwarding to `/`) so each source shows as its own path. Not built yet.

## Checked on 4 Dec 2026

- `npm run check`: build ok, facts pass (19 files, 2 ledgers), meta pass (21 pages, 20 sitemap URLs).
- With test values in `analytics.local.json`: the beacon appears on every page and the verification tag on the home page only; a token with a space or quote stops the build. The test file was deleted.
