# OVIDIUS: Exhibition Design Spec
**Date:** 2026-12-03 (revised 2026-12-04: continuous daylight and the lit picture lamp, §4–5, §9) · **Status:** Design for owner review · **Due:** Thursday, December 17, 2026
**Supersedes:** conflicting text in `docs/ovidius-agent-kit/*` and `docs/discovery/2026-12-03-ovidius-design-review.md`.
**Authority:** the assignment (`docs/ovidius-agent-kit/00-ASSIGNMENT.txt`) governs academic requirements; this spec governs everything else.

> ## ⛔ Standing rules for every agent
> - **NEVER commit (or push). Always wait for the owner.** Where any skill or plan says "commit", stop and tell the owner what changed instead.
> - **Design first, then a written plan, then implementation.** Each gate needs owner approval.
> - **Never write the student's graded work** (essays, translation, obituary, advertisement). Build the presentation and use labelled placeholders.

---

## 1. Purpose and audience
- **What it is:** a self-coded, single-page digital exhibition for an Advanced Latin Literature final project (50 points). The teacher has approved a self-coded site.
- **Primary user:** the grader. They must find every rubric item quickly and read comfortably.
- **Secondary users:** classmates and other visitors.
- **Experience:** three paintings in a continuous, choreographed scroll. Numbered objects in each painting open the works in a paper "codex" reader. A plain archive, *Bibliotheca*, lists everything, and *Fontes* holds the MLA works cited.

## 2. Requirements traceability (assignment → site)
| Rubric item | Pts | Work id | Where |
|---|---:|---|---|
| Literary translation, 35–45 lines | 10 | `literary-translation` | Allocated scene hotspot (default Daphne) + Bibliotheca |
| Context essay, 350–450 words | 10 | `context-essay` | Allocated scene hotspot (default Ars) + Bibliotheca |
| Rhetorical analysis, 350–450 words, ≥3 Latin quotes | 10 | `rhetorical-analysis` | Allocated scene hotspot (default Thisbe) + Bibliotheca |
| Creative addition 1: **Obituary** | 5 | `obituary` | Bibliotheca "Creative additions" + nav link |
| Creative addition 2: **Advertisement** | 5 | `advertisement` | Bibliotheca "Creative additions" + nav link |
| Previous: Dear Venus article | ~1.7 | `dear-venus` | Ars hotspot + Bibliotheca |
| Previous: art critique article **and** recording | ~1.7 | `art-critique` (parts: `article`, `audio`) | Daphne hotspot + Bibliotheca, with the recording as its own row |
| Previous: investigative article **and** investigation map | ~1.7 | `babylonian-chronicle` (parts: `article`, `board`) | Thisbe hotspot + Bibliotheca, with the board as its own row |
| Web design: nav bar, function, visual appeal, relevant images, MLA for all images/material | 5 | n/a | Nav, gallery, tombstone credits, *Fontes* |

The per-item points for previous projects are an even split of 5 and are not given by the assignment. The essays and translation are also submitted as Google Docs on MySMES; the site does not replace that. The three academic works must be on three different texts. The allocation config (§6.3) enforces this as a one-to-one mapping.

## 3. Identity
- **Title:** `OVIDIUS`, subtitle *Amor et Metamorphosis*. Latin is spelled with U, not V ("no need to use the v's for u's"), and this applies to every label.
- **Hero copy:** "An exhibition in three rooms: love as an art, love as a force, love as a tragedy. Select the numbered objects in each painting to read the works."
- **Scene kickers (time of day):** I · MERIDIES, II · VESPER, III · NOX.
- **Far-layer keywords:** AMOR, FUGA, RIMA.
- **Section names:** Latin with English subtitles: *Bibliotheca · The archive*, *Fontes · Works cited*.

## 4. Visual system: Direction A, *Ab Meridie ad Noctem*
The scroll is one day, from noon to night, and the site shows it literally: sunlight from a portico falls across the gallery walls and changes with the hour. The paper library then rises over the night. (Decided with the owner on 2026-12-03, replacing the earlier dark-walls-throughout palette.)

