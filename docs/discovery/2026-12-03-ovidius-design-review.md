# OVIDIVS: Discovery review and design proposal

**Status:** Brainstorming output for student review. Not an approved spec. No code written.
**Inputs read:** `docs/ovidius-agent-kit/*` (README, AGENT-BRIEF, 01–05) and the original assignment (`00-ASSIGNMENT.txt` / `.docx`).
**Existing repo state:** Vite 8 + React 19.3 + TypeScript 7 + oxlint template, already scaffolded and not yet modified.

---

## 1. Critique of the current proposal

### Strengths to keep

- **The concept is good.** "An exhibition that happens to contain a school project" is the right frame. The three scenes map to a real thematic arc: love as _art_, as _force_, as _tragedy_.
- **The art is coherent.** Alma-Tadema plus two Waterhouses gives one period (Victorian classicism / late Pre-Raphaelite). That kind of stylistic unity is uncommon in student sites.
- **Accessibility is designed in from the start.** The kit specifies a visible legend, no hover dependency, reduced motion, and a direct archive. A grader never has to "play" the site.
- **There is one source of truth.** The kit plans a single content registry and one shared renderer, which is correct.
- **Scope discipline is correct.** The kit recognises that design is worth 5/50 points.

### Inconsistencies and errors

| #   | Issue                                                                                                                                                                                         | Why it matters                                                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **The assignment says "Google Sites or another free online app for website building."** A hand-coded React site on a free host is a _reasonable_ reading, but it is not the literal one.      | This is the only risk that could cost **all 5 design points**, or force a rebuild. Ask Mrs. Jennings this week, before any engineering. |
| C2  | Option A is "independent sticky stages **with crossfades**", but independent sticky sections cannot crossfade into each other. Each section un-pins and slides away before the next one pins. | The transition design has to be either _fade-through-the-wall_ (works with A) or a shared stage (B). This is decided in §3 below.       |
| C3  | Hotspot→work mapping is decided before the essays exist. Example: "architectural element → context essay" for _Pleading_ is arbitrary.                                                        | A hotspot only _means_ something if the object relates to the work's content. Map hotspots **after** the passages and thesis are known. |
| C4  | Creative additions are worth **10 pts**, twice the previous projects (5), yet they are put on a "creative shelf" while previous projects get the painting hotspots.                           | The presentation underweights the more valuable items. §5 proposes first-class "interstitial exhibits".                                 |
| C5  | The kit's bootstrap runs `npm create vite` and assumes ESLint. The repo is already scaffolded and uses **oxlint**.                                                                            | Minor. Keep the existing scaffold and oxlint.                                                                                           |
| C6  | _Pleading_ (Alma-Tadema) does not illustrate Ovid, while the other two paintings do.                                                                                                          | This is acceptable as a _thematic_ pairing for a didactic poem, but the caption must say so honestly ("evokes", not "depicts").         |
| C7  | The Daphne & Apollo **Art Critique** was a critique _of a specific artwork_. The kit ignores this.                                                                                            | If the critique was about painting X, the Daphne scene should probably _use painting X_. That makes the hotspot feel inevitable.        |

### Overengineering

- **Route-aware modal plus canonical pages plus React Router plus Base UI** amounts to four mechanisms for showing 8 documents. Modal history is the most fragile part of the whole plan, as the kit's own fallback admits.
- **The test stack** (Playwright + axe + Vitest + a content-validation script) is too much for a two-week, one-person project. Keep one Playwright smoke file and use TypeScript types for content validation.
- **Separate routes** (`/archive`, `/sources`, `/works/:slug`) require SPA rewrite rules on the host. This creates hosting risk (FR-10) that the gallery does not need.
- `lucide-react`, `remark-gfm`, Panda CSS: no current requirement needs them.

### Unknowns that block final design (student inputs)

Exact passages and line ranges · which artwork the art critique analysed · the format of the previous-project files (Docs? PDF? audio type?) · choice of the two creative additions · teacher approval of hosting · title wording.

### Top five decisions, in priority order

1. **Teacher approval of a self-coded site** (C1). This blocks everything else; the fallback is to build in Google Sites.
2. **Artwork selection**, especially the Daphne painting (C7). It drives the palette, hotspot geometry and cohesion.
3. **Visual direction** (§2).
4. **Reader and URL architecture** (§3): one page with a dialog, or a multi-route site.
5. **Creative-addition formats and placement** (C4, §5).

---

## 2. Three visual directions

All three keep the three-painting scroll sequence.

### Direction A: _Ab Meridie ad Noctem_ ("From Noon to Night"). The nocturnal gallery

