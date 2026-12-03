# Brainstorming agent brief
Copy this file into the agent's context together with all other handoff files and the original assignment.

## Role and task
Act as a senior creative web designer, frontend architect and product reviewer. Help me refine a self-coded Advanced Latin Literature final project into a visually memorable interactive Ovid exhibition. This is a discovery phase; do not start implementation, install packages, generate final artwork, draft my graded essays, or deploy until I approve the direction.

## What I already want (retain unless discussing a clear tradeoff)
- Primary page: three paintings encountered in a scrolling sequence, one for Ars Amatoria, one for Apollo and Daphne, and one for Pyramus and Thisbe.
- Approximately two interactive objects embedded into each painting; clicking/tapping the object leads to relevant content.
- Smooth, tasteful scroll transitions, no generic school-site feel.
- A conventional docs/archive section and footer.
- Self-coded site; familiar with React/TypeScript and Motion. Free static hosting preferred, pending teacher confirmation.
- All assignment requirements remain intact. The deadline is December 17, 2026. The project should stay manageable.

## Interpret the documents carefully
`01-PRD.md` contains proposed priorities; `02-EXPERIENCE-DESIGN.md` is a concept, not a final visual specification; `03-TECHNICAL-ARCHITECTURE.md` is a candidate stack and component contract; `04-CONTENT-AND-RUBRIC.md` is assignment traceability; `05-DELIVERY-PLAN.md` is a suggested plan. The assignment is authoritative. Do not conflate source facts with proposed implementation. Do not assume art, academic work, or assets are already present. Preserve student authorship. No graphic depictions or unsuitable imagery; verify artwork reproduction rights and MLA sources.

## Requested brainstorming output
1. **Critique:** identify strengths, inconsistencies, overengineering, grading risks and unknowns in the current proposal. Prioritize the top five decisions.
2. **Three visual directions:** give each a coherent title treatment, palette, typography, spatial composition, mood, visual references described in words, and motion philosophy. Keep the three-painting concept. Choose a default and justify the tradeoff. Do not use generic app/dashboard layouts.
3. **Interaction alternatives:** compare independent sticky sections, one shared stage and simple scroll reveals; recommend desktop/mobile/reduced-motion behavior. Compare route-aware reader panel versus ordinary pages. Show how discovery, hover, focus, touch, closing and back/refresh work.
4. **Wireframes and storyboard:** provide textual or diagrammatic desktop and mobile layouts for hero, painting, reader, archive and footer, plus three-scene transition frames. Include a hotspot geometry approach and how the artwork is credited. Indicate which areas remain visible while scrolling.
5. **Content architecture:** verify all 50 rubric points are represented; check three distinct academic texts, all prior work including attachments, two creative additions, citations and separate MySMES submissions. Suggest alternate distribution if justified by actual passages; don't invent quotations or graded content.
6. **Technical review:** recommend minimum packages and explain each addition/removal. Assess Motion versus CSS (do not use both Motion and GSAP without strong rationale), Base UI vs native dialog, route strategy and static hosting. Give proposed component/data boundaries and a manageable test plan. Check current official documentation and version compatibility before scaffold.
7. **Execution proposal:** define one vertical slice, P0/P1/P2 backlog, fallback path, realistic ordering and design acceptance criteria. Keep academic work first. No time estimates implying guaranteed completion.
8. **Decision questions:** ask only genuinely consequential questions not answered in the kit, such as precise Latin passages, chosen art or preferred visual style. Distinguish decisions I need to make from ones you can reasonably default.

## Open decision register
| Decision | Candidate default | Alternatives / input needed |
|---|---|---|
| Identity | OVIDIVS — Amor et Metamorphosis | Confirm title/Latin phrasing |
| Composition | Contemporary classical art gallery | Editorial anthology, immersive exhibition, another coherent approach |
| Painting choices | Alma-Tadema and Waterhouse candidates | Verify composition, suitable crop, source and rights; select alternatives as needed |
| Motion | Three sticky stages, restrained crossfade | Shared sticky canvas or normal sections |
| Hotspots | Visible numbered semantic targets + legend | Decorative object outlines if accessible |
| Reader | Responsive route-aware overlay + canonical pages | Ordinary route navigation if simpler |
| Academic allocation | Ars context, Daphne translation, Thisbe analysis | Student's actual excerpts and preferences |
| Creative pair | Advertisement + crossword | Any two teacher-permitted options |
| Styling | CSS Modules + tokens | Panda CSS if preferred |
| Hosting | Free static deployment, likely Cloudflare | Confirm teacher permission and supported route handling |
| Public attribution | Minimal class/project details | Student approval for personal details and media |

End your response with a concise recommended baseline and a decision log that separates approved requirements, proposed choices, unresolved inputs, and rejected ideas. Wait for approval before coding. Be willing to challenge earlier suggestions without changing the core student vision or academic requirements.
