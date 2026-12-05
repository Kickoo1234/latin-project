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
- **The day is continuous (revised 2026-12-04):** while the cover (hero) is on screen it is noon. From the moment the viewport's top edge reaches Room I's top edge, the day advances **linearly with scroll, with no resting places**, until Room III's bottom edge reaches the viewport's bottom edge: full night (1). It moves at two steady rates that meet at dusk (0.5) when Room II is centred on screen: one rate from noon to that point, another from there to night. Bibliotheca, Fontes and the colophon sit in the night. With each room centred on screen, the day is close to its room's hour (Room I early afternoon, Room II exactly 0.5, Room III near 0.9 or later). The day drives the wall, the text tone, the placards, the light, the lamp, the shadows, the nav, the guide's sun and moon, and the hour.
- **Hours** (shown beside the scroll guide's marker, §7; matched to the scene kickers):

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
  - **Plain** while the day is below 0.44 (revised 2026-12-04, Part 4; it was 0.08 to 0.44): in the rooms and the scroll guide, dim text and accents take the full text colour. Sunlit bronze is too dark for dim ink or the day-tone brass to pass AA, so placard text is one plain ink by day (as in the approved mockup), and nothing is fainter than the main text while the light passes through the middle browns. The hero keeps its brass.
  - Components colour text through the tone roles (`--fg`, `--fg-dim`, `--accent`).
- **Nav:** its backdrop is the current wall, darkened toward night only as far as its links need for AA. Its text flips between the day and night tones. It is a solid bar that ends in a straight edge with a brass hairline (§7).

### 4.3 Light
- **Colonnade:** soft stripes of sunlight and column shadow from a Roman portico (*Ars* 1.67, Pompey's portico), on the wall: one fixed layer over the whole screen (revised 2026-12-04; it was one per room).
  - **The stripes cover the whole wall at every hour (revised 2026-12-04, Part 4).** The noon roof shade over the upper wall is gone, so nothing fades in under the cover: the cover's bottom edge is the only line between the cover and Room I.
  - **Noon:** near-upright white stripes.
  - **Dusk:** the stripes lean steeply, widen and turn gold.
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
- **Bronze placards (revised 2026-12-04, Part 4; they replace the soft text plates).** Every text block in a room (the scene text and the tombstone credit line) sits on a bronze placard: a real object fixed to the wall.
  - **Edges:** straight, never faded. A lit bevel on the top and left edges (the light comes from the upper left), a dark bevel on the bottom and right, a few pixels of visible thickness, and an engraved double line inside the edge.
  - **Face:** one flat colour, `--placard`, so the text's contrast depends on that colour alone. Sunlit bronze `#b49868` by day. Between day 0.2 and 0.32 the light leaves it and it darkens (smoothstep) to dusk bronze `#422614`, then to night bronze `#2a170c` with the wall's own night curve. Text on it is plain ink by day and marble from the night tone on.
  - **Shadow:** each placard throws a soft shadow on the wall that moves with the day, like the painting's, but shorter (it stands closer to the wall).
  - The credit placard sits above the painting's cast shadow. A placard's sides stay within half the column gap, so it never reaches a painting. Stacked (below 760px), the text placard starts below the credit line.
- **Contrast (revised 2026-12-04, Part 4):** with any room's text centred on screen, all text meets WCAG AA against its actual background. While the placard darkens (day 0.23 to 0.26), its text briefly drops below AA, to no less than 3.29:1 (above the 3:1 large-text minimum). The owner accepted a dip like this on 2026-12-04, and chose sunlit placards on 2026-12-04 knowing they keep it. The scroll guide's labels sit on the bare wall and keep the earlier dip (0.2 to 0.29, no less than 3.36:1). Unit tests check every text role at every point of the day, on the placard and on the wall: AA outside the dips, at least 3:1 everywhere. Focus rings stay at 3:1 or more on both. The nav meets AA at every point of the day. The palette constants and the CSS tokens are checked to match.

### 4.5 Tokens
| Token | Value | Use |
|---|---|---|
| `--wall-noon` | `#c8ba9e` | Wall: hero, Room I, page top |
| `--wall-dusk` | `#462616` | Wall at dusk (0.5): Room II centred |
| `--wall-night` | `#0f0a0e` | Wall: below Room III |
| `--bronze-noon` | `#b49868` | Placard face by day |
| `--bronze-dusk` | `#422614` | Placard face from day 0.32 to dusk |
| `--bronze-night` | `#2a170c` | Placard face at night |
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
- **No pinning, no scroll hijacking, no snapping.** Normal document flow at every width. **Rooms are apart (owner, 2026-12-04; was a 16svh overlap):** they no longer overlap. About half a screen of bare wall separates one room's last placard from the next room's lamp (`.scene + .scene { margin-top: 24svh }`, plus each room's 14svh padding on either side; 24svh, not 22, because on a 390×664 phone 22svh left only 0.436 of the screen).
- **The wall holds still (owner, 2026-12-04):** everything hung on the wall (paintings, frames, lamps, placards and the credit line) scrolls with the page at the page's speed, like objects on a real wall. Only the huge faint background word (`farVh`) keeps its slow parallax drift. The painting's detail-to-whole zoom stays, since it happens inside a frame that does not move.
- **Progress input:** `v` = the painting frame's journey through the viewport (Motion `useScroll({ target: frame, offset: ['start end', 'end start'] })`). 0 means its top edge is entering at the bottom of the viewport; 1 means its bottom edge is leaving at the top.
- **Scene frame function** (pure, unit-tested), with `ss` = smoothstep and `clamp` to [0, 1]:
  ```
  enter   = ss((v − 0.03) / 0.42)
  dim     = ss((v − 0.74) / 0.24)
  scale   = lerp(zoom, 1, enter)                 // detail → whole, origin = scene.origin
  light   = clamp(0.08 + 0.92·enter − 0.55·dim)  // shade opacity = 0.9·(1 − light); glow = 0.55·light
  textT   = ss((v − 0.10) / 0.32)                // drives staggered text reveal
  farVh   = (v − 0.5)·80                         // the background word only; nearVh and driftVh are removed (Part 4)
  settled = enter > 0.97 && dim < 0.3
  ```
- **Staggered text:** each text child *i* gets `k = clamp(textT·2.6 − i·0.32)`, giving opacity `k`; the lines fade in on the placard without sliding (the 22px rise is removed, Part 4). This is done in CSS from a single `--t` variable.
- **Daylight:** on every scroll frame, one hook computes the day from the scroll position (§4.1). It writes the wall crossfade, the placard colour, the colonnade, cast-shadow, lamp, sun and moon values as CSS custom properties on `<html>`, plus the nav backdrop and tone, through a Motion value event rather than React state. When the text tone or "plain" changes (§4.2), it sets `data-tone` and `data-plain` on each scene and on the scroll guide.
- **Scroll guide (Part 4):** a second hook writes the guide's progress (`--guide-p`, scroll position ÷ maximum scroll) on the guide element on every scroll frame, so its marker moves at one steady speed from the cover to the colophon (§7).
- **Hero (revised 2026-12-04, Part 4):** static while scrolling. It neither lifts nor fades; it scrolls away as one solid page. On load, a CSS entrance still fades the hero up with a stagger.
- **Reduced motion** (`prefers-reduced-motion: reduce`): all scene values are held at rest (scale 1, light 1, textT 1, far offset 0, settled true), the colonnade stripes and cast shadows hold one fixed geometry, the hero is static, and the entrance animation and pulse are off. The light's colour and strength, the lamp, the nav tone, the placards, the guide's marker and the hour still follow scroll: they are colour, state and position, not decorative movement. Content and layout are identical.
- **Performance:** only `transform`, `opacity` and two background colours (the nav backdrop and the placard faces) change per frame. The full-screen wall crossfades three fixed layers. No filter or gradient is repainted per frame: the stripes crossfade fixed layers, the cast shadow is a pre-blurred block that only moves, and the lamp's light and haze are fixed layers that only fade (each promoted to its own layer). No per-frame React renders. `settled` flips are the only state updates.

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
- **Nav (revised 2026-12-04, Part 4):** fixed. Its backdrop (§4.2) is solid through the whole bar and ends in a straight bottom edge with a 1px brass hairline: no gradient, no smudge over the paper sections.
  - Links: OVIDIUS (→ `#top`) · I Ars · II Daphne · III Thisbe · Bibliotheca · Creative · Fontes.
  - At 1000px and below: OVIDIUS plus a "Menu" button that opens a native `popover` with the same links.
  - Each scene anchor sits 10svh inside its section, with a scroll margin of the nav's height plus 0.25rem, so anchor jumps land with the painting and its lamp framed below the nav.
- **Scroll guide (revised 2026-12-04, Part 4; it replaces the day dial in the nav):** a fixed line down the right edge of the screen, from just below the nav to just above the bottom.
  - **Marker:** a sun (a crescent moon at night, from the day) that moves down the line at one steady speed with the scroll, from the top of the page to the bottom. The part of the line already travelled is drawn in the accent colour.
  - **Stops:** a tick and a label for each place: I, II, III, Bibliotheca, Fontes. Each stop sits where the marker will be when that place's anchor lands under the nav. Clicking a label jumps there. A label hides while the marker passes it.
  - **Hour:** beside the marker, the Roman hour, with the English gloss on a second line in italics ("VESPER / evening"). It crossfades when it changes.
  - **Tone:** the rooms' tone (day or night, plain below 0.44). Over the paper each element decides for itself (revised 2026-12-04): every label, the hour and the line take ink on paper once their own centre is below the Bibliotheca's top edge, and keep the wall tone above it.
  - **Decorative:** the guide is `aria-hidden` and its links take no tab stop (`tabindex="-1"`). The nav carries the same links for keyboard and screen-reader users.
  - **Room for it:** above 1000px the page keeps a right lane (`--guide-lane`, 12rem) clear for the labels and the hour. The scene stages and the paper sections pad their right side to at least that, counting the margin a wide screen already leaves beside the 1440px stage. The hero stays centred, with its padding unchanged: centring alone keeps its title clear of the lane above 1000px.
  - **Colour:** all of the guide's text is in the full text colour, with no dim role.
  - **Soft glow (owner, 2026-12-04):** at dusk the stripes under the right edge are bright enough that no single text colour keeps AA over both stripe and wall (marble over the bright stripe measured 3.85). Each label and the hour therefore sit on a wide, very soft glow in the current wall colour (in the paper colour over the paper): a faint shadow behind the word, with no visible edge or corner, never a box. The glow is an ellipse whose near-solid core covers the text, so the text keeps AA (4.5) everywhere outside the accepted dip, day [0.2, 0.29), where it stays above 3.36 (§4.4). It follows the wall by crossfading fixed-colour layers (noon, dusk, night, paper) with the wall's own opacities, softened by masks, so no filter or blur is repainted per frame. Where the paper edge crosses a label, the wall glow is clipped above the edge and the paper glow below it, and the text splits there too (marble above, ink below).
  - **Phones:** the line and marker sit in the gutter, right of every placard's face; they never cross a placard.
  - **At 1000px and below:** only the line and the marker show, with no labels, hour or clicks.
  - Under reduced motion the marker still follows the scroll, like a scrollbar.
  - Smooth anchor scrolling, except under reduced motion.

## 8. Architecture
**Stack:** existing Vite 8 / React 19.3 / TypeScript 7 / oxlint scaffold.
- **Runtime dependencies added:** `motion` (14.x; scroll-linked values) · `react-markdown` (10.x) · `@fontsource/eb-garamond` · `@fontsource/cormorant-garamond` (font files only).
- **Dev dependencies added:** `@playwright/test` · `@axe-core/playwright`.
- **Unit tests:** Node's built-in runner (`node --test`, native TypeScript stripping). No Vitest.
- **Not used:** router · Base UI · icons · CSS framework · global state.

| Unit | Responsibility | Depends on |
|---|---|---|
| `src/lib/motion-math.ts` | `clamp`, `smoothstep`, `lerp`, `sceneFrame(v, zoom)`, `REST_FRAME` (pure) | n/a |
| `src/lib/colour.ts` | `hexToRgb`, `mixRgb`, `rgbChannels`, `relativeLuminance`, `contrastRatio`, `alphaOver` (pure) | motion-math |
| `src/lib/daylight.ts` | Palette and tones, `wallColor`, `placardColor`, `dayFromScroll`, `plainFor`, `hourAt`, `navTone`, `daylightVars` (pure) | colour, motion-math |
| `src/lib/guide.ts` | `scrollProgress`, `stopFraction`, `nearStop` for the scroll guide (pure) | motion-math |
| `src/lib/work-url.ts` | `readWorkLocation`, `hrefWithWork`, `hrefWithoutWork` (pure) | n/a |
| `src/content/types.ts`, `sources.ts`, `allocation.ts`, `works.ts`, `scenes.ts` | Typed registry (pure data and lookups) | lib types |
| `src/content/bodies.ts` | Vite glob of Markdown bodies | Vite |
| `src/gallery/*` | `Scene`, `ArtPlane` (with moulding, cast shadow, lamp and its light), `Legend`, `Colonnade`, `DaylightWall` (the fixed wall and colonnade), `useSceneMotion`, `useDaylight` | motion, content, daylight |
| `src/reader/*` | `ReaderDialog`, `WorkBody`, `useWorkParam` | react-markdown, content, work-url |
| `src/sections/*` | `Nav`, `ScrollGuide` + `useScrollGuide`, `Hero`, `Bibliotheca`, `Fontes`, `Colophon` | content, guide |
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
    - one fixed wall and one colonnade cover the screen, the rooms are transparent, and every text block sits on a bronze placard with straight edges;
    - just under the cover's bottom edge the stripes already show (no fade-in), and the hero neither lifts nor fades with scroll;
    - the nav ends in a straight edge: right under it, over the archive, the paper is untouched;
    - the day reads 0 over the cover, moves on every scroll step after it, reads about 0.5 in Room II, and reaches 1 at the end of Room III;
    - the text tone flips once, and text never drops below 3:1 while it does;
    - the nav tone flips;
    - each painting sits in an 8px moulding; by day nothing tints a canvas, and at night the lamp brightens the canvas's top and darkens its foot;
    - the lamp is off by day and on at night;
    - the hour reads HORA SEXTA → VESPER → PRIMA VIGILIA;
    - the scroll guide's marker moves at one steady speed with the scroll, its stops land on their places, its labels stay clear of the content above 1000px, and it is decorative;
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