- **Core idea:** the scroll is **one day**. Ars Amatoria is set in warm afternoon light (Roman leisure, colonnades). Apollo and Daphne falls at dusk among the laurels. Pyramus and Thisbe takes place at night: the story's meeting is nocturnal, by moonlight, and its metamorphosis is the mulberry darkening. The wall colour drifts continuously with the scroll. The narrative arc of the three tales (art → force → tragedy) becomes a light arc, so the site needs no extra decoration to feel cohesive.
- **Title treatment:** `OVIDIVS` in letterspaced inscriptional capitals, set like a carved museum wall inscription, with a small brass rule beneath. _Amor et Metamorphosis_ is set in italic serif below.
- **Palette:**

  | Token                              | Value                      |
  | ---------------------------------- | -------------------------- |
  | Noon wall                          | `#2a241b` (warm umber)     |
  | Dusk wall                          | `#17211b` (laurel-black)   |
  | Night wall                         | `#160f13` (mulberry-black) |
  | Marble / label text                | `#e9dfc9`                  |
  | Brass, for rules and numerals only | `#b69a64`                  |
  | Reading paper                      | `#f0e9d9`                  |
  | Ink                                | `#25231e`                  |

  All contrast must be verified.

- **Typography:** Cormorant Garamond for display, with italic scene titles. EB Garamond or Source Serif 4 for body, with small caps for labels. No sans-serif. Check macron coverage (ā ē ī ō ū) before committing.
- **Composition:** each painting is the single lit object on a dark wall, slightly off-centre. A museum "tombstone" label sits beside it (artist, title, date, collection, credit). Roman-numeral hotspot markers sit on the canvas, and a legend sits under the label. Negative space is generous.
- **Mood and references:** a darkened Old Masters room with picture lights; museum wall labels; the title cards of a slow art-house film.
- **Motion philosophy: "light, not movement."** Paintings emerge from darkness the way gallery lights come up. Each scene **opens on a meaningful detail and pulls back to the whole painting**, the way a guide says "look closer". The wall colour shifts with the time of day. Nothing bounces, and every movement settles into a stable state.

### Direction B: _Codex_. The illustrated edition

- **Core idea:** the site is a finely printed critical edition, like a Loeb or a museum catalogue. The paintings are tipped-in **plates**. The hotspots are **footnotes**: superscript markers on the plate, with notes beneath it.
- **Title:** a centred title page, _OVIDIVS_ with a rubricated (red) initial, the imprint line _Amor et Metamorphosis · MMXXVI_, and folio numbers.
- **Palette:**

  | Token                             | Value             |
  | --------------------------------- | ----------------- |
  | Paper                             | `#f3ecdc`         |
  | Ink                               | `#1f1c17`         |
  | Rubric vermilion, the only accent | `#a3341f`         |
  | Plate keyline                     | `#cbbf a6` (thin) |

- **Typography:** one rich family, EB Garamond, with italic, small caps and oldstyle figures. Line numbers run in the margin for the translation.
- **Composition:** book spreads. On wide screens the text page sits on the left and the plate on the right ("Plate I"). The translation is laid out with marginal line numbers and an optional facing Latin page.
- **Mood and references:** Loeb facing-page editions, private-press books, Tufte-style sidenotes, an exhibition catalogue.
- **Motion philosophy: "the page."** Plates slide into place, footnote markers "ink in", and running heads change at section boundaries. Motion is minimal and typographic.
- **Tradeoff:** this is the best reading experience and the most distinctive against dark-mode trends, but it is the _least immersive_. The paintings feel like illustrations rather than worlds.

### Direction C: _Mutatio_. The living metamorphosis

- **Core idea:** nothing keeps its shape. Paintings dissolve into each other, and giant Latin keywords (e.g. AMOR · FVGA · RIMA) sit layered behind and across the art. The opening line of the _Metamorphoses_ (verify against the course edition) becomes the hero.
- **Palette:** near-black and bone, with one saturated accent per scene (Venus rose, laurel chartreuse, mulberry crimson).
- **Typography:** an expressive high-contrast display serif at a huge optical size, cropped by the viewport, paired with a small mono or grotesk for labels.
- **Composition:** full-bleed, aggressively cropped paintings, asymmetric, with text overlapping the image.
- **Motion philosophy: "transformation."** SVG displacement dissolves between paintings, text that morphs Latin↔English, and laurel growing over Daphne.
- **Tradeoff:** this is the most technically exciting, but it **needs the shared sticky stage**. SVG filters run poorly on iOS Safari. Full-bleed cropping complicates hotspot geometry, text over art fights both legibility and the "let the artwork dominate" principle, and it carries the highest risk of looking like a portfolio template.

