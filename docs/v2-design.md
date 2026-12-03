# v2 design (decided overnight 2026-12-01, Lina asleep; open questions at end)

Brief: docs/v2-brief.md. Reference study: docs/v2-reference-notes.md.

## D1 Stack: keep Next.js 15 static export, restyle
- Why: least risk; content/*.toml|md stay source of facts; deploy workflow unchanged; zh plumbing kept.
- New components under `src/components/v2/`; old PRISM components dropped once unused.
- Drop template leftovers: font preload from template author's domain, "Academic Website"/"PhD" metadata, theme toggle (one designed palette, no dark/light switch).

## D2 Concept (the signature) = patent front page
- Reference logic: one concept on home, projects live inside it, one click away. Their concept = illustration; ours = Lina's own world.
- Home = a paper "front page" on a saturated ground, laid out like a published patent application's first page: bibliographic fields with INID codes (WIPO ST.9: (71) name, (54) title, (22) date, (57) abstract), then "Drawings" = projects as Fig. 1..n.
- INID codes = real structure from her field, each with a plain label beside it -> readable for non-IP visitors.
- No fake numbers: no invented application/publication number, no office logo, no WIPO branding. Date field = `config.toml` `site.last_updated`.
- Figure numbering justified: patent convention + order on the sheet; Fig. 1 = Patent Atlas (flagship).

## D3 Palette (tokens in globals.css, one block)
- ground `#12403C` deep lake teal (Geneva/Léman; saturated single ground like reference, not their blue)
- paper `#F3F4EF` cool off-white sheet
- ink `#16211F`; ink-muted `#51605C`; rule = ink 16%
- stamp `#B3342B` red: date stamp + solid-button hover only
- on-ground text = paper.

## D4 Type
- Newsreader (Google, opsz variable): display + body. Big titles opsz high, tight leading.
- IBM Plex Sans Condensed: UI, field labels, captions. Sentence case (no all-caps labels).
- Self-hosted via next/font (built at deploy; no third-party request from visitor).

## D5 Layout
```
desktop
[ground]  Na (Lina) Li                      Projects  Spotlight  Gallery  CV  [Contact]
  +------------------------------------------------------------------------------+
  | (71) Name   Na (Lina) Li                         [stamp: updated <date>]     |
  | (54) Title  <big serif headline, 2 lines>                                     |
  | (73) Based  Geneva, Switzerland                                               |
  |------------------------------------------------------------------------------|
  | (57) Abstract  <bio first paragraph, serif 22-24px>   | Fig. 1 Patent Atlas  |
  |                <focus list: interests>                 |  [large image]       |
  |------------------------------------------------------------------------------|
  | Drawings   Fig.2 [img] Fig.3 [img] Fig.4 [img] Fig.5 [img] ...  (grid)        |
  +------------------------------------------------------------------------------+
  footer: contact, LinkedIn, CV download, updated
mobile: sheet full width, fields stacked, Fig. 1 under abstract, drawings 2-col.
```
- Left aligned throughout. Sheet max ~1180px. Hairlines only where they separate fields.
- Figure click -> project sheet dialog (detail: title, subtitle, text, tags as plain list, link, credit). Esc closes, arrows prev/next. Plain href `/projects/#<slug>` = no-JS fallback + shareable.
- Inner pages (`/projects/`, `/articles/`, `/gallery/`, `/cv/`) = same paper sheet on ground, sheet head with page title (INID-style label not repeated; plain).

## D6 Motion
- One moment: date stamp presses onto sheet on first load (scale+rotate, ~500ms). Reduced motion -> static.
- Dialog open/close fade. No scroll-reveals, no grain animation (reference has it; we skip: noise + motion budget).

## D7 Copy
- Facts only from content/*. Headline (54) written from bio's own claim (translating complex legal/technical info for wide audiences).
- All visitor text via humanizer before ship.

## D8 Language
- i18n stays as config has it (`enabled = false`, English). content_zh untouched.

## D9 After fresh review (sonnet, 2026-12-01: verdict fix, 8 findings)
- Taken: headline 2 lines (max 76px, balance); role line under (71) (from cv.md: PCT work, Geneva); one-line note explaining the patent layout; mobile: Fig. 1 before abstract, header email pill hidden (footer has it), stamp small top-right; nav targets 44px; dialog image first on mobile.
- Already fixed before review shots: "Image credit" label, dt/dd alignment. CV download pill already at top.
- Left to Lina (her own words): abstract opens with smart cities (bio.md); name forms "Na (Lina) LI" (config site.title) vs "Na Li" (author.name).
- Not changed: gallery photo crops/captions = source photos + gallery.toml text; LinkedIn embed blank only offline.

## Open questions for Lina (morning)
- Q1 Patent front-page concept OK? Alt: quieter plain layout with same palette.
- Q2 Colour: lake teal ground OK?
- Q3 Headline wording.
- Q4 Turn the Chinese version back on?
- Q5 Theme toggle removed (one palette). OK?
- Q6 Bio opens with smart cities; lead with WIPO/PCT work instead?
- Q7 One name form everywhere: "Na (Lina) Li"?

## D10 New direction (Lina, 2026-12-01, supersedes D2, D5, D6; Q1 answered)
- Style = gizemakdag.com logic: one-screen home, no scroll; one illustrated portrait fills screen; single saturated ground; serif display + mono uppercase UI (Lina asked for this style: overrides generic-look taste rules); grain; pills; side panel list bottom-right; overlay sheets (project, info), Esc/arrows.
- Project presentation = trevornoah.com logic: top of head torn open, projects pop out of head as objects.
- Portrait: drawn by Claude as SVG, inspired by na-li-headshot.jpg (long dark wavy hair + fringe, big smile, red lips, black blazer, white collar, gold stud). Not a traced photo; painted texture via SVG filters.
- Motion: on load lid (hair top) lifts off, ideas pop out staggered, then gentle float. Reduced motion -> final state, no lid.
- Ideas = project thumbnails masked in idea shapes (bubble, cloud, bulb, rounded card) with cream rim. Layout in head-relative units `--u` = min(1vh, 1.05vw).
- Inner pages (/projects, /articles, /gallery, /cv) keep, restyled to ground + cream.
- Palette kept teal (Q2 still open): ground #0f4a46, cream #f6ede4, lip #c8372d.

## D11 Built (2026-12-01, branch v2)
- Portrait = src/components/v2/Portrait.tsx (3 SVG layers, torn-paper rim via feDisplacementMap). Idea slots = src/lib/v2/data.ts IDEA_SLOTS; phone spread via --sx/--sy in globals.css.
- Side panel hidden < 1100px (hint only); text links hidden < 900px (reachable in Info sheet).
- Info = <dialog id="info"> on home; /#info opens it from other pages (HomeSheets.tsx).
- Waivers: website-waivers.txt (screen-words long reads, next/font literal, hidden h1 wide-text).
- Open for Lina: portrait likeness/feel; colour (teal vs another ground); Q4-Q7 above still open.

## D12 Lina's feedback 2 (2026-12-01): supersedes D10 portrait + motion
- Portrait: oil-painting feel like gizemakdag.com (skin tones, lashes, glossy lips), artistic, upbeat; not childish, not scary.
- Face + body fill the whole page (one image). Ideas smaller, pop out ONE AT A TIME; side text changes with each (now / up next).
- Ground burgundy (#5a1622), painted texture + white flecks.
- Built: art/build_portrait.py paints SVG -> public/portrait/painting.jpg + lid.png (1600x1200 canvas, opening at 760,233; LID_BOX 300,40,920,300). IdeaStream.tsx: pop every 3 s, 3 live, hover/focus pauses, reduced motion = still.
- Limit found: code-drawn face reads as smooth digital illustration, not oil painting. Option put to Lina: she makes the painted portrait with an image tool from her photo (prompt in chat); build_portrait.py then cuts the head open on her image.

## D13 Lina's feedback 3 (2026-12-02): supersedes D12 build
- Portrait = Lina's own oil painting (art/portrait-b.png). Code-drawn version A deleted (git history: art/build_portrait.py before this entry).
- Look: slight blur; white dry-brush ripple rings round the head; white square pixel flecks. Ground = painting edge colour (globals.css --ground).
- Opening: torn sticker, not a hole (hole read as scary): slanted uneven white torn edge, page shows through; lid = torn-off hair piece lifting away on load.
- Ideas: gentle pop (no overshoot), slow sway/bob while alive; hover grows; click swells it, others fade, then /projects/<slug>/ opens (one page per project).
- Face alive: irises are separate layers (art/eyes-b.json traces); eyes follow the newest idea, the hovered one, the clicked one; occasional blink.
- Built by art/build_from_image.py -> public/portrait/b/* + src/lib/v2/portrait-b.json (geometry the page reads).

## D14 Lina's answers (2026-12-02)
- Name everywhere = "Na LI" (no parentheses, no "Lina"; LI capitals). Published author lines in cv.md keep "Na Li" as published.
- Chinese version stays off (config.toml [i18n] enabled = false). No light/dark theme switch.
- Bio opens with innovation (content/bio.md first paragraph).

## D15 Lina's feedback 4 (2026-12-02)
- Link previews/titles: "Na LI, innovation and communication" (layout.tsx). Info role line without location.
- Flecks: sparse irregular pixel specks (art/make_flecks.py -> public/flecks.svg; painting flecks fewer/fainter); grain halved. Round dense dots read as too obvious, crowded the CV.
- Spotlight off menus (config.toml `hidden`), /articles/ kept; PCT Stories project lists published stories (projects.toml `[[items.stories]]`).
- Image credit printed on the image (CreditedImage.tsx), not in the field list.
- Ideas: pop every 2.3 s, stay at their own spot (one per project), then the eyes wander between them. Hint text old-school grey pink (--rose).
- Info: "what to get in touch about" line; email under a pink brush stroke, rubbed away to read (ScratchReveal.tsx; focus reveals for keyboard).
