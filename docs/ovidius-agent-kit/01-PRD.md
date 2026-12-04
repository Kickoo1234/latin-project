# Product requirements document
**Working title:** OVIDIVS — Amor et Metamorphosis
**Version:** 0.1 (proposal) | **Due:** December 17, 2026

> **Revision 2 (2026-12-03), superseding the text below:**
> - **Hosting (§9):** the teacher has approved a self-coded site, so that risk is resolved.
> - **Information architecture (§4):** one page plus a native `<dialog>` reader, with `?work=slug` links. There are no `/archive`, `/works/:slug` or `/sources` routes; the archive and works cited are sections of the page.
> - **Creative additions (§5):** no "creative shelf" and no extra exhibition sections; placement is still open.
> - **Agents:** NEVER commit; always wait for the owner. Design, then plan, then implement.
> - **Full decision log:** `docs/discovery/2026-12-03-ovidius-design-review.md`

## 1. Product vision
Create a digital literary exhibition that happens to contain a school project's required work, rather than a school project decorated with artwork. Visitors move through three interpretive worlds, discover documents by interacting with meaningful objects inside paintings, and can switch to a straightforward archive at any time.

The central narrative proposal is love as an art (Ars Amatoria), desire as a force (Apollo and Daphne), and love as a tragedy of separation and misunderstanding (Pyramus and Thisbe). These are editorial framing ideas, not prescribed essay theses.

## 2. Users and jobs
- **Primary: teacher/grader.** Find every rubric item quickly; read essays and translations comfortably; play the recording; inspect prior work and sources; use a normal browser without installing anything.
- **Secondary: classmates/visitors.** Explore a visually coherent gallery, understand which objects are interactive, discover texts without prior knowledge of the site, and navigate on a phone or keyboard.
- **Owner: student.** Replace content and artwork without rewriting the interaction engine; deploy a free, static site; keep academic authorship and citation management under their control.

## 3. Goals and non-goals
### Goals
- Three distinctive, interconnected gallery scenes on one primary page.
- Six primary hotspots (two per painting as the default), plus two independently discoverable creative additions.
- A content-first reading experience, a complete archive, clear nav, and footer.
- Meaningful motion that supports interpretation and never obstructs access.
- All 50 rubric points covered; separate Google Doc submissions preserved.

### Non-goals
No accounts, backend, database, analytics, external API dependency, CMS, AI chatbot, multiplayer, 3D gallery, or full custom document editor. No attempt to replace the teacher's required Google Doc submissions. No production implementation before design review. Avoid publishing personal or classmate information unnecessarily.

## 4. Information architecture

```text
/                       Gallery landing page
  #intro                Exhibition introduction
  #ars-amatoria         Scene 01
  #apollo-daphne        Scene 02
  #pyramus-thisbe       Scene 03
  #archive              Bibliotheca preview or full index
  #footer               Colophon / credits
/archive                Full accessible index (optional separate route)
/works/:slug             Canonical readable work page
/sources                 MLA works cited and image/audio credits
```
Routes are proposed, not contractual; prefer one archive implementation shared between landing and route if both are used. Every work has exactly one canonical URL and content record. Gallery interactions may open a route-aware overlay; direct loads must render a standalone reading page. A simpler link-to-page implementation is an acceptable fallback if panel navigation becomes unreliable.

## 5. Proposed content organization
| Scene | Primary hotspot A | Primary hotspot B | Supplemental creative work |
|---|---|---|---|
| Ars Amatoria | Context essay | Dear Venus article | Advertisement (proposed) |
| Apollo and Daphne | Literary translation | Art critique + recording | Optional cross-link |
| Pyramus and Thisbe | Rhetorical analysis | Investigative article + missing person poster/investigation map | Crossword (proposed) |

Two creative works must be distinct, clearly named and accessible; they can live in a dedicated creative shelf and be cross-linked from relevant scenes rather than forcing additional hotspots onto the art. Do not hide mandatory content behind a completed puzzle.