### Recommended default: **A, borrowing B's reader and one idea from C**

- **Why A:** dark walls flatter 19th-century oils, which is why museums hang them that way. The day→night arc delivers cohesion and story at almost no cost: one colour variable, plus one transform per scene for the detail-to-whole reveal. It also keeps hotspots stable.
- **From B:** when a work opens, the experience switches to **paper and ink**. The reader is the codex: a footnote-style legend, a line-numbered translation and running heads. This gives a deliberate contrast. You _look_ in the dark gallery and _read_ in the lit library, which is where the archive is named _Bibliotheca_.
- **From C:** one restrained signature. The Thisbe scene **opens framed on the crack in the wall and pulls back** ("through the chink"). The Daphne scene opens on the laurel at her hands, if the chosen painting shows it. There is no displacement shader.
- **Risk of A:** dark sites can look like generic "luxury". The period typography, the museum label system and the light arc are what prevent that. If they are dropped, A becomes generic.

---

## 3. Interaction design

### Scroll model comparison

|                              | A. Independent sticky sections                                    | B. One shared sticky stage                          | C. Plain sections + reveals      |
| ---------------------------- | ----------------------------------------------------------------- | --------------------------------------------------- | -------------------------------- |
| Transition between paintings | Fade _through the wall_ (dip to background), not a true crossfade | True crossfades and morphs possible                 | Simple fade-in on enter          |
| Anchors (`#apollo-daphne`)   | Native; place each anchor at the scene's "settled" point          | Must compute scroll offsets manually                | Native                           |
| Screen-reader / DOM order    | Natural                                                           | Stacked layers; hidden scenes must be `inert`       | Natural                          |
| Mobile robustness            | Good with `svh` units                                             | Fragile (address bar resizing, one ~500svh section) | Best                             |
| Build cost                   | Low–medium                                                        | High                                                | Low                              |
| **Verdict**                  | **Recommended for desktop**                                       | Only for Direction C; rejected here                 | **Mobile + reduced-motion mode** |

Direction A does not need true crossfades. "Lights down on one wall, wall changes colour, lights up on the next" _is_ the effect, and model A delivers it natively.

**Desktop scene timeline** (each scene ≈150–180svh, sticky stage = 100svh, values tunable):

- `0.00–0.25` **Enter.** The wall colour arrives, the painting rises out of darkness, and the art plane scales from detail (≈1.6×, origin = a meaningful object) to 1.0×.
- `0.25–0.80` **Settled.** Scale is 1, markers are visible and active, and the label and legend are fully lit. This is the only zone where anything is "staged".
- `0.80–1.00` **Exit.** The painting dims toward the wall colour. The next scene's colour begins.

Supporting rules:

- **Anchor rule:** each scene's anchor target is an invisible element at the 0.25 point, so nav links land on the settled painting rather than a dark wall.
- **Focus rule:** `:focus-within` on a scene forces its settled state. A keyboard user who tabs into a dim scene therefore never focuses an invisible control.
- **Never:** wheel or touch hijacking, scroll snapping, or animating a long document with scroll.

**Mobile (≤ ~760px):**

- No sticky stages. Each scene stacks in normal flow: number + title → painting (full width, with markers) → legend → label.
- Entering a scene plays the detail-to-whole reveal once (time-based, on enter), then stops.
- The wall colour changes per section rather than continuously.

**Reduced motion:** the mobile layout logic applies at all widths, with no scale or reveal. The wall colour still changes per section, because colour is information, not motion.

### Reader: route-aware overlay vs ordinary pages vs **a third option**

