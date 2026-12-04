# Experience design & art direction
**Status:** Proposal for brainstorming

> **Revision 2 (2026-12-03), superseding the text below:**
> - **Direction:** A, "Ab Meridie ad Noctem" (noon→dusk→night walls), with a codex (paper) reader and restrained detail-to-whole reveals.
> - **Scroll model (§3):** still OPEN: sticky rooms vs continuous cinematic flow (see `prototypes/scroll-compare/`).
> - **Art critique:** it covers the Princeton Antioch mosaic (y1965-219), which is shown in the critique reader. Painting choices stay provisional.
> - **Hotspot mappings:** provisional until the essays exist.
> - **Agents:** NEVER commit; always wait for the owner.
> - **Full decision log:** `docs/discovery/2026-12-03-ovidius-design-review.md`

## 1. Creative direction
Contemporary art museum / editorial anthology, not a Roman-themed dashboard. Let the artwork dominate. The interface should recede into restrained labels, thin rules, elegant typography, generous space, and minimal controls. Avoid heavy parchment textures, giant gold borders, generic SaaS cards, excess particles, or game-like locked progression.

Working identity: OVIDIVS; subtitle Amor et Metamorphosis (working wording, review Latin before release). Alternatives: Metamorphoses of Love; The Ovidian Gallery. Consider an exhibition number system 01–03, a small Ovid attribution, and concise English scene subtitles. Make the first viewport immediately understandable to a grader.

### Provisional visual tokens
| Token | Value | Use |
|---|---|---|
| Gallery background | #141510 | Dark exhibition shell |
| Reading paper | #F0E9D9 | Reader / archive |
| Reading ink | #25231E | Body text |
| Brass | #B69A64 | Decorative accent (verify contrast) |
| Ars accent | #C1A16D | Warm marble / light |
| Daphne accent | #354938 | Laurel / forest |
| Thisbe accent | #68383F | Wine / stone |

Display: Cormorant Garamond or Cinzel, selectively. Body: Source Serif 4 or EB Garamond. Interface: Inter or a system sans. Choose at most two hosted font families if possible; use licensed local WOFF2 assets and check Latin macrons/diacritics. Exact fonts, palette and layout are not finalized.

## 2. Scene storyboards
| Scene | Mood | Candidate art (unverified) | Possible objects | Transition motif |
|---|---|---|---|---|
| Intro | Quiet, anticipatory | Cropped artwork or restrained title wall | Scroll cue, direct archive link | Text fades as first painting settles |
| Ars Amatoria | Warm, intellectual, playful | Lawrence Alma-Tadema, *Pleading* (thematic candidate, not a direct Ovid illustration) | Figures: Dear Venus; architectural element: context | Warm light to soft forest tone |
| Apollo and Daphne | Organic, ethereal | J. W. Waterhouse, *Apollo and Daphne* | Laurel: translation; figure: critique and recording | Slow crossfade with optional foliage |
| Pyramus and Thisbe | Intimate, somber | J. W. Waterhouse, *Thisbe* | Wall opening: rhetorical essay; figure: investigation archive | Dim light settles into neutral archive |
| Archive | Calm, practical | None required | Direct work links | Normal flow, no sticky motion |

These artworks came from earlier brainstorming and have not been sourced or license-verified in this handoff. Select age-appropriate, classroom-suitable reproductions and crops. Use only non-graphic visual treatments; the wall painting is a strong thematic anchor. Do not create graphic or self-harm depictions. Confirm each painting actually contains the proposed object before mapping it. Consider alternative public-domain reproductions if geometry or rights are poor.

## 3. Landing and scrolling
Recommended baseline: three independent sections, each ~130–170svh on wide screens (tunable), with a sticky inner stage approximately one viewport high. On compact screens and reduced motion, use normal document flow. A sticky stage is an enhancement, not the only representation of content.

Example section timeline (local normalized scroll progress, not fixed pixels):
- 0.00–0.18: scene enters; title and image settle.
- 0.18–0.78: stable interactive reading zone; markers remain usable.
- 0.78–1.00: modest transition toward next scene; marker positions remain synchronized with artwork.

Alternatives to evaluate: A. Independent sticky stages with crossfades; B. One shared sticky gallery stage for all scenes; C. Ordinary scroll sections with short reveal animations. Recommend A as a balance, C as fallback, B only if prototype proves accessibility and navigation. Do not intercept wheel/touch events or force snapping. Do not animate entire long reading documents with scroll.

Stage composition: scene number / title / brief introduction, framed artwork with intentional aspect ratio, small caption, visible hotspot legend, next-scene cue. Use a full-bleed backdrop if desired, but keep the actual interactive painting on a known image plane. On narrow screens, stack title, artwork, accessible object list, caption; move hotspot targets into a normal-flow list if crowding occurs.

## 4. Hotspot interaction contract
| State | Behavior |
|---|---|
| Idle | Subtle but discoverable marker or outlined object; visible legend (not hidden until hover). |
| Hover / focus | Reveal concise label, highlight region; focus ring stays distinct. |
| Activate | Open related document or document group, never depend on cursor coordinates alone. |
| Reader open | Art remains context if room allows; otherwise use full-screen reader. Avoid accidental background interaction. |
| Close | Restore originating focus and scroll position; Escape works for modal. |
| Image failed | Show fallback title, text links and citation; no blocked content. |

Use semantic HTML buttons (overlay) or links (canonical navigation) for targets; SVG masks/path outlines are decorative unless an accessible equivalent is implemented. Maintain at least 44×44 CSS px touch targets as a project target. Prefer visible numbered dots to complicated invisible polygon hit regions. Place list links below or beside painting and use a single state source. A visible legend should show both object and document type. Never demand a puzzle solution to access work.

## 5. Reading experience
Desktop: proposed side panel or modal with paper-colored reading surface, generous margins, max line length ~65–75 characters, persistent title and close button. Tablet/mobile: full-screen sheet or standalone route, ordinary vertical scrolling. Direct links open standalone pages without relying on gallery state.

- Essay: semantic headings, selectable paragraphs, inline citations and source links.
- Translation: English literary translation primary; optional Latin/English parallel layout if student supplies exact Latin, numbered or aligned by segment. Stack or toggle on mobile. Preserve student's line breaks or prose choice.
- Article groups: editorial masthead, article body, visible secondary media.
- Recording: native audio controls first, transcript/companion text where available.
- Investigation artifact: readable image/PDF with explicit open/download and contextual text.
- Creative: advertisement as artwork plus text description; crossword as a usable form with clues and non-color-only feedback, if approved choices.

## 6. Archive and footer
Archive (Bibliotheca): complete index, grouped by Academic / Previous projects / Creative, with type, source text, title and explicit linked recording/artifact. Optional filter is convenience, not mandatory; default shows everything. Use a list/editorial layout, not large cards. Provide direct links and visible source access.

Footer (Colophon): three scene links, archive, MLA works cited, artwork credits, about, back to top. Class/date may be included; use only student-approved identifying information. Every art credit links to full citation and reproduction source. No invented museum authority or official Ovid affiliation.

## 7. Review prompts
Ask agent for desktop and mobile wireframes, one proposed transition storyboard, hotspot placement strategy, and comparative art direction alternatives. Evaluate readability, artistic cohesion, originality, accessibility, build time and assignment completeness. Produce designs before choosing exact animation values.
