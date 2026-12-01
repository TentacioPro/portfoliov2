"""Writes one Markdown record per design (design/designs/<round>/<slug>.md) and registers every
design notebook file in design/notebook.toml, so the project-notebook helper can version and hash them.

    python design/tools/build_records.py
    python <project-notebook>/scripts/notebook.py backfill --root design --config notebook.toml --write
    python <project-notebook>/scripts/notebook.py stamp    --root design --config notebook.toml --write
    python <project-notebook>/scripts/notebook.py check    --root design --config notebook.toml

Edit the ROUNDS and DESIGNS tables below, never the generated records by hand (hand notes go in the
round files under design/rounds/, which this script does not overwrite).
Sources are cited per round. Owner quotes are verbatim from the logs named there.
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                      # design/
DRF = 'D:/Job Hunt/Design-Research-Factory'
LAB = 'D:/Job Hunt/Portfolio-Lab'

# Round defaults: when, where the files live, how designs were made and checked, what the owner said of the round.
ROUNDS = {
 'R01': dict(name='Ten instruments', date='2026-09-19', where=f'{LAB}/wireframes/ (index.html, meta.py, iterations.py, variants_a.py, variants_b.py)',
   made='Ten worlds taken from the audience\'s own tools (traces, datasheets, call logs), ordered by resonance; `impeccable concept-seed --scope direction --mode experience` (key e72a6baa) assigned Switchboard and dealt three challengers; drawn as SVG wireframes with a Python DSL (wf.py), one critique-and-revise pass each.',
   checked='Craft-floor rules on the wireframes (no eyebrows, section numbers only where real); claims only from the verified content pack. No browser build, no recruiter test.',
   verdict='Agent recommended Ledger, Trace and Metro. Superseded: round 2 was built to share nothing with round 1; the later lesson "résumé in ten costumes" applies to this round too.'),
 'R02': dict(name='Ten philosophies', date='2026-09-19', where=f'{DRF}/wireframes-v2/ (variants/v11..v20.py, index.html); {DRF}/11_Ten_Directions_Round2.md; critiques in {DRF}/research/critiques/',
   made='Video method (an adjective plus "moves X, never touches Y"), the DESIGN.md corpus (doc 04), 14 principles (doc 06), gallery log (doc 07), 24 philosophy cards (doc 09), exclusion map against round 1 (doc 10); a parallel-agent factory with one designer and one independent critic per direction, then a fix pass.',
   checked='Gates 1 to 4 (factory/GATES.md): exclusion proof, independent critic score out of 25 before the fix pass, Gate 4 re-check on the finished drawings. Contrast measured only for v20.',
   verdict='Agent recommended 11 Seam and 12 Bare Concrete (doc 12). Superseded the same night by the Stitch round. Owner, about rounds 1 to 3 together: every variant was "my resume context scattered".'),
 'R03': dict(name='Stitch crosses', date='2026-09-19', where=f'{DRF}/stitch/ (design-systems/ds-3.*.md, exports/<slug>/, review/, 05_V3_REVIEW_AND_LAYER_PROMPTS.md)',
   made='Google Stitch through its MCP server: ten design systems, each a round-2 skeleton crossed with a new palette; three screens each (desktop, interaction, phone); exports pulled by script.',
   checked='`stitch/tools/review_export.py` (copy diff against product truth, text size, contrast flags) plus contact sheets judged with a six-second recruiter lens.',
   verdict='Finalists 3.03 Column x Aubergine and 3.10 Spread x Vermilion, wildcard 3.09 Line x Indigo. Lesson recorded: "Same content everywhere means skins differ, ideas do not." Stitch output is a static comp, invents copy and leaks its own labels.'),
 'R04': dict(name='Portfolio v3 canvas, eleven rounds', date='2026-09-20 to 2026-09-27', where=f'{DRF}/design/portfolio-v3/ (LOG.md, DESIGN_BRIEF.md, rounds/r1..r11/*.dc.html, canvas.json, qa/); private Claude Design canvas artifact 6zNLWYJfTHDC5ixi5kdq1F',
   made='Claude Design canvas, one board per frame. From round 3: Hallmark macrostructures named per direction. From round 8: a locked brief (owner rules, DRF adjective pairs, a combined exclusion map, skill roster: design-first-ui-prompting, landing-page-design, web-design-engineer, Hallmark, better-typography, better-colors, better-layout) and one steering sentence per revision. From round 9: break at least four of six sameness defaults (D1 to D6).',
   checked='`qa/validate.mjs` per board: Impeccable detect, axe-core WCAG 2.2 AA with reduced motion, DOM checks (scroll width, sizes on the owner scale), reference-originality overlap. Checklist per direction: Hallmark slop test, Impeccable craft floor, Emil review-animations, Vercel Web Interface Guidelines, better-accessibility, better-writing.',
   verdict='Owner picked Round 10 Soft and Ink, merged as Round 11 "soft + ink, light dark modes", then built on branch portfolio-v3.'),
 'R05': dict(name='Theme engine and Workbench', date='2026-09-27', where='portfoliov2 branch main (themes engine, Workbench, qa:presets, qa:mix)',
   made='Every round-4 style turned into swappable parts in one theme engine: Round 11 (pixel-identical), the ten Round 10 styles, eight Round 5 animated styles and six Round 6 styles; a local Workbench editor to mix them.',
   checked='qa:presets (312 page checks across 25 styles) and qa:mix (720 page checks across 40 combinations), recorded on branch portfolio-revamp docs/REVAMP_DECISIONS.md.',
   verdict='Kept local as a studio; the live page stayed as it was (main, 27 Sep). Retired by the clean v4 rebuild (decision D009).'),
 'R06': dict(name='Revamp: wireframe ladder and illustrated Soft and Ink', date='2026-11-22', where='portfoliov2 branches portfolio-wireframes (docs/design/ITERATIONS.md, docs/design/wireframes/gen-01/) and portfolio-revamp (docs/REVAMP_DECISIONS.md, docs/review/)',
   made='An iteration ladder that decides one layer at a time on real content: master layout, mid layout, inner layout, elements, colour and type, alignment and verification. Generation 1 drew three homepage orders. The revamp kept Round 11\'s frame and added editorial artwork, a Reel-finder library and article replies.',
   checked='190 browser page checks at five widths in both modes, keyboard and no-JavaScript walkthrough, native zoom at 100, 200 and 400 percent, facts and link checks.',
   verdict='Kept on local branches; never released. The owner moved to a clean rebuild on 1 Dec.'),
 'R07': dict(name='Lumen, the v4 site', date='2026-12-01', where='portfoliov2 branch site-v4 (site/, posts/, site/styles/tokens.css); live at https://abishek.pro',
   made='Clean static rebuild (decision D009): one content file, a Markdown blog, Lumen tokens (violet-black night, lowercase Instrument Serif heads, brass and rose) with a mild light theme as the default (D011).',
   checked='Facts gate site/check-facts.mjs against the CV ledger; build; manual browser review.',
   verdict='Live. The owner then asked for a new direction and said the site keeps this style only until he picks.'),
 'R08': dict(name='Ten variants with a per-page brief', date='2026-12-01', where='design/archive/R08-ten-variants/ (one HTML home per direction, BRIEF.md, brief.html, index.html)',
   made='Owner profile (unconventional route, quick learner, curiosity, calm and precise, warm and rooted, design and engineering), then ten home pages, each with palette, fonts, layout and sections planned for home, writing, essay, note and about in BRIEF.md.',
   checked='Viewed at desktop and phone widths in the browser; no scripted gate.',
   verdict='Owner: "NOT ANY OF THOSE, clear any bias you have on design taste start fresh." He liked the ambient arrival motion of 9 Shoreline and 10 Live call, and ideas from his own world rather than design templates.'),
 'R09': dict(name='Lab of twenty-five ideas', date='2026-12-01', where='design/archive/R09-lab-25/ (engine.js, engine.css, data.js, make-data.mjs, NN-*.html, index.html)',
   made='Skill: motion-director. Twenty-five ideas from his world (voice, Chennai and Tamil, games, how he learns), each rendering all five pages from real content through one shared engine; arrival motion plays once per tab and respects reduced motion.',
   checked='design/tools/check.mjs: 25 directions x 6 page views x 4 widths plus a reduced-motion run, all passing; home screenshots reviewed at 1440 and 375.',
   verdict='Owner: "all look in an angle to be the same? the layouts stuck SAME?" and "KINDLY HAVE ONLY ONE PICTURE OF MINE THROUGHOUT". One shared engine gave every idea the same skeleton, and three or four photos repeated.'),
 'R10': dict(name='Lab 2: six directions with their own layouts', date='2026-12-01', where='design/archive/R10-lab-2/ (kit.js, data.js, a..f-*.html, index.html; photos/ local only); locked copy in design/templates/hum/',
   made='Skill: Hallmark (theme.mjs deal across four genres, theme files, macrostructures, the Floor). Each direction writes its own templates for all five pages; the shared kit holds only routing, icons, cover diagrams and photos. One owner photo throughout; other pictures are Lucide line icons, diagrams drawn from the real systems and a few credited Wikimedia Commons photos.',
   checked='design/tools/check.mjs (6 x 6 x 4 plus reduced motion), Hallmark sloplint 0 FAIL on all six (REFLEX spacing and control-state notes waived for mockups), screenshots at 1440 and 375 reviewed by eye.',
   verdict='Owner locked D Hum with photo p05: "I am liking Hum. Lock Hum. p05 suited."'),
}

def d(slug, name, essence, status='not picked', material='', verdict='', lesson='', files=''):
    return dict(slug=slug, name=name, essence=essence, status=status, material=material, verdict=verdict, lesson=lesson, files=files)

DESIGNS = {
 'R01': [
  d('01-ledger', 'Ledger', 'An editorial hairline ledger: projects as rows, the email set at headline size.', material='white, ink, one yellow', verdict='Agent pick for the safe baseline.'),
  d('02-datasheet', 'Datasheet', 'A component datasheet: honest limits stated as maximum ratings.'),
  d('03-trace', 'Trace', 'The site is one LLM trace; each project is a span you can open.', verdict='Agent pick: native to the audience and proves the observability story.'),
  d('04-inspector', 'Inspector', 'An MCP tool inspector on ultramarine with a pre-run case study.'),
  d('05-metro', 'Metro', 'A transit map where shared ideas are interchanges.', verdict='Agent pick: strongest identity that is still quick to read.'),
  d('06-specimen', 'Specimen', 'A variable-font specimen; a weight slider drives the page.'),
  d('07-transcript', 'Transcript', 'A scripted call transcript with tool-call rows.'),
  d('08-departures', 'Departures', 'A split-flap board with literal project statuses.'),
  d('09-build-manual', 'Build manual', 'Numbered builds with exploded diagrams and one-to-one call-outs.'),
  d('10-switchboard', 'Switchboard', 'A manual telephone exchange: plug a line to open a call slip.', verdict='Assigned by the concept-seed.'),
 ],
 'R02': [
  d('11-seam', 'Seam (kintsugi)', 'The repair is the beautiful part: four shards, gold only on the real repairs.', material='celadon and gold', verdict='Critic 17/25, highest. Agent pick with Bare Concrete.'),
  d('12-bare-concrete', 'Bare concrete', 'Truth to material: stepped slabs, spec lists, a default blue link.', material='concrete grey', verdict='Critic 16/25. Agent pick: cheapest to build and most legible.'),
  d('13-four-views', 'Four views (ukiyo-e)', 'Four prints on one horizon; vermilion only on the email.', material='indigo and vermilion', verdict='Critic 14/25.'),
  d('14-two-inks', 'Two inks (risograph)', 'A zine spread in two inks plus overprint.', material='aqua and burgundy', verdict='Critic 16/25. Wildcard: the most human of the ten.'),
  d('15-planes', 'Planes (neo-concrete)', 'Overlapping hinged planes; each turns to its case study.', material='chartreuse and violet', verdict='Critic 14/25.'),
  d('16-titles', 'Titles (cinematic)', 'One loud vermilion field, credits rows, a fixed copy-email bar.', material='flat vermilion-orange', verdict='Critic 13/25, lowest; read as Departures recoloured.'),
  d('17-column', 'The column (stoicism)', 'One column of numbered statements with "In my control / Not" notes.', material='aubergine', verdict='Critic 14/25.'),
  d('18-constraint', 'Constraint (Oulipo)', 'Ruled school paper; each project is three slips that recombine.', material='ruled paper', verdict='Critic 16/25. Wildcard: wry and cheap to build.'),
  d('19-hang', 'The hang (museum wall)', 'A salon hang on an aubergine wall with one red dot.', material='aubergine wall', verdict='Critic 15/25.'),
  d('20-pulli', 'Pulli (kolam)', 'One closed kolam line round every project; the build asserts the three kolam rules.', material='kaavi brick red', verdict='Critic 15/25; the only one with measured contrast (7.8:1).'),
 ],
 'R03': [
  d('3-01-slab-kaavi', 'Slab x Kaavi', 'Warm slab cards on a kaavi brick ground.', material='#7F3623 ground, #F4EBDD slab', verdict='Reserve: reads well; 11 px text; not distinct from round 1.'),
  d('3-02-bands-marble', 'Bands x Marble', 'Pale marble bands.', material='#EDEFEE ground', status='dropped', verdict='Drop: generic; one paraphrased line.'),
  d('3-03-column-aubergine', 'Column x Aubergine', 'Name large on the left, four statements on the right, an honest status note beside each project.', material='#57405F ground, lilac, coral dot', status='finalist', verdict='Finalist 1: zero flags; the status ledger is an idea beyond the skin.', lesson='A status ledger beside each project became taste rule 2, honest status.'),
  d('3-04-shards-riso', 'Shards x Riso', 'Riso shards over the text.', material='aqua, burgundy, navy', status='dropped', verdict='Drop: shards cover the text and email box; 9 px text; glass blur.'),
  d('3-05-hang-chartreuse', 'Hang x Chartreuse', 'A museum hang with colour swatches.', material='chartreuse, violet, orange', status='dropped', verdict='Drop: swatches are filler; leaked catalogue labels.'),
  d('3-06-titles-celadon', 'Titles x Celadon', 'A clean stacked list on celadon.', material='#A6B8A2 ground', status='fallback', verdict='Fallback: the most readable (7.4:1) but any portfolio could wear it.'),
  d('3-07-planes-ruled', 'Planes x Ruled', 'Sheets on ruled paper with a red margin.', material='#F7F8FC, red margin', status='dropped', verdict='Drop: sheets crop the text; 12 rewritten lines.'),
  d('3-08-slips-concrete', 'Slips x Concrete', 'Copy split into boxed slips on concrete.', material='#9B9B97 ground, #0000EE link', status='dropped', verdict='Drop: boxed tiles; leaked annotations.'),
  d('3-09-line-indigo', 'Line x Indigo', 'A dashed line routes through every project.', material='#1F2A5C ground, seal red', status='wildcard', verdict='Wildcard: the only true signature move, but the line strikes through text on phones.'),
  d('3-10-spread-vermilion', 'Spread x Vermilion', 'A huge name, an orange panel with four projects, the email button.', material='white and #E8481C', status='finalist', verdict='Finalist 2: most confident hierarchy; invented a claim; 11 px labels.'),
 ],
 'R04': [
  d('r01-ledger', 'R1 V1 Ledger', 'Ledger rows with a case-study popover; a dark phone frame.', status='rejected', verdict='Owner on round 1: "I don\'t like any of the designs."', lesson='A self-scored 12/12 is not evidence.'),
  d('r01-seam', 'R1 V2 Seam', 'Kintsugi shards that open.', status='rejected', verdict='Rejected with round 1.'),
  d('r01-column', 'R1 V3 Column', 'One column of statements that expand.', status='rejected', verdict='Rejected with round 1.'),
  d('r02-index', 'R2-1 Index', 'A clean text index of the work with rows that open.', status='liked', verdict='Owner on round 2: "this look nice & clean".'),
  d('r02-the-call', 'R2-2 The Call', 'The work told through one call.', status='liked', verdict='Owner: "nice & clean"; the agent\'s recommendation.'),
  d('r02-whats-live', 'R2-3 What\'s live', 'Projects filtered by what is live.', status='liked', verdict='Owner: "nice & clean".'),
  d('r03-the-call', 'R3-1 The Call', 'Call diagram hero (Hallmark 19 Map plus 14 Workflow).', material='IBM Plex Sans, cool white', verdict='Round 3 combined into 3c.'),
  d('r03-index', 'R3-2 Index', 'Text-only index (Hallmark 13 Index-First).', material='Geist, pure white'),
  d('r03-split-filter', 'R3-3 Split and filter', 'Sticky identity pane with status chips (Hallmark 16 Feature Stack).', material='Hanken Grotesk'),
  d('r03-questions', 'R3-4 Questions', 'Five recruiter questions (Hallmark 06 Conversational FAQ).', material='Schibsted Grotesk'),
  d('r03-letter', 'R3-5 Letter', 'One reading column in the first person with inline status (Hallmark 02 and 12).', material='Albert Sans'),
  d('r03-system-map', 'R3-6 System map', 'An architecture map: mine against other teams (Hallmark 19).', material='Figtree'),
  d('r03-diptych', 'R3-7 Diptych', 'Words left, evidence right, numbers first (Hallmark 15 Split Studio).', material='Onest'),
  d('r03-statement', 'R3-8 Statement', 'One large true sentence over a quiet list (Hallmark 03 Marquee Hero).', material='Bricolage Grotesque'),
  d('r03c-combos', 'R3c Combos X1 to X4', 'Call plus Index, Statement plus how it works, Identity pane plus Questions, Letter plus evidence cards.', status='rejected', verdict='Owner mid-round: "All variants are just minimalistic, black & white?"', lesson='Clean and correct is not enough; he wants colour and character.'),
  d('r04-signal', 'R4 W1 Signal', 'Night navy with a call waveform, green live state, amber write moment.', material='#0b1622, Space Grotesk, JetBrains Mono'),
  d('r04-mint', 'R4 W2 Mint', 'Mint and deep teal with big rounded cards and a coral action.', material='#dff1ea, Plus Jakarta Sans'),
  d('r04-madras', 'R4 W3 Madras', 'Indigo with a kolam dot grid, marigold and colour-block status tiles.', material='#1f2a6b, Anybody, Work Sans'),
  d('r04-blueprint', 'R4 W4 Blueprint', 'A cobalt drafting grid; solid lines are mine, dashed are other teams.', material='#1846a3, Archivo, IBM Plex Mono'),
  d('r04-riso', 'R4 W5 Riso', 'Riso blue and fluoro pink overprint circles with huge type.', material='#f4efe6, Darker Grotesque, Karla'),
  d('r04-aubergine', 'R4 W6 Aubergine', 'Plum and lilac, echoing Stitch finalist 3.03.', material='#2a1733, Sora'),
  d('r04-notebook', 'R4 W7 Notebook', 'Graph paper with handwritten red notes and sticky-note statuses.', material='#fbfaf3, Caveat, Nunito Sans'),
  d('r05-stack', 'R5-1 Stack', 'Four saturated cards stacking in a loop on warm peach.', status='liked', material='Bricolage Grotesque', verdict='Owner: round 5 "good".'),
  d('r05-glow', 'R5-2 Glow', 'A near-black bento with a rotating conic border and a cursor spotlight.', status='liked', material='Geist, lime CTA'),
  d('r05-kinetic', 'R5-3 Kinetic', 'Three opposing Anton marquee rows and a rotating email seal.', status='liked', material='bone, orange'),
  d('r05-os', 'R5-4 Os', 'abishek.os: a pastel desktop with windows, folders and a dock.', status='liked', material='Plus Jakarta Sans'),
  d('r05-orbit', 'R5-5 Orbit', 'Work on three rings by liveness, counter-rotating chips.', status='liked', material='DM Serif Display, Manrope', lesson='Serif headings broke his sans-only rule.'),
  d('r05-ascii', 'R5-6 Ascii', 'An acid-yellow page with a scrolling ASCII waveform of one call.', status='liked', material='JetBrains Mono, Space Grotesk'),
  d('r05-reel', 'R5-7 Reel', 'A horizontal reel of numbered panels with a progress bar.', status='liked', material='forest, cream, tangerine; Syne'),
  d('r05-aurora', 'R5-8 Aurora', 'Drifting pastel mesh with bobbing frosted cards.', status='liked', material='Instrument Serif italic', lesson='Serif and glass both fail his rules.'),
  d('r06-man-page', 'R6-1 abishek(1) man page', 'The portfolio as a Unix man page.', status='liked', verdict='Owner: round 6 "good". Validated v1 to v2.'),
  d('r06-datasheet', 'R6-2 Datasheet', 'A component datasheet, validated v1 to v2.', status='liked'),
  d('r06-departures', 'R6-3 Departures board', 'A departures board, validated v1 to v2.', status='liked'),
  d('r06-gallery-wall', 'R6-4 Gallery wall', 'A gallery wall.', status='liked', lesson='Serif again, against his rule.'),
  d('r06-stories', 'R6-5 Stories', 'Stories-style panels.', status='liked'),
  d('r06-swiss-poster', 'R6-6 Swiss poster', 'A Swiss poster grid.', status='liked'),
  d('r07-whole-round', 'R7 Docs, Preprint, Postcard, Command palette, Tracker, 1996 homepage', 'Six format costumes.', status='dropped', verdict='Owner dropped the whole round: "none suits my expectations".'),
  d('r08-field', 'R8-1 Field (bold and restrained)', 'One large focal object with quiet support.', verdict='Owner on round 8: "all look like existing research types".', lesson='Colour and signature changed but the skeleton stayed: the six sameness defaults D1 to D6 were written after this round.'),
  d('r08-plates', 'R8-2 Plates (selective and concrete)', 'Fewer opening claims, each backed by something visible.'),
  d('r08-figure', 'R8-3 Figure (precise and warm)', 'Explicit states with plain personal explanation.'),
  d('r08-shelves', 'R8-4 Shelves (exploratory and calm)', 'One optional evidence interaction in stable surroundings.'),
  d('r08-curtain', 'R8-5 Curtain (cinematic and readable)', 'Strong framing with ordinary navigation.'),
  d('r08-furniture', 'R8-6 Furniture (tactile and transparent)', 'Clear selection feedback and visible reasoning.'),
  d('r09-telescope', 'R9-1 Telescope', 'Telescopic text: a 60-word first layer with depth on demand. Breaks all six sameness defaults.'),
  d('r09-brief', 'R9-2 Brief', 'A Mad Libs form: the visitor sets the question.'),
  d('r09-voice', 'R9-3 Voice', 'A monologue of the page itself, like synced captions.'),
  d('r09-gloss', 'R9-4 Gloss', 'Interlinear glossing: each line in two registers, numbers in the margin.'),
  d('r10-soft', 'R10-1 Soft', 'Raised surfaces with soft shadows, no outlines, a pill-bar nav with an inset active tab.', status='picked', material='Manrope; radii 6 and 10; owner scale 12/14/16/20/28/36 plus 72', verdict='Owner picked Soft and Ink.'),
  d('r10-ink', 'R10-2 Ink', 'A black page with hairline edges instead of shadows; the same tokens remapped.', status='picked', verdict='Owner picked Soft and Ink.'),
  d('r10-others', 'R10-3 to R10-8 Ma, Chart, Geometric, Candy, Product, Poster', 'Six more full page sets (home, project, writing, post, 404, writing app), all validated clean.', verdict='Validated (0 axe, 0 detector hits); not picked.'),
  d('r11-soft-and-ink', 'R11 Soft and Ink', 'Soft (light) and Ink (dark) as one design: Manrope, one layout, the owner scale, radii 6 and 10, one blue focus ring, a theme switch beside the socials.', status='shipped to branch', verdict='Owner: "soft + ink, light dark modes." 14 of 14 boards clean.', lesson='The closest ancestor of Hum: warm, softly rounded, three surfaces with soft shadows, sans only.'),
 ],
 'R05': [d('theme-engine', 'Theme engine and Workbench', 'All round-4 styles as swappable parts in one engine, mixed in a local Workbench editor.', status='retired', lesson='Mixing parts produced combinations, not ideas; the owner later chose a clean rebuild.')],
 'R06': [
  d('gen1-a-work-first', 'Gen 1 A: Work first', 'Lead statement, then the Reel-finder result, selected work, library and writing, contact.'),
  d('gen1-b-two-paths', 'Gen 1 B: Two paths', 'Lead statement, then work and library side by side, latest writing, contact.'),
  d('gen1-c-directory', 'Gen 1 C: Directory', 'Lead statement, then a destination list, featured result, recent library and writing, contact.'),
  d('revamp-illustrated', 'Illustrated Soft and Ink', 'Round 11\'s frame with editorial artwork beside the lead statement, a verified Reel-finder strip, a public library of 15 links in four collections and email replies per article.', status='local branch', lesson='The ladder (master, mid, inner, elements, colour and type, alignment) is the method to reuse when building Hum out.'),
 ],
 'R07': [d('lumen', 'Lumen', 'Violet-black night with lowercase Instrument Serif heads, a brass signal and a rose verb, a faint blueprint grid; a mild light theme by default.', status='live', material='Instrument Serif, Geist, Geist Mono', verdict='Live at abishek.pro until the Hum rebuild.', lesson='Its serif heads sit against his earlier sans-only rule.')],
 'R08': [
  d('1-notebook', 'Engineer\'s notebook', 'Graph paper, ink blue and one marker highlight; sketch to prototype to review to ship.', files='1-notebook.html'),
  d('2-tamil-voice', 'Tamil roots and voice', 'Warm white, maroon and turmeric; a வணக்கம் greeting and a waveform divider.', files='2-tamil-voice.html'),
  d('3-plain-technical', 'Plain technical', 'One 760 px column, Inter, the stack as inline code.', files='3-plain-technical.html'),
  d('4-field-journal', 'Field journal', 'Parchment, sepia plate and a red "Open to work" stamp.', files='4-field-journal.html'),
  d('5-quest-log', 'Quest log', 'Night panels with a character card and quests in progress.', files='5-quest-log.html'),
  d('6-side-roads', 'Side roads', 'The route as a transit map with hackathon side lines.', files='6-side-roads.html'),
  d('7-kolam', 'Kolam', 'A kolam that draws one line round a dot grid on load.', files='7-kolam.html'),
  d('8-patch-notes', 'Patch notes', 'Releases v0.1 to v1.0 with Added, Changed and Fixed lines.', files='8-patch-notes.html'),
  d('9-shoreline', 'Shoreline', 'The Marina at dusk; the headline streams in like a live transcript over a canvas sea.', status='liked motion', verdict='Owner liked its ambient arrival motion.', files='9-shoreline.html'),
  d('10-live-call', 'Live call', 'The hosted night look with a pulse through the call path and a simulated Tanglish call.', status='liked motion', verdict='Owner liked its ambient arrival motion.', files='10-live-call.html'),
 ],
 'R09': [d(s, n, e, files=f'{s}.html') for s, n, e in [
  ('01-spectrogram', 'Spectrogram', 'A spectrogram of a spoken line drawn left to right as the headline lights.'),
  ('02-oscilloscope', 'Oscilloscope', 'The reply trace stops the instant the caller cuts in.'),
  ('03-radio-dial', 'Radio dial', 'The route tuned on a dial, 2019 to 2026.'),
  ('04-split-flap', 'Split-flap board', 'Chennai Central departure board; the headline flips into place.'),
  ('05-monsoon-glass', 'Monsoon glass', 'Rain on glass over his photo.'),
  ('06-waterfall', 'Network waterfall', 'The call path as a devtools waterfall.'),
  ('07-thermal-receipt', 'Thermal receipt', 'Measured figures itemised like a receipt.'),
  ('08-cassette', 'Cassette', 'Work on side A, writing on side B.'),
  ('09-subtitles', 'Subtitles', 'A cinema frame with a Tamil line and an English subtitle.'),
  ('10-palm-leaf', 'Palm leaf', 'The hero as a bundle of olai leaves.'),
  ('11-tea-kadai', 'Tea kadai board', 'A chalk menu listing his work as today\'s special.'),
  ('12-fog-of-war', 'Fog of war', 'Fog lifts along the explored route on an open-world map.'),
  ('13-guiding-wind', 'Guiding wind', 'A gust of thin lines points toward the work.'),
  ('14-clock', 'Route clock', 'A clock fast-forwards from Jan 2025 to Nov 2026.'),
  ('15-sketch-to-screen', 'Sketch to screen', 'A pencil wireframe draws itself, then the real page replaces it.'),
  ('16-daw-timeline', 'DAW timeline', 'One call as tracks in an audio editor.'),
  ('17-contact-sheet', 'Contact sheet', 'His photos as a film strip with a grease-pencil pick.'),
  ('18-state-file', 'State file', 'The page as a hashed Markdown state file with a real SHA-256.'),
  ('19-transcript', 'Transcript', 'The home page as a short written Q and A.'),
  ('20-weak-signal', 'Weak signal', 'The page arrives like a call on a bad network.'),
  ('21-bilingual-edition', 'Bilingual edition', 'Facing pages, Tamil headings on the left.'),
  ('22-recall-search', 'Recall search', 'Search the site by what you remember (the Reel-finder idea).'),
  ('23-ivr-keypad', 'IVR keypad', '"Press 1 for work": navigation as a phone menu.'),
  ('24-train-window', 'Train window', 'A suburban train window braking at Chennai.'),
  ('25-mixing-desk', 'Mixing desk', 'The call path as channels with faders at unity.')]],
 'R10': [
  d('a-darkroom', 'A Darkroom', 'Photographic poster: his portrait printed deep and full-bleed, a hairline headline plate, the work as a collector\'s sheet.', material='Hallmark Darkroom: print black, Sofia Sans Extra Condensed 200 over Barlow, one amber safelight', files='a-darkroom.html', lesson='Uppercase condensed heads read as a poster, not as him.'),
  d('b-newsprint', 'B Newsprint', 'A broadsheet front page: his NammaKural essay is the lead story; work and route as listings in the rail.', material='Hallmark Newsprint: Zilla Slab over Spectral, dried brick', files='b-newsprint.html', lesson='Serif body, against his rule.'),
  d('c-blueprint', 'C Blueprint', 'A drawing sheet: title block, the route as a real dimension string, the call path on a grid, his photo as a cyanotype.', material='Hallmark Blueprint: Prussian blue, Chakra Petch over IBM Plex', files='c-blueprint.html'),
  d('d-hum', 'D Hum', 'Reading-led cut paper: essays pinned as torn sheets beside his photo, a pear field of figures, a writing board you can filter.', status='locked', material='Hallmark Hum: grained cream paper, Chillax throughout, pear, blue, coral and mint, card-stock controls, torn edges', verdict='Owner: "I am liking Hum. Lock Hum. p05 suited."', files='d-hum.html', lesson='It won because it is warm, rounded and sans like Soft and Ink, and because his curiosity (the reading) is the material, not a costume.'),
  d('e-terminal', 'E Terminal', 'A shell session; his portrait printed in the letters of his own headline; the AgenticLoop change as a diff.', material='Hallmark Terminal: Martian Mono, phosphor green', files='e-terminal.html'),
  d('f-furrow', 'F Furrow', 'A generated survey map of his route with pins and one entry open as a notebook card.', material='Hallmark Furrow: manila paper, Red Hat, tangerine', files='f-furrow.html'),
 ],
}

ROUND_DIR = {'R08': 'design/archive/R08-ten-variants', 'R09': 'design/archive/R09-lab-25', 'R10': 'design/archive/R10-lab-2'}

def record(rid, x):
    R = ROUNDS[rid]
    files = f'`{ROUND_DIR[rid]}/{x["files"]}`' if x['files'] and rid in ROUND_DIR else R['where']
    shots = f'\n- Screenshots: `{ROUND_DIR[rid]}/shots/{x["slug"]}-1440.webp` and `-375.webp`' if rid in ROUND_DIR else ''
    out = [f'# {x["name"]}', '', f'**Round:** {rid}, {R["name"]} ({R["date"]}). **Status:** {x["status"]}.', '',
           '## Essence', '', x['essence'], '']
    if x['material']: out += ['## Material', '', x['material'], '']
    out += ['## How it was made', '', R['made'], '', '## How it was checked', '', R['checked'], '',
            '## Verdict', '', x['verdict'] or R['verdict'], '']
    if x['lesson']: out += ['## Lesson', '', x['lesson'], '']
    out += ['## Files', '', f'- {files}{shots}', f'- Round record: `rounds/{rid}.md`', '']
    return '\n'.join(out)

def slugify(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

docs = []  # (path, role, title, description)
for rid, items in DESIGNS.items():
    os.makedirs(os.path.join(ROOT, 'designs', rid), exist_ok=True)
    for x in items:
        rel = f'designs/{rid}/{x["slug"]}.md'
        body = record(rid, x)
        p = os.path.join(ROOT, rel)
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
        head = re.match(r'^---\n[\s\S]*?\n---\n', old)
        open(p, 'w', encoding='utf-8', newline='\n').write((head.group(0) if head else '') + body)
        docs.append((rel, 'design', x['name'], f'{rid} {ROUNDS[rid]["name"]}: {x["essence"]}'[:200]))

TOP = [('README.md', 'index', 'Design notebook', 'Start here: where every design lives, how to ideate the next one, and the rules every design session follows.'),
       ('LOCKED.md', 'checkpoint', 'Locked direction: Hum', 'The design the owner locked on 1 Dec 2026, its tokens, photo and rules, and what the rebuild must keep.'),
       ('PLAYBOOK.md', 'reference', 'Design playbook', 'The method that produced natural outputs: inputs, skills, steps, gates and prompts, in order.'),
       ('LESSONS.md', 'decisions', 'Lessons and owner verdicts', 'Every round\'s verdict in the owner\'s words, the taste rules they add up to, and the failure patterns to avoid.'),
       ('templates/README.md', 'reference', 'Templates', 'The two switchable templates, Lumen (live) and Hum (locked), where their files live and how to switch.'),
       ('templates/lumen/README.md', 'reference', 'Lumen template', 'The hosted Lumen template: where its build files live, its material, and its record.'),
       ('SKILLS.md', 'reference', 'Skills used', 'Each design skill and tool used across the rounds: what it contributed, how it was validated, and when to reach for it.')]
for rid in ROUNDS:
    TOP.append((f'rounds/{rid}.md', 'round', f'{rid} {ROUNDS[rid]["name"]}', f'{ROUNDS[rid]["date"]}: how round {rid} was made, checked and judged, with links to each design.'))

def q(s): return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'
cfg = ['namespace = "design"', '', '[fields]', 'id = "id"', 'version = "version"', 'hash = "content_sha256"', 'sections = "sections"', '',
       '[defaults]', 'owner = "Abishek M"', '']
for rel, role, title, desc in TOP + docs:
    cfg += [f'[documents.{q(rel)}]', f'role = {q(role)}', f'title = {q(title)}', f'description = {q(desc)}', '']
open(os.path.join(ROOT, 'notebook.toml'), 'w', encoding='utf-8', newline='\n').write('\n'.join(cfg))

# Round files keep their hand-written body; only the design index between the markers is regenerated.
for rid, R in ROUNDS.items():
    p = os.path.join(ROOT, 'rounds', f'{rid}.md')
    idx = '\n'.join(f'| [{x["name"]}](../designs/{rid}/{x["slug"]}.md) | {x["status"]} | {x["essence"]} |' for x in DESIGNS[rid])
    block = f'<!-- designs:start -->\n| Design | Status | Essence |\n|---|---|---|\n{idx}\n<!-- designs:end -->'
    if os.path.exists(p):
        s = open(p, encoding='utf-8').read()
        s = re.sub(r'<!-- designs:start -->[\s\S]*?<!-- designs:end -->', block, s)
        open(p, 'w', encoding='utf-8', newline='\n').write(s)
print(f'{len(docs)} design records, {len(TOP)} top and round documents registered')