### 4.1 The day
- **One number, the day:** 0 = noon, 0.5 = dusk, 1 = night. The rooms' kickers keep their hours: Room I MERIDIES, Room II VESPER, Room III NOX.
- **The day is continuous (revised 2026-12-04):** while the cover (hero) is on screen it is noon. From the moment the viewport's top edge reaches Room I's top edge, the day advances **linearly with scroll, with no resting places**, until Room III's bottom edge reaches the viewport's bottom edge: full night (1). It moves at two steady rates that meet at dusk (0.5) when Room II is centred on screen: one rate from noon to that point, another from there to night. Bibliotheca, Fontes and the colophon sit in the night. With each room centred on screen, the day is close to its room's hour (Room I early afternoon, Room II exactly 0.5, Room III near 0.9 or later). The day drives the wall, the text tone, the light, the lamp, the shadows, the nav, the dial and the hour.
- **Hours** (shown in the nav; matched to the scene kickers):

  | Day | Latin | English |
  |---|---|---|
  | 0–0.2 | HORA SEXTA | noon |
  | 0.2–0.4 | HORA NONA | mid-afternoon |
  | 0.4–0.75 | VESPER | evening |
  | 0.75–1 | PRIMA VIGILIA | first watch |

### 4.2 Walls and tones
- **Walls:** noon `#c8ba9e` (pale sunlit stone), dusk `#462616` (burnt amber), night `#0f0a0e` (near-black).
- **One wall for the whole screen (revised 2026-12-04):** the wall is a fixed, full-viewport layer behind the gallery, coloured by the day: noon → dusk → night, smoothstep-eased within each half (the same curve as before). It is built from three flat layers (noon, dusk, night) that only crossfade, so it never repaints. The rooms are transparent; the hero still paints noon. (Replaces the per-room walls and the bands between them.)
- **Text tones** follow the day, for every room at once:
  - **Day tone** while the day is below 0.25: ink `#25231e`, dim text as ink at 78%, accent `#544020`. The hero is always the day tone.
  - **Night tone** from 0.25: marble `#e9dfc9`, dim text as marble at 68%, accent brass `#b69a64`.
  - **Plain** between 0.08 and 0.44 (exclusive): dim text and accents take the full text colour, so the weakest text is never fainter than the main text while the wall passes through the middle browns.
  - Components colour text through the tone roles (`--fg`, `--fg-dim`, `--accent`).
- **Nav:** its backdrop is the current wall, darkened toward night only as far as its links need for AA. Its text flips between the day and night tones.