## 6. Functional requirements
| ID | Priority | Requirement / acceptance criterion |
|---|---|---|
| FR-01 | P0 | Landing page shows a clear title, introduction, and navigation to all three scenes, archive and sources. All anchors work without guessing. |
| FR-02 | P0 | Three distinct painting scenes in the stated order; each has a title, contextual subtitle, image alternative and attribution. |
| FR-03 | P0 | Each scene exposes two labeled, meaningful hotspots that open the correct content. Mouse, touch and keyboard work; hover is not required. |
| FR-04 | P0 | All eight top-level works listed in the archive (three new academic items, three previous project groups, two creative additions). Grouped recording and investigation artifact are independently visible/openable. |
| FR-05 | P0 | Reader renders real text, headings and citations, with readable line length and native links. No mandatory essay presented solely as an image. |
| FR-06 | P0 | Art critique recording plays with controls and never autoplays. Provide transcript or equivalent text where available; source article is accessible independently. |
| FR-07 | P0 | Investigation artifact opens at readable resolution, with text alternative or companion article; confirm whether poster/map format satisfies assignment. |
| FR-08 | P0 | Two approved creative additions render and are navigable. If crossword selected, inputs, clues, reset and answer checking work without preventing access to the rest of the site. |
| FR-09 | P0 | Persistent, unobtrusive navigation, archive link and footer. Full MLA source list and artwork credits accessible from all pages. |
| FR-10 | P0 | A public or appropriately shared free URL opens in a clean browser session; direct work links and refresh succeed. |
| FR-11 | P0 | Final academic contents match the separately submitted Google Docs; no placeholder or invented citation in the release. |
| FR-12 | P1 | Scroll-driven crossfade/scale/lighting changes between paintings, with distinct stable reading/interaction states. Ordinary scrolling remains available. |
| FR-13 | P1 | Selecting a hotspot opens a reading panel while preserving gallery context, or uses a direct work page if more appropriate. Closing restores focus and previous position. |
| FR-14 | P1 | Canonical work URLs can be copied or opened in new tabs; back/forward navigation behaves predictably. |
| FR-15 | P2 | Optional layered parallax, thematic object highlights, decorative foliage, archive filters, subtle transitions and custom audio styling. |

P0 = required for submission baseline. P1 = defining experience/polish, prioritize FR-12 and FR-13 once P0 is safe. P2 = stretch; remove first if time constrained.

## 7. Nonfunctional requirements
- Responsive: 320–1440+ CSS px; no horizontal document overflow; painting remains comprehensible and hotspot list remains available.
- Accessibility: target WCAG 2.2 AA principles (not a claim of compliance); semantic landmarks, visible focus, contrast, descriptive labels, Escape and focus return for overlays, skip links, captions/alternatives; reduced-motion mode removes scroll-linked transformations and decorative movement.
- Performance: target initial compressed JS under 250 KiB and initial hero assets under ~700 KiB where feasible; load later images/audio on demand. Avoid large video backgrounds and per-frame React state updates. Targets are budgets, not measured results.
- Reliability: a gallery animation or image failure cannot block the archive; no third-party scripts required for core navigation.
- Privacy: no tracking or collection; use only permitted media and deliberately approved personal details; avoid exposing school login links, private shared documents or identities in public assets.
- Maintainability: one source of truth for works, art and scene metadata; validate IDs, paths and source references; use reusable UI.

## 8. Success / definition of done
- Rubric checklist in `04-CONTENT-AND-RUBRIC.md` signed off by student.
- Teacher can reach each work within two intentional navigation actions from home via archive (and recording/artifact without hunting).
- All six primary interactions work in desktop, mobile and keyboard testing.
- Reduced-motion and no-hover flows preserve access.
- All source links, internal URLs, media and deployment tested in clean session.
- Final content, citation review and separate Google Doc submissions complete.

## 9. Risks and decisions
- Custom site approval: assignment allows Google Sites or another free website-building app; confirm that self-coded free hosting qualifies.
- Scope: design is only 5/50 points; do not sacrifice academic content or two creative items to animation.
- Artwork: candidate subjects and crops require asset verification; exact hotspots follow actual chosen image geometry.
- Unknown passage boundaries and prior materials: academic mapping remains proposed pending review.
- Motion versus access: preserve straightforward navigation and stable hotspots; fallback to simpler transitions.
