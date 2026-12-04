# Delivery plan and release gates
> **Revision 2 (2026-12-03):**
> - **Agents NEVER commit; the owner commits.** The "PR decomposition" below is the owner's to execute.
> - **Order of gates:** approved design spec, then written implementation plan, then vertical slice.
> - **Hosting:** the teacher has approved a self-coded site.

**Planning window:** December 3–17, 2026. Suggested, not a calendar commitment. Reserve time for academic work; site design is 5/50 points.

| Window | Design / engineering | Academic parallel track | Gate |
|---|---|---|---|
| Dec 3–5 | Agent brainstorm, select architecture and art direction, make a rough responsive storyboard | Confirm teacher rules, collect prior work, choose passages/creative formats | Approved concept and complete inventory |
| Dec 6–8 | One vertical slice: one painting, two hotspots, reader, direct route, archive entry, reduced motion | Draft translation/context/analysis and verify sources | Interaction survives resize, keyboard, mobile, direct navigation |
| Dec 9–11 | Scale reusable scene to three, build archive and sources, attach audio/artifact | Finish essays and translation; produce creative additions | All required slots present; missing files explicit |
| Dec 12–14 | Motion polish and creative interactions; preview deploy; optimize assets | Revise word counts, quotes, MLA; prepare Google Docs | P0 content complete; clean build and preview works |
| Dec 15–16 | Browser test, accessibility review, final deployment and fallback URL | Final student/teacher-facing review; upload separate docs | No placeholders, links broken or permissions issue |
| Dec 17 | Submission buffer only | Confirm MySMES and site submissions | Submit by teacher's specified deadline |

## Vertical slice (do before building all three)
Use one vetted painting or clearly labeled placeholder and two mock works (short neutral placeholder copy). Demonstrate a stable scroll scene, two meaningful semantic hotspot targets, mobile list fallback, reader open/close with focus return, canonical direct URL, archive listing from shared registry, a citation credit, and reduced-motion behavior. Test one portrait and one landscape asset. Do not spend time on final shader-like effects until the interaction contract is proven.

## Decision gates and fallbacks
| Risk | Trigger | Fallback |
|---|---|---|
| Scroll choreography is fragile | Sticky stage breaks on mobile or traps keyboard/scroll | Normal sections with simple fade; preserve image, markers, archive |
| Modal routing is complex | Back/refresh/focus restoration fails | Use canonical work pages and return-to-scene links |
| Artwork cannot be used | Rights, suitability, geometry or source unverified | Choose verified alternate reproduction; update coordinates and credit |
| Crossword too expensive | Core site/essays still incomplete | Printable or simple accessible crossword, or other approved listed option |
| Hosting problems | Deep links/permissions fail | Static host with tested fallback; anchor-based navigation as last resort |
| Time or content missing | P0 rubric incomplete | Stop P2 work immediately; prioritize documents and required attachments |

## Release checklist
- Verify actual content against original rubric and student-authored Google Docs; confirm previous attachments and two creative works are visible.
- Run fresh dependency install, lint/type check, content check, production build, browser and accessibility tests; note any remaining limitations.
- Check mobile, keyboard, reduced motion, reader history and deep URL refresh; visually verify hotspot positions and typography.
- Inspect media rights, public exposure, citations, and asset request failures. Remove draft placeholders, temporary notes, secrets and unauthorized files from deploy output.
- Preview and verify URL from a signed-out browser on a second device; use intended teacher access rules. Submit Google Docs separately on MySMES.
- Keep a local copy of final source, media, and built output; note deploy commit and URL.

## Suggested PR decomposition (optional)
1. Scaffold / tokens / route shell.
2. Gallery vertical slice and accessibility.
3. Canonical content registry, archive and work renderer.
4. Remaining scenes / media / creative works.
5. Motion polish, sources, tests and deployment.

One student can use a single main branch and a preview deployment; do not import enterprise staging complexity unless warranted. Make the architecture easy to simplify, not just easy to extend.