### 4.3 Light
- **Colonnade:** soft stripes of sunlight and column shadow from a Roman portico (*Ars* 1.67, Pompey's portico), on the wall: one fixed layer over the whole screen (revised 2026-12-04; it was one per room).
  - **Noon:** short, near-upright white stripes on the lower wall (the roof shades the top).
  - **Dusk:** the stripes climb, lean steeply, widen and turn gold.
  - **Night:** faint, cool silver-blue moonlight.
  - **Rendering:** three fixed layers (noon, dusk, night) that only crossfade and move, with soft edges baked into gradients.
  - **Not drawn:** a sun or moon on the walls, and plaster relief (both rejected after mockups).
- **Moulding:** each painting sits in a slim dark moulding (8px). The stripes cross the moulding but never the canvas.
- **Cast shadow:** follows the light. It is short and dropping at noon, long and sideways at dusk, and short and straight down (from the lamp) at night.
- **Picture lamp (revised 2026-12-04):** a slim brass tube on one short mounting block that sits on the frame's top rail, about 56% of the frame's width. By day it is a plain brass object. From late evening (`--lamp`, the same curve as before) it switches on:
  - its underside glows warm;
  - **its light falls onto the painting:** a warm wash brightest under the bar and fading down the canvas, with a scalloped edge (one cone per bulb), while the lower canvas sinks into shadow;
  - a faint grainy haze hangs in the air under the bar;
  - the frame's top rail and the wall around the frame warm (the moulding glint and the wall pool).
- **Paintings by day:** nothing draws over a canvas while the lamp is off. At night only the lamp's light does. The existing enter/exit dimming (§5) stays.

### 4.4 Readability
- **Text plates:** every text block (scene text and the tombstone) has a plate: a soft-edged patch of the current wall colour behind it.
  - A plate is invisible on its own, because it is always the wall's own colour.
  - It hides the stripes, the lamp pool and the cast shadow from behind words.
  - Its sides fade within half the column gap, so it never reaches a painting.
- **Contrast (revised 2026-12-04):** with any room's text centred on screen, all text meets WCAG AA against its actual background. While the day passes the middle browns (0.2 to 0.29), text on screen briefly drops below AA, to no less than 3.36:1 (above the 3:1 large-text minimum). The owner accepted this dip on 2026-12-04 in exchange for a continuously moving light. Unit tests check every text role at every point of the day: AA outside the dip, at least 3:1 everywhere. The nav meets AA at every point of the day. The palette constants and the CSS tokens are checked to match.

### 4.5 Tokens
| Token | Value | Use |
|---|---|---|
| `--wall-noon` | `#c8ba9e` | Wall: hero, Room I, page top |
| `--wall-dusk` | `#462616` | Wall at dusk (0.5): Room II centred |
| `--wall-night` | `#0f0a0e` | Wall: below Room III |
| `--marble` | `#e9dfc9` | Night-tone text |
| `--marble-dim` | `rgb(233 223 201 / .68)` | Night-tone secondary text |
| `--brass` | `#b69a64` | Night-tone accent; hotspot rings |
| `--ink-brass-day` | `#544020` | Day-tone accent |
| `--paper` | `#f0e9d9` | Reader, Bibliotheca, Fontes |
| `--ink` | `#25231e` | Day-tone text; text on paper |
| `--ink-brass` | `#7a6236` | Kickers and numerals on paper |
| `--moulding` | `8px` | Moulding width |

### 4.6 Typography
- **Display:** Cormorant Garamond (400, 500, italic 400).
- **Body:** EB Garamond (400, 500, italic 400).
- **Hosting:** self-hosted via `@fontsource/*` packages, which include Latin Extended so macrons render (ā ē ī ō ū). No other families.
- **Hierarchy:**
  - Hero title: inscriptional capitals at clamp(3.2rem, 11vw, 9rem), letter-spacing .34em.
  - Scene titles: Cormorant 400, clamp(2.4rem, 4.6vw, 4.2rem).
  - Taglines: Cormorant italic.
  - Body text: 1.125rem/1.55 on walls, 1.18rem/1.65 in the reader.

### 4.7 Composition
- **Page order:** Nav (fixed) → Hero → Scene I → Scene II → Scene III → Bibliotheca (paper, rises over the night) → Fontes → Colophon.
- **Scene layout:** a two-column stage, art and text. Scene II is flipped (text on the left).
- **Frame size:** each painting sits in a frame whose aspect ratio equals the image's. Frame width = `min(column width, maxHeight × aspect)`, where maxHeight is `74svh` for landscape and `86svh` for portrait.
- **Tombstone label** under each painting: artist (bold), *title*, date, collection, and a "Credit" link to *Fontes*.
- **Narrow layout:** below 760px the stage becomes one column (painting, then text), never flipped.

## 5. Scroll choreography: **continuous cinematic flow** (approved)
- **No pinning, no scroll hijacking, no snapping.** Normal document flow at every width. Scenes overlap: each scene after the first has `margin-top: -16svh` and a higher `z-index`, so the incoming room rises over the receding one.
- **Progress input:** `v` = the painting frame's journey through the viewport (Motion `useScroll({ target: frame, offset: ['start end', 'end start'] })`). 0 means its top edge is entering at the bottom of the viewport; 1 means its bottom edge is leaving at the top.
- **Scene frame function** (pure, unit-tested), with `ss` = smoothstep and `clamp` to [0, 1]:
  ```
  enter   = ss((v − 0.03) / 0.42)
  dim     = ss((v − 0.74) / 0.24)
  scale   = lerp(zoom, 1, enter)                 // detail → whole, origin = scene.origin
  light   = clamp(0.08 + 0.92·enter − 0.55·dim)  // shade opacity = 0.9·(1 − light); glow = 0.55·light
  textT   = ss((v − 0.10) / 0.32)                // drives staggered text reveal
  farVh   = (v − 0.5)·80   nearVh = −(v − 0.5)·20   driftVh = (v − 0.5)·10
  settled = enter > 0.97 && dim < 0.3
  ```
- **Staggered text:** each text child *i* gets `k = clamp(textT·2.6 − i·0.32)`, giving opacity `k` and `translateY((1 − k)·22px)`. This is done in CSS from a single `--t` variable.
- **Daylight:** on every scroll frame, one hook computes the day from the scroll position (§4.1). It writes the wall crossfade, the plate colour, the colonnade, cast-shadow, lamp and dial values as CSS custom properties on `<html>`, plus the nav backdrop and tone, through a Motion value event rather than React state. When the text tone or "plain" changes (§4.2), it sets `data-tone` and `data-plain` on each scene.
- **Hero:** `p = clamp(scrollY / innerHeight)`. Content lifts `−18vh·p` and fades with `opacity = clamp(1 − 1.3p)`. On load, a CSS entrance fades the hero up with a stagger.
- **Reduced motion** (`prefers-reduced-motion: reduce`): all scene values are held at rest (scale 1, light 1, textT 1, offsets 0, settled true), the colonnade stripes and cast shadows hold one fixed geometry, the hero is static, and the entrance animation and pulse are off. The light's colour and strength, the lamp, the nav tone, the dial and the hour still follow scroll: they are colour and state, not movement. Content and layout are identical.
- **Performance:** only `transform`, `opacity` and two background colours (the nav backdrop and the text plates) change per frame. The full-screen wall crossfades three fixed layers. No filter or gradient is repainted per frame: the stripes crossfade fixed layers, the cast shadow is a pre-blurred block that only moves, and the lamp's light and haze are fixed layers that only fade (each promoted to its own layer). No per-frame React renders. `settled` flips are the only state updates.

### 5.1 Scene data (provisional; mappings are final only when the essays exist)
| | Scene I | Scene II | Scene III |
|---|---|---|---|
| id | `ars-amatoria` | `apollo-daphne` | `pyramus-thisbe` |
| Title / tagline | Ars Amatoria / *Love as an art* | Apollo & Daphne / *Love as a force* | Pyramus & Thisbe / *Love as a tragedy* |
| Text label | Ars Amatoria | Metamorphoses I | Metamorphoses IV |
| Painting | Lawrence Alma-Tadema, *Pleading*, 1876, Guildhall Art Gallery, London | John William Waterhouse, *Apollo and Daphne*, 1908, private collection | John William Waterhouse, *Thisbe*, 1909, private collection |
| File / px | `public/art/pleading.jpg` 1000×618 | `public/art/apollo-daphne.jpg` 937×1219 | `public/art/thisbe.jpg` 1692×3000 |
| Alt text | A young woman in pale robes sits on a sunlit marble bench by the sea, chin in her hand and flowers in her lap; a man in a blue head-cloth reclines along the bench and reaches toward her. | Apollo, in a rose-coloured cloak and carrying a lyre, reaches for Daphne, who turns away among laurel branches in a wooded landscape. | Thisbe, in a red patterned robe, leans against a pale tiled wall and presses her ear to a thin crack in it; a loom and an open doorway are behind her. |
| Zoom / origin | 1.3 / (.27, .45), the faces | 1.35 / (.20, .12), Daphne's hand in the laurel | 2.0 / (.86, .14), **the crack in the wall** (signature) |
| Hotspot I | The pleading hand (.28, .64) → `dear-venus` | The laurel (.22, .10) → `art-critique` | The crack in the wall (.855, .20) → academic slot |
| Hotspot II | The fallen rose (.055, .665) → academic slot | The lyre (.76, .50) → academic slot | The ball of thread (.60, .765) → `babylonian-chronicle` |
| Layout | landscape, text right | portrait, **flipped**, text left | portrait, text right |

- **Zoom caps** are set by source resolution. Seek higher-resolution files for *Pleading* and *Apollo and Daphne*; if found, raise the caps to ~1.5.
- **Intro and epigraph:** each scene's intro text and Latin epigraph are student-supplied. Until then they are labelled placeholders, and the epigraph is hidden while it is `null`.

## 6. Hotspots, legend and reader
### 6.1 Hotspot contract
- **Element:** a `<button>` positioned at normalised `(x, y)` on the plane. The plane is the same box the image fills, so markers can never drift from the art. The hit area is 44×44px; the visible part is a 32px brass ring with a Roman numeral.
- **Accessible name:** `"<numeral>: <object>, <work title>"`.
- **States:**
  - Hidden and non-interactive until the scene is `settled`, or while focus is inside the scene (`:focus-within`).
  - On settling, they fade in (0.5s) with one pulse.
  - Hover or focus shows a label tag "object · work title" and fills the ring with brass.
- **Activation:** opens the reader. The legend (an ordered list under the text, always visible) holds the same buttons in normal flow and is the primary affordance on touch.
- **Image failure:** the plane shows a fallback panel with the painting title. The legend still works.

### 6.2 Codex reader
- **Element:** a native `<dialog>` opened with `showModal()`. Paper background.
  - Desktop: a 46rem-wide sheet that slides in from the right while the dimmed gallery stays visible.
  - Below 760px: full-screen.
  - Enter and exit use CSS `@starting-style` + `transition-behavior: allow-discrete`, disabled under reduced motion.
- **URL contract:** `?work=<id>` plus an optional `&part=<partId>`.
  - **Open:** `pushState({ ovidWork: id })`.
  - **Close** (✕, Esc or backdrop click): if the current history entry was pushed by the site, call `history.back()`; otherwise `replaceState` to strip the params.
  - **Back:** while open, Back closes the reader (popstate syncs it).
  - **Deep link / refresh:** opens the reader over the gallery.
  - **Unknown id:** the params are silently stripped.
  - **`part`:** scrolls the reader to the element `#part-<partId>`.
- **Focus:** on close, focus returns to the triggering element. On a direct load, it goes to that work's legend button if there is one, otherwise the `#top` landmark. Audio pauses on close.
- **Header:** sticky, with the kicker (scene numeral · text, or "Creative addition"), a "Copy link" button and "Close ✕".
- **Article:** `h1` title (the dialog's label), a meta line (kind · text), then the blocks in order. Placeholder works show a dashed "Placeholder" notice.
- **Block types:**
  - `markdown`: rendered with `react-markdown`, raw HTML not rendered. Optional `verse` mode keeps line breaks (`white-space: pre-line`) for the translation.
  - `figure`: image, alt text, caption with credit.
  - `audio`: native `<audio controls preload="none">`, never autoplay, plus a download link.
  - `download`: a plain link.

### 6.3 Content model
| Work id | Category | Title | Kind label | Blocks |
|---|---|---|---|---|
| `context-essay` | academic | Context Essay | Context essay | markdown (placeholder) |
| `literary-translation` | academic | Literary Translation | Literary translation | markdown, verse (placeholder) |
| `rhetorical-analysis` | academic | Rhetorical Analysis Essay | Rhetorical analysis | markdown (placeholder) |
| `dear-venus` | previous | Dear Venus | Advice column · *The Roman Daily* | markdown (verbatim from the submission) |
| `art-critique` | previous | Art Critique & Audio Guide | Art critique article and audio guide | figure (full pavement) · figure (figured-panel detail) · markdown article `#part-article` · audio `#part-audio` · markdown transcript (the student's script) |
| `babylonian-chronicle` | previous | The Babylonian Chronicle | Investigative article and investigation board | markdown article `#part-article` · figure board `#part-board` · markdown board text (text alternative) · download (PDF) |
| `obituary` | creative | Obituary | Creative addition · obituary | markdown (placeholder) |
| `advertisement` | creative | Advertisement | Creative addition · advertisement | markdown (placeholder) |

- **Allocation (configurable):** `academicAllocation: Record<SceneId, AcademicKind>`, default `{ ars-amatoria: context-essay, apollo-daphne: literary-translation, pyramus-thisbe: rhetorical-analysis }`. Each academic work's text label and its hotspot come from this map. Swapping two values reallocates the works with no other change.
- **Bodies:** `src/content/works/<name>.md`, loaded with Vite `import.meta.glob(..., { query: '?raw', eager: true })`. Placeholders contain the token `[PLACEHOLDER]`.
- **Sources:** `{ id, group: texts | artworks | research | media, mla, url?, status: verified | needs-verification | needs-info }`. *Fontes* shows `needs-*` entries with a visible flag. Known `needs-info` items:
  - the Latin text edition used in class;
  - the two images embedded in the investigation board (the veil engraving and the animal-tracks photo).
- **Original files** stay in `src/content/assets/**` and are never imported. Served copies live in `public/art` and `public/media`.
- **Asset paths:** content data refers to served files with **relative** paths (`art/thisbe.jpg`, not `/art/thisbe.jpg`), so the site works at a host's root or under a subpath. All page state lives in the query string, so relative paths always resolve against the site root.

## 7. Bibliotheca, Fontes, Colophon, Nav
- **Bibliotheca:** a paper panel with a dark shadow rising over the night (`margin-top: 6svh`, top shadow). Three groups (New academic work · Previous projects · Creative additions, with `id="creative"`). Each row is a button that opens the work, showing a numeral (scene numeral; ✦ for creative), the title, the text and the kind. Works with parts get sub-buttons ("Article", "Audio guide", "Investigation board") that open with `part`.
- **Fontes:** sources grouped (Primary texts · Artworks & images · Research · Media). MLA text marks titles with `*asterisks*`, rendered as italics by a tiny formatter; nothing else is parsed, so underscores in URLs stay intact. URLs stay plain text, as in MLA.
- **Colophon:** "Advanced Latin Literature · December 2026", font credits, image credit lines, and a back-to-top link. No student name or other personal details until the owner approves them.
- **Nav:** fixed, with a gradient from its backdrop colour (§4.2).
  - **Day dial** next to OVIDIUS: a small half-circle (about 40×22px). A dot travels from the top (noon) to the horizon (night), and the travelled arc is drawn in the accent colour, so the dial doubles as a progress bar. The dot is a sun that turns into a crescent moon at night.
  - **Hour** beside the dial: the Roman hour (§4.1). On desktop an English gloss follows it ("HORA SEXTA · noon"); the gloss hides below 760px and the hour hides below 360px. It crossfades when it changes.
  - The dial and the hour are decorative (`aria-hidden`), take no focus, and are never announced.
  - Links: OVIDIUS (→ `#top`) · I Ars · II Daphne · III Thisbe · Bibliotheca · Creative · Fontes.
  - Below 760px: OVIDIUS plus a "Menu" button that opens a native `popover` with the same links.
  - Each scene anchor sits 10svh inside its section, so anchor jumps land with the painting framed.
  - Smooth anchor scrolling, except under reduced motion.

## 8. Architecture
**Stack:** existing Vite 8 / React 19.3 / TypeScript 7 / oxlint scaffold.
- **Runtime dependencies added:** `motion` (14.x; scroll-linked values) · `react-markdown` (10.x) · `@fontsource/eb-garamond` · `@fontsource/cormorant-garamond` (font files only).
- **Dev dependencies added:** `@playwright/test` · `@axe-core/playwright`.
- **Unit tests:** Node's built-in runner (`node --test`, native TypeScript stripping). No Vitest.
- **Not used:** router · Base UI · icons · CSS framework · global state.

| Unit | Responsibility | Depends on |
|---|---|---|
| `src/lib/motion-math.ts` | `clamp`, `smoothstep`, `lerp`, `sceneFrame(v, zoom)`, `heroFrame(p)`, `REST_FRAME` (pure) | n/a |
| `src/lib/colour.ts` | `hexToRgb`, `mixRgb`, `rgbChannels`, `relativeLuminance`, `contrastRatio`, `alphaOver` (pure) | motion-math |
| `src/lib/daylight.ts` | Palette and tones, `wallColor`, `wallBand`, `dayAt`, `wallAt`, `hourAt`, `navTone`, `daylightVars` (pure) | colour, motion-math |
| `src/lib/work-url.ts` | `readWorkLocation`, `hrefWithWork`, `hrefWithoutWork` (pure) | n/a |
| `src/content/types.ts`, `sources.ts`, `allocation.ts`, `works.ts`, `scenes.ts` | Typed registry (pure data and lookups) | lib types |
| `src/content/bodies.ts` | Vite glob of Markdown bodies | Vite |
| `src/gallery/*` | `Scene`, `ArtPlane` (with moulding, cast shadow, lamp and its light), `Legend`, `Colonnade`, `DaylightWall` (the fixed wall and colonnade), `useSceneMotion`, `useDaylight` | motion, content, daylight |
| `src/reader/*` | `ReaderDialog`, `WorkBody`, `useWorkParam` | react-markdown, content, work-url |
| `src/sections/*` | `Nav`, `DayDial`, `Hero`, `Bibliotheca`, `Fontes`, `Colophon` | content |
| `src/App.tsx` | Composes the page, owns the reader state and the focus-return trigger | everything above |
| `scripts/check-release.ts` | Fails while any work is a placeholder, any body contains `[PLACEHOLDER]`, or any source is `needs-*` | content |

**Error handling:**
- An unknown `?work` is stripped.
- A missing body or asset fails the integrity unit test, not the runtime.
- An image `onError` shows the fallback panel.
- An audio failure leaves the download link visible.
- A JS failure in motion code must never hide content: rest values are the CSS defaults.

## 9. Testing
- **Unit** (`npm run test:unit`, `node --test`):
  - motion-math, colour, daylight and work-url functions.
  - **Contrast:** every text role meets AA at every point of the day outside the dip (0.2–0.29) and at least 3:1 inside it, the nav meets AA at every point of the day, and the CSS tokens match the daylight constants.
  - **Content integrity:**
    - all 8 work ids are present;
    - every hotspot references an existing work, and coordinates are in [0, 1];
    - the allocation is one-to-one;
    - every markdown body file and every public asset exists;
    - every `sourceId` resolves;
    - each part id matches a block id.
- **E2E** (`npm run test:e2e`, Playwright against `vite preview`; Chromium desktop, WebKit desktop, WebKit iPhone):
  - Deep link opens the reader; Esc closes it and strips the URL; Back closes it; an unknown id is ignored; `part` scrolls to the block.
  - Each hotspot (once settled) and each legend button opens the right work; focus returns after close.
  - Bibliotheca lists all 8 works plus the "Audio guide" and "Investigation board" rows; the audio has controls and is paused.
  - Reduced motion: all hotspots are visible and usable without scroll animation, and the stripes hold still while their colour changes.
  - Daylight:
    - one fixed wall and one colonnade cover the screen, the rooms are transparent, and every text block has a plate;
    - the day reads 0 over the cover, moves on every scroll step after it, reads about 0.5 in Room II, and reaches 1 at the end of Room III;
    - the text tone flips once, and text never drops below 3:1 while it does;
    - the nav tone flips;
    - each painting sits in an 8px moulding; by day nothing tints a canvas, and at night the lamp brightens the canvas's top and darkens its foot;
    - the lamp is off by day and on at night;
    - the hour reads HORA SEXTA → VESPER → PRIMA VIGILIA;
    - axe finds no contrast violations with each room centred.
  - axe finds no serious or critical violations on the page or in the open reader.
- **Release gate** (`npm run check:release`): expected to fail until all student content and source details are supplied.
- **Manual checklist:** a real phone, 320px width, 200% zoom, a keyboard-only pass, hotspot alignment on resize, and a renamed image to check the fallback.

## 10. Out of scope for this spec
- **Deployment:** the host is not chosen yet; this needs a short follow-up plan.
- **Content not built here:**
  - writing the academic or creative works;
  - finding higher-resolution painting sources (an owner and research task);
  - a print stylesheet.
- **Effects not built here:**
  - parallel Latin/English;
  - decorative SVG object outlines;
  - an active-scene underline in the nav.

## 11. Open inputs (owner)
1. The three academic works, their exact passages, and any allocation change.
2. The obituary and advertisement content (the student's own work), including the subject of the obituary.
3. Scene intros and Latin epigraphs.
4. MLA details:
   - the Latin edition used;
   - the two images on the investigation board;
   - a check of the drafted painting citations.
5. Higher-resolution sources for *Pleading* and *Apollo and Daphne*, if available.
6. Approved public personal details (name, class) for the colophon.
7. Hosting choice.
