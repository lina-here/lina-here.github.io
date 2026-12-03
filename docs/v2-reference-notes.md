# v2 reference notes (gizemakdag.com, read 2026-12-01)

Describe only. Nothing copied: no text, images, code, palette values, motif.
Source: page HTML + style.css + app.js fetched with curl (no browser; Playwright not installed).

## Structure
- One page = one full-viewport "stage", no scroll on home (body overflow hidden).
- Home: one big illustration fills screen (cover crop); projects live *inside* the image as interactive objects (animated, falling; click -> project). Concept-led: the site is a playful metaphor, not a list.
- Hash routes (`#/`, project slugs). Every other view = full-screen overlay "sheet" (role=dialog) over home: Projects index, single Project, Info, (Store). Close returns home. Esc closes, arrows prev/next project.
- Content from a JSON fetch -> rendered by vanilla JS. No framework.

## Chrome
- Top bar fixed, transparent over image: name as wordmark left (serif, ~30px); right: social text links (uppercase, underline-grow on hover) + pill buttons (Projects with count, Info solid/filled).
- Bottom-right side panel (~270px): short serif invitation line, small mono label, live list of current items (numbered rows, hairline borders), email link.
- Hover tag follows cursor with item name.

## Type
- Two faces only: expressive display serif (headings, big statements, roman + italic) + monospace for all UI/meta (12px, uppercase, +0.04em tracking).
- Huge headings on sheets: clamp(~54px, 7vw, ~120px), line-height .9, tight tracking.
- Body/description in serif ~24-26px, short measure (26-30ch).

## Colour + texture
- One saturated dark ground colour for everything (deep blue), cream text, one hot accent on hover of filled buttons. Hairline rules = cream at 30% alpha.
- Animated film-grain overlay (SVG noise, overlay blend, ~10-20% opacity), off under reduced motion.

## Layout on sheets
- Sticky top bar per sheet: label left (uppercase mono), round pill buttons right (prev/next/close).
- Project: 2-col grid, sticky text column (title, short desc, meta as dt/dd mono uppercase, pill link) + media column stacked.
- Index: auto-fill grid of 3:4 thumbs, caption row under each (number · title · year) separated by hairline; image zooms 1.06 on hover.
- Info: big name, role line, about in large serif, contact email big serif, lists of links with ↗ and hairlines, logo grid of clients (bordered cells).

## Motion
- Sheets: content fades up (18px) with staggered delays (.3/.42s+).
- Hover: rows nudge right 6px, underlines grow, pills invert.
- Physics animation on home; reduced-motion respected for grain + reveals.

## Mobile (<900px)
- Padding 34 -> 18px, top bar wraps, gradient behind it for legibility; side hint hidden on short screens; strips become horizontal scroll-snap.

## What to take (logic, not look)
- Single strong concept on home, projects reachable from it in one click.
- Two-typeface system: display serif + mono UI.
- One ground colour + cream + one accent; grain texture.
- Pills, hairlines, numbered uppercase rows, big serif headings.
- Overlay/sheet navigation feel, Esc/arrow keys.

## What not to take
- Their illustration, crying/tear motif, colour hex values, wording, layout pixel values verbatim.
- JS-only content (bad for SEO/no-JS): v2 keeps static HTML per page.
