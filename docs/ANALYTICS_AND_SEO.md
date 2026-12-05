# Analytics, search and share previews for abishek.pro

Branch `seo-analytics` (worktree `D:/Job Hunt/portfoliov2-wt/seo`), cut from `design-lab-25` on 4 Dec 2026. Its Lumen build was byte-identical to what `gh-pages` served that day (`site-v4` builds the same output; `design-lab-25` is `site-v4` plus the template split). **Nothing here is deployed yet.**

## What the build now does

| Piece | Where | Notes |
|---|---|---|
| Cloudflare Web Analytics beacon | every page, end of `<body>`, only on the live host and not in opted-out browsers (see below) | token from `site/analytics.local.json` (`cloudflareToken`) or env `CF_BEACON_TOKEN`; without it the page carries an HTML comment and the build prints `cloudflare off` |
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

## Keeping Lumen live

The live site is the Lumen template with analytics. `npm run deploy` runs `site/check-deploy.mjs` after the checks and stops if the build used another template (`SITE_TEMPLATE=hum`), if the built CSS is not Lumen's, or if the home page lost the beacon, the Search Console tag, the share tags or the Person JSON-LD. So a deploy from a checkout without `site/analytics.local.json`, or with Hum switched on, never replaces the site. Other designs stay where they are kept: Hum in `site/templates/hum` (locked, not deployable), every other design in the private `portfolio` repo. Switching the live template is an owner decision: change `LIVE` in `site/check-deploy.mjs` in the same commit. Check without deploying: `npm run check && npm run check:deploy`.

## Not counting your own visits

Live since 4 Dec 2026 14:27 (gh-pages `2ca2797`); checked against the live site (opted-out browser loads no beacon, `?notrack=0` loads it again).


The beacon loads only on `abishek.pro` (never on localhost previews) and never in a browser you opted out. To opt a browser out, open this once in it:

`https://abishek.pro/?notrack=1`

You get an alert, "Visits from this browser are no longer counted", and the `?notrack` part is removed from the address bar. The setting lives in that browser's storage, so do it once in each one you use: laptop Chrome (and any other laptop browser or profile), the phone browser, and the in-app browsers of LinkedIn, WhatsApp and Gmail on the phone, since links opened inside those apps use their own storage (open the link from inside the app, for example by sending it to yourself). To count a browser again: `https://abishek.pro/?notrack=0`. Clearing site data or using a private window resets it.

Limits: Cloudflare Web Analytics keeps no IP addresses, so a whole Wi-Fi network can't be excluded, and other people on your Wi-Fi are counted like any visitor. Visits already recorded can't be removed afterwards; the dashboard filters (country, device, browser, path, referrer) are too coarse to pick out your own. The opt-out is the way, so set it on every device before you share links.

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

## WhatsApp group section and event counts (branch `whatsapp-community`, 5 Dec 2026)

The home page ends with "you read to the end": the Exploration with Abishek group, shown only after the visitor presses **show me the group** (a native `<details>`, so it works without script). The QR is WhatsApp's own group QR (`site/images/whatsapp-qr.webp`, cropped from the owner's screenshot on 5 Dec), so a scan opens the group directly and is **not counted**; reveals and button clicks are. `https://abishek.pro/join/` is a `noindex` page that loads the analytics and forwards to the invite in `site/content.mjs` (`community.invite`): share that link in posts to count clicks. If the WhatsApp invite link is ever reset, replace both the invite and the QR image.

Cloudflare counts visits and pages but not clicks. GoatCounter (free for personal sites, no cookies) counts these events too:

| Event | When |
|---|---|
| `community-seen` | the section comes into view: the visitor reached the end of the page |
| `community-reveal` | pressed show me the group |
| `community-join` | clicked open in whatsapp |
| `/join/` (page view) and `community-join-qr` | opened the shareable abishek.pro/join/ link, or its fallback link |
| `out-github.com`, `out-linkedin.com`, ... | clicked any link that leaves the site |
| `click-email` | clicked an email link |

**Owner step:** sign up at goatcounter.com (you create the account), pick a site code such as `abishek`, and add `"goatcounterCode": "abishek"` to `site/analytics.local.json`. `npm run check` then prints `goatcounter on`. Like the Cloudflare beacon, it loads only on abishek.pro and never in a browser opted out with `?notrack=1`. The dashboard is at `https://<code>.goatcounter.com`.

**Deployed 5 Dec 2026 ~14:00 IST** from `whatsapp-community` (gh-pages 7fbec73): WhatsApp section, GoatCounter (`abishek`) events, reworded work rows. Live checks: `/`, `/join/`, `/assets/whatsapp-qr.webp`, `/og/home.png` all 200; GoatCounter script on the home page. The branch is local only (push on the owner's word).

## Baseline before sharing in the hackathon channel (5 Dec 2026, ~14:45 IST)

GoatCounter, last 7 days: **4 real visits** (2 home, 2 writing), all Android phones in India, Chrome, referrer unknown; plus **1 agent test visit** (`utm_source=agent_test`, Windows) with one `community-seen` and one `community-reveal` event. Subtract the test row and those two events when comparing. End-to-end check passed: page views, UTM source (shown under Top referrers) and events all arrive within about 30 s.

Share link for the channel: `https://abishek.pro/?utm_source=hackathon&utm_medium=community&utm_campaign=wispr` (source shows under Top referrers, campaign under Campaigns).