|                      | Route-aware overlay + canonical pages (kit)         | Ordinary pages              | **Single page + `<dialog>` + `?work=` param (recommended)**              |
| -------------------- | --------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------ |
| Mechanisms           | Router, background location, modal, standalone page | Router, pages               | One dialog, ~40 lines of URL sync                                        |
| Deep link / refresh  | Needs SPA rewrites on the host                      | Needs SPA rewrites          | **Works on any static host with zero config** (it's always `index.html`) |
| Gallery context kept | Yes                                                 | No (you leave the painting) | Yes                                                                      |
| Back/forward         | Most fragile part of the plan                       | Simple                      | Simple (see below)                                                       |
| Dependencies         | react-router + @base-ui/react                       | react-router                | **none**                                                                 |

Behaviour contract for the recommended reader:

- **Open** from a hotspot, legend item or archive row: `history.pushState({ work }, '', '?work=daphne-translation')`, then `dialog.showModal()`. The trigger element is remembered.
- **Close** with ×, Esc or backdrop click. If this session pushed the entry, call `history.back()`; otherwise call `replaceState` to strip the param. Focus returns to the trigger. On a direct load, focus goes to the scene's legend item for that work. Audio pauses on close.
- **Back button** while the reader is open: `popstate` syncs the dialog to the URL, so the reader closes and the gallery is exactly where it was.
- **Refresh or shared link:** the page loads, scrolls to the work's scene, and opens the dialog. The link is copyable from a "Copy link" control in the reader header.
- **Layout:** on desktop, a paper sheet slides in from the right (≈46rem max, 65–75ch measure) while the dimmed painting stays visible on the left. On mobile, the sheet is full-screen.
- **Native `<dialog>` vs Base UI:** native `showModal()` gives top-layer rendering, an inert background, Esc handling and focus containment for free. We add scroll lock (`body:has(dialog[open])`), focus return, and a backdrop-click handler. Don't rely on `closedby`, because Safari support is unclear. Enter and exit animation is CSS (`@starting-style` + `transition-behavior: allow-discrete`). **Base UI is not needed.**
- **Printing:** a print stylesheet renders only the open work on paper. This is P2, and useful for a grader who prints.

### Hotspot states

| State       | Pointer (fine)                                                                                              | Touch                                                             | Keyboard                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Idle        | Brass ring with Roman numeral (I, II); one soft pulse when the scene settles, never looping                 | Same; ≥44px hit area                                              | In tab order only when the scene is settled or focused (focus rule above) |
| Hover/focus | Label tag appears ("The laurel · Literary translation"); optional decorative SVG outline of the object (P2) | No hover preview, because the legend already tells you what it is | Same as hover, plus a distinct focus ring                                 |
| Activate    | Opens the reader                                                                                            | **A single tap opens.** No tap-to-preview, then tap-again         | Enter/Space                                                               |

The **legend is always visible** under the label and is a normal-flow list of the same buttons. On mobile it is the primary affordance.

---

## 4. Wireframes and storyboard

### Persistent elements

- The **top bar** is thin and always visible, and becomes translucent over the paintings: `OVIDIVS · I Ars · II Daphne · III Thisbe · Bibliotheca · Fontes`. The current scene is marked with a brass underline (via IntersectionObserver, not per frame).
- On mobile the bar collapses to `OVIDIVS ☰` with a full-screen menu.
- Latin section names always carry English subtitles in the menu and headings (_Bibliotheca · Archive_, _Fontes · Works Cited_), so the grader never has to guess.

### Desktop (≥ 1100px)

```
HERO (100svh, noon wall)
┌──────────────────────────────────────────────────────────────┐
│ OVIDIVS   I Ars  II Daphne  III Thisbe   Bibliotheca  Fontes │
│                                                              │
│                        O V I D I V S                         │
│                        ───────────                           │
│                   Amor et Metamorphosis                      │
│        An exhibition in three rooms on Ovid's loves          │
│                                                              │
│   [ Begin the exhibition ↓ ]      [ Go straight to archive ] │
│                         ·  ·  ·                              │
└──────────────────────────────────────────────────────────────┘

SCENE (sticky stage, settled state)
┌──────────────────────────────────────────────────────────────┐
│ nav ...                                                      │
│  ┌─────────────────────────────────┐   I                     │
│  │                                 │   ARS AMATORIA          │
│  │        PAINTING (art plane)     │   Love as an art        │
│  │            (I)                  │   ─────                 │
│  │                    (II)         │   2–3 line intro        │
│  │                                 │   [Latin epigraph:      │
│  │                                 │    student's passage]   │
│  └─────────────────────────────────┘                         │
│   Artist, Title, date. Collection.     I  The figures ·      │
│   Image: source · see Fontes            Dear Venus article   │
│                                         II The <object> ·    │
│                                           Context essay      │
│                                        ↓ II Apollo & Daphne  │
└──────────────────────────────────────────────────────────────┘

READER OPEN
┌──────────────────────────────────────────────────────────────┐
│ ░░░░ dimmed painting ░░░░░ │ I · ARS AMATORIA  [Copy link][×]│
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │ Context Essay                   │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │ ─────                           │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │ Body text on paper, 65–75ch,    │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │ headings, inline citations.     │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │ Works Cited for this piece      │
└──────────────────────────────────────────────────────────────┘

BIBLIOTHECA (paper, normal flow)
┌──────────────────────────────────────────────────────────────┐
│ BIBLIOTHECA · Archive of all works                           │
│ New academic work                                            │
│   I   Context Essay ............... Ars Amatoria  [Read]     │
│   II  Literary Translation ........ Met. 1        [Read]     │
│   III Rhetorical Analysis ......... Met. 4        [Read]     │
│ Previous projects                                            │
│   I   Dear Venus article .........................[Read]     │
│   II  Art Critique article ......... ▸ Recording [Listen]    │
│   III Investigative article ........ ▸ Poster/map [View]     │
│ Creative additions                                           │
│   ✦ <Creative 1> ..... ✦ <Creative 2>             [Open]     │
├──────────────────────────────────────────────────────────────┤
│ FONTES · Works Cited (MLA): texts, research, artworks, media │
├──────────────────────────────────────────────────────────────┤
│ Colophon: scenes · archive · sources · about · ↑ top         │
│ Class, date, credit line (student-approved details only)     │
└──────────────────────────────────────────────────────────────┘
```

### Mobile (320–760px)

```
┌────────────────────┐   ┌────────────────────┐   ┌────────────────────┐
│ OVIDIVS          ☰ │   │ I · ARS AMATORIA   │   │ ×   Copy link      │
│                    │   │ Love as an art     │   │ I · Context Essay  │
│     O V I D I V S  │   │ ┌────────────────┐ │   │ ──────             │
│  Amor et Metamor-  │   │ │  PAINTING (I)  │ │   │ full-screen paper  │
│  phosis            │   │ │       (II)     │ │   │ sheet, normal      │
│                    │   │ └────────────────┘ │   │ vertical scroll    │
│ [Begin ↓]          │   │ I  Figures · Dear  │   │                    │
│ [Archive]          │   │    Venus article   │   │                    │
│                    │   │ II <obj> · Context │   │                    │
│                    │   │ Artist, Title, date│   │                    │
└────────────────────┘   └────────────────────┘   └────────────────────┘
```

The archive is a single-column list. Sources and the footer stack as on desktop.

### Three transition frames

|                   | Frame 1 (exit)                        | Frame 2 (between)                                                                                       | Frame 3 (enter)                                                                                                                     |
| ----------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Hero → I**      | Title wall, noon umber; title holds   | Title rises and fades; wall stays warm                                                                  | _Pleading_ (or the chosen Ars painting) rises from dark, framed on a detail (e.g. the faces), pulls back to the whole; label lights |
| **I → II**        | Ars painting dims into the umber wall | Wall drifts umber → laurel-black; an _interstitial exhibit_ (creative addition 1) passes in normal flow | Daphne painting rises, opening on the laurel/hands, then pulls back                                                                 |
| **II → III**      | Daphne dims                           | Wall drifts laurel → mulberry-black (dusk to night)                                                     | Thisbe painting opens **framed tightly on the crack in the wall**, then pulls back to reveal her listening                          |
| **III → Archive** | Thisbe dims to night                  | Interstitial exhibit (creative addition 2)                                                              | Wall cross-fades to **paper**: "the lights come up in the library"                                                                  |

### Hotspot geometry and artwork credits

- **Art plane:** a positioned box with `aspect-ratio` equal to the reproduction's intrinsic ratio. The `<img>` fills it at 100%/100% with no `object-fit` cropping. Markers are placed absolutely with `left: x*100%`, `top: y*100%`. All scroll transforms apply to the plane, so markers can never drift from the image.
- **Crop:** if a crop is wanted, crop the _image file_, not the CSS. Coordinates are then authored against the file that ships.
- **Authoring helper:** in dev only, `?debug=hotspots` makes a click on the plane log normalised `{x, y}`. This removes the guesswork.
- **Decorative outlines:** optional SVG object outlines use the same `viewBox` and carry `aria-hidden`.
- **Credits** appear in two places:
  - A museum tombstone label beside each painting, giving artist, _Title_, date, medium, collection, and "Image: source, licence · cropped" with a link to _Fontes_.
  - A full MLA entry in _Fontes_.

---

## 5. Content architecture

### Rubric traceability (all 50 points)

| Rubric item                                                                           |    Pts | Where it lives                               | Reachable from                   |
| ------------------------------------------------------------------------------------- | -----: | -------------------------------------------- | -------------------------------- |
| Literary translation (35–45 lines)                                                    |     10 | Proposed Daphne hotspot                      | Scene II, Archive, `?work=` link |
| Context essay (350–450 w)                                                             |     10 | Proposed Ars hotspot                         | Scene I, Archive                 |
| Rhetorical analysis (350–450 w, ≥3 Latin quotes)                                      |     10 | Proposed Thisbe hotspot                      | Scene III, Archive               |
| Creative addition 1                                                                   |    5\* | Interstitial exhibit I→II                    | Inline, Archive                  |
| Creative addition 2                                                                   |    5\* | Interstitial exhibit III→Archive             | Inline, Archive                  |
| Dear Venus article                                                                    | ~1.7\* | Ars hotspot                                  | Scene I, Archive                 |
| Art critique article **and** recording                                                | ~1.7\* | Daphne hotspot; recording listed separately  | Scene II, Archive (2 rows)       |
| Investigative article **and** poster/map                                              | ~1.7\* | Thisbe hotspot; artifact listed separately   | Scene III, Archive (2 rows)      |
| Web design: nav bar, function, visual appeal, images, **MLA for all images/material** |      5 | Top bar, gallery, _Fontes_, tombstone labels | Everywhere                       |

\*The assignment gives 10 for the creative pair and 5 for the three previous projects; the per-item split is my assumption.

- **Three different texts:** _Ars Amatoria_, _Met._ 1 (Apollo & Daphne) and _Met._ 4 (Pyramus & Thisbe) satisfy "each essay/translation on a different text". Confirm with the teacher that two _Metamorphoses_ episodes count as different texts. They very likely do.
- **Google Docs on MySMES:** this is a separate submission outside the site. It stays in the release checklist. Recommended workflow: write in Google Docs, then use **File → Download → Markdown**, then drop the file into `src/content/works/`. The site text then matches the submitted text by construction (FR-11).

### Allocation review

The kit's mapping is defensible, and I'd keep it **unless your actual passages argue otherwise**:

- **Context essay → Ars Amatoria** is the strongest fit, because the "historical context" questions have the richest answers there: Augustan moral legislation and the poem's later connection to Ovid's exile. Research and cite these yourself.
- **Translation → Daphne** fits best if your class read a contiguous 35–45-line stretch of that episode. If the Pyramus & Thisbe passage you read is the stronger narrative block, swap it with the analysis.
- **Analysis → Thisbe** gives the wall, apostrophe and contrast as _candidate_ devices, but only if they are in the lines you choose.

The design does not depend on this allocation. Each hotspot just points to a `WorkId`, so a swap is a two-line change.

### Creative additions as first-class "interstitial exhibits" (fixes C4)

Between scenes, the gallery has a full-width **exhibit slot** in normal flow. It is not a hotspot, not hidden and not a puzzle gate. It is format-agnostic, so any two permitted options fit:

- **Advertisement** could be styled as a painted Pompeian-style wall notice on the gallery wall. That is a real Roman practice; cite a source if you reference it.
- **Crossword** could be a "Ludus" activity station before the library.
- **Obituary** fits naturally as a notice near Pyramus & Thisbe, written tastefully, without graphic detail.
- **Horoscope / weather / comic strip** each work as a framed "broadsheet".

Each exhibit has a title, a short framing line and an "Open" button into the same reader. It is also listed in the Archive.

**Crossword scope:** an accessible interactive grid (inputs, clue list, check, reveal, reset) is a P1 feature. The fallback is a clean printable grid with clues and a hidden answer key. The _creative work_ is the clues, not the widget. Confirm the teacher accepts interactive format.

---

## 6. Technical review

### Packages

| Package                                                          | Decision                     | Reason                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| react, react-dom, vite, @vitejs/plugin-react, typescript, oxlint | **Keep (already installed)** | The existing scaffold is current; don't re-scaffold.                                                                                                                                                                                   |
| `motion`                                                         | **Add**                      | Scroll-linked values (`useScroll`/`useTransform`) for the wall colour and per-scene detail→whole, plus `useReducedMotion`. You already know it. Values stay outside React render. Confirm React 19 peer compatibility at install time. |
| `react-markdown`                                                 | **Add**                      | Renders Google-Docs-exported Markdown safely (raw HTML off). Avoids hand-converting essays into JSX.                                                                                                                                   |
| `@playwright/test`, `@axe-core/playwright`                       | **Add (dev, P1)**            | One smoke spec on Chromium + WebKit (see test plan).                                                                                                                                                                                   |
| react-router                                                     | **Remove**                   | The `?work=` dialog replaces routes, and no host rewrites are needed.                                                                                                                                                                  |
| @base-ui/react                                                   | **Remove**                   | Native `<dialog>` covers modal needs (§3).                                                                                                                                                                                             |
| lucide-react                                                     | **Remove**                   | It would supply only ~3 icons (×, link, ↓); inline SVG or text is enough.                                                                                                                                                              |
| remark-gfm, vitest, Panda, GSAP, Lenis                           | **Remove**                   | No requirement needs them. TypeScript types handle content validation.                                                                                                                                                                 |

**Motion vs pure-CSS scroll-driven animations.** CSS `animation-timeline` is now cross-browser: Chrome/Edge 115, Safari 26, and Firefox 159 by default according to web.dev's October 2026 roundup. That support is only weeks old for Firefox, though, and older Safari versions on school iPads would silently get no motion. That outcome is _acceptable_, because all motion is enhancement. Still, Motion gives identical behaviour everywhere, and you already know it. **Default: Motion for scroll-linked values; CSS for hover, focus and dialog transitions.** Don't use both Motion and GSAP.

### Proposed structure

```
src/
  content/   works.ts (registry) · scenes.ts · sources.ts · works/*.md · media manifest
  gallery/   Gallery · Scene · ArtPlane (img + markers) · Hotspot · Legend · useSceneMotion
  reader/    ReaderDialog · useWorkParam (URL ⇄ dialog) · WorkBody (switch on kind:
             markdown | audio+text | artifact+text | crossword)
  sections/  Nav · Intro · Exhibit (interstitial) · Bibliotheca · Fontes · Colophon
  creative/  Crossword (only if chosen)
  styles/    tokens.css · global.css · *.module.css
public/art · public/media · public/fonts
```

**Data-boundary trick that removes the validation script:**

```ts
export const works = { 'daphne-translation': {...}, ... } as const satisfies Record<string, Work>;
export type WorkId = keyof typeof works;   // hotspots: { workId: WorkId } → orphans are compile errors
```

The only remaining script is a ~20-line `check:release` that fails the build if any work has `status !== 'ready'` or any `.md` file contains `[PLACEHOLDER`.

### Hosting

The query-param design needs **no rewrites**, so Cloudflare Pages, GitHub Pages and Netlify all work as plain static hosts. Pick the one whose account you already have. Verify the teacher can open the link signed out. All of this is subject to C1.

### Test plan

**Automated:** one `smoke.spec.ts`, run on Chromium and WebKit:

- Each of the 6 hotspots and 2 exhibits opens the right title.
- `/?work=x` deep link opens the work, and Back closes it.
- Esc closes the reader and focus returns to the trigger.
- The recording has controls and does not autoplay.
- An axe scan runs on the gallery and on the open reader.
- With `reducedMotion: 'reduce'` emulated, every work is still reachable.

**Manual checklist:**

- A real phone.
- 320px width.
- 200% zoom.
- Keyboard-only pass.
- Hotspot alignment on resize.
- Image-failure fallback (rename a file).

---

## 7. Execution proposal

### Vertical slice: Scene II only

One painting (the real one, if chosen, or a clearly labelled placeholder) with two hotspots and a legend. The tombstone label and credit. The detail→whole reveal and wall colour (desktop sticky, mobile stacked, reduced-motion stable). The reader dialog with `?work=` sync, Back, Esc, focus return, and two placeholder works (one Markdown, one audio). One Archive row each. The `?debug=hotspots` helper. **Gate:** the slice survives resize, keyboard, a real phone, and a deep link.

### Backlog

| P0 (submission baseline)                                       | P1 (the experience)                           | P2 (stretch, cut first)                       |
| -------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| Nav bar, hero, 3 scenes with images, labels, legends, hotspots | Day→night wall drift, detail→whole reveals    | Decorative SVG object outlines on hover       |
| Reader dialog, Markdown works, audio, artifact viewer          | Thisbe "through the crack" opening            | Print stylesheet                              |
| Bibliotheca listing all 8 works + recording + artifact         | Interactive crossword (if chosen)             | Parallel Latin/English toggle                 |
| 2 creative exhibits (static form acceptable)                   | Copy-link control, active-scene nav underline | Picture-light cursor glow (fine pointer only) |
| Fontes (full MLA) + tombstone credits + colophon               | Playwright smoke + axe                        | Subtle grain/vignette                         |
| Reduced-motion and mobile stacked layouts                      | Font subsetting, image `srcset`               |                                               |
| Deployed URL tested signed-out                                 |                                               |                                               |

**Ordering:**

1. Academic writing (in parallel, always first).
2. The vertical slice.
3. Content registry and Archive.
4. Scenes I and III.
5. Exhibits.
6. Fontes.
7. Deploy preview.
8. P1 polish.
9. Final checks.

**Fallback ladder:**

- If sticky choreography misbehaves, switch to stacked layout everywhere (already built for mobile).
- If the dialog/URL sync misbehaves, keep the dialog but drop the `?work=` param.
- If an artwork fails rights or geometry checks, swap the image and its coordinates.
- If the crossword runs late, ship the printable version.
- If content runs short, stop all P1/P2 work.

### Design acceptance criteria

1. **First-viewport clarity:** within 5 seconds a grader can say what the site is and where to click, without scrolling (title, one-line description, two buttons).
2. **Settled states:** every painting has a stable, fully lit state where all markers, the legend and the credit are visible with no hover.
3. **Plane integrity:** no motion ever moves a marker independently of its painting.
4. **Text contrast:** no body text sits over artwork, and all text meets AA contrast against its actual background.
5. **Reading comfort:** the reading measure is 60–75ch, and body text is ≥18px on desktop and ≥17px on mobile.
6. **Cohesion:** 2 font families max, 1 accent metal, and a wall palette that comes only from the noon→night ramp.
7. **Responsiveness:** there is no horizontal overflow at 320px, and the reduced-motion and mobile layouts expose identical content.
8. **Two-action reach:** every rubric item is reachable within two actions from the top bar (Bibliotheca → item).

---

## 8. Decision questions

**You must decide (asked one at a time in conversation):**

1. Which artwork did your Daphne & Apollo Art Critique analyse? Are the three painting candidates still open?
2. Visual direction: A (recommended), B, C, or a blend.
3. Which two creative additions?
4. Your exact passages, and whether the allocation (context→Ars, translation→Daphne, analysis→Thisbe) matches them.
5. The format and availability of previous-project files: Docs? PDF? audio type? poster as image or PDF?
6. Title wording, and what personal details may appear publicly.

**Must be asked of Mrs. Jennings:** self-coded site on a free host OK? · Interactive crossword (if chosen) OK? · Two _Met._ episodes count as different texts?

**I can default unless you object:** the package set (§6), CSS Modules + tokens, native dialog, `?work=` URLs, the stacked mobile layout, Roman-numeral markers, Latin section names with English subtitles, and the host (whichever account you have).

---

## Recommended baseline (one paragraph)

A single-page exhibition in the **"From Noon to Night"** direction: three sticky gallery scenes on desktop whose wall colour drifts from afternoon to night, each opening on a meaningful detail and settling into a stable state. Each painting has two Roman-numeral hotspots plus an always-visible legend. Creative additions are first-class **interstitial exhibits** between scenes. Every work opens in a **paper "codex" reader** in a native `<dialog>`, addressable as `?work=slug`. A _Bibliotheca_ archive, _Fontes_ works-cited section and colophon close the page. The stack is the existing Vite/React/TS scaffold plus `motion` and `react-markdown`, with an optional Playwright smoke test, hosted on any free static host. Mobile and reduced-motion users get the same content in stacked normal flow.

## Decision log

| Status                                           | Item                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Approved requirements** (student + assignment) | Three paintings in scroll order (Ars → Daphne → Thisbe) · ~2 interactive objects each · scroll transitions · archive + footer · self-coded · all 50 rubric points · separate Google Docs on MySMES · due Dec 17, 2026                                                                                                             |
| **Proposed (awaiting approval)**                 | Direction A + codex reader + one signature reveal · sticky sections on desktop, stacked on mobile/RM · single page + `<dialog>` + `?work=` · interstitial exhibits for creative additions · package set: motion, react-markdown, (dev) Playwright + axe · typed registry with `satisfies` · keep oxlint and the existing scaffold |
| **Unresolved inputs**                            | Teacher OK on hosting · art-critique artwork and final paintings + rights · passages/allocation · creative formats · previous-project files · title · public personal details · fonts' macron coverage (verify)                                                                                                                   |
| **Rejected (with reason)**                       | Separate routes + route-aware modal (fragility, host rewrites) · Base UI (native dialog suffices) · shared sticky stage / Direction C as the base (cost, iOS risk, geometry) · GSAP/Lenis/WebGL (scope) · lucide, remark-gfm, Vitest, Panda (unneeded) · re-scaffolding / switching to ESLint (already set up)                    |

_Sources consulted for browser support:_ [web.dev, New to the web platform in October 2026](https://web.dev/blog/web-platform-10-2026) · [MDN, HTMLDialogElement.closedBy](https://developer.mozilla.org/docs/Web/API/HTMLDialogElement/closedBy) · [caniuse, dialog closedby](https://caniuse.com/mdn-html_elements_dialog_closedby)
