# Preliminary technical architecture
**Status:** Recommended baseline; validate during design review. Not a tested scaffold.

> **Revision 2 (2026-12-03), superseding the text below:**
> - **Stack:** keep the existing Vite 8 / React 19 / TS 7 / oxlint scaffold (do not re-scaffold). Add only `motion` and `react-markdown`, plus optional dev `@playwright/test` and `@axe-core/playwright`.
> - **Removed packages:** react-router, @base-ui/react, lucide-react, remark-gfm, vitest, Panda.
> - **Reader:** native `<dialog>` with `?work=slug` (no SPA rewrites). Styling uses CSS Modules + tokens.
> - **Agents:** NEVER commit; always wait for the owner. No implementation before the design spec and written plan are approved.
> - **Full decision log:** `docs/discovery/2026-12-03-ovidius-design-review.md`

## 1. Architecture and stack
Static React SPA using Vite and TypeScript. Data and media are version-controlled or deliberately staged static assets; a single canonical content registry supports the gallery, reader, archive and citations. No network service required at runtime other than serving the site. Avoid a framework with server requirements for this scope.

| Package / tool | Tier | Purpose / rationale |
|---|---|---|
| `react`, `react-dom` | Core | Component and state model |
| `typescript`, `vite`, `@vitejs/plugin-react`, React type packages | Core dev | Type checking, build, HMR; use official Vite template for compatible defaults |
| `motion` | Core for planned experience | `motion/react`, `useScroll`, `useTransform`, `AnimatePresence`, `useReducedMotion` for scroll and reader transitions |
| `react-router` | Recommended | Declarative routes, canonical document links, browser history (skip if agent proposes an equally usable static anchor-only design) |
| `@base-ui/react` | Recommended | Accessible Dialog for modal reader, optionally Tooltip; not a full visual design system |
| `react-markdown` | Recommended | Render authored local Markdown content with raw HTML disabled; optional if all content uses typed JSX |
| `lucide-react` | Optional convenience | Consistent restrained icon set; prefer simple text controls where clearer |
| `remark-gfm` | Optional | Only for GFM tables or other needed Markdown extensions |
| `@pandacss/dev` | Alternative styling | Only if student prefers established Panda CSS workflow; baseline CSS Modules + custom properties avoids a build layer |
| `@playwright/test` | Recommended dev | End-to-end browser tests, touch/keyboard, routing, deployment smoke |
| `@axe-core/playwright` | Recommended dev | Automated accessibility checks; not a substitute for manual tests |
| `vitest` | Optional dev | Registry validation, crossword logic, pure functions |
| ESLint (template defaults), Prettier optional | Dev | Maintainable code and format conventions |

Use native CSS sticky positioning, responsive images, SVG and HTML audio. No GSAP in addition to Motion, Lenis, WebGL/Three.js, Redux/Zustand, Tailwind plus Panda, PDF.js, custom audio engine or crossword framework by default. CSS can provide simple transforms; a small custom crossword is sufficient if selected. Storybook can be added only if isolated component prototyping pays for itself. Do not add AI or backend dependencies.

### Proposed bootstrap (after approval)

```sh
npm create vite@latest ovidius -- --template react-ts
cd ovidius
npm install
npm install motion react-router @base-ui/react react-markdown
# Optional visual helper:
npm install lucide-react
# Recommended browser checks:
npm install -D @playwright/test @axe-core/playwright
npx playwright install chromium webkit
# Optional pure-logic tests:
npm install -D vitest
```

Commands are proposed, not executed. npm assumed; use pnpm if owner prefers. Install optional packages only if selected. Check supported Node LTS and library peer compatibility at scaffold time; pin Node in `.nvmrc` (or equivalent), commit a single lockfile, use `npm ci` in CI. Do not infer exact versions from this document. Retain Vite template's TypeScript build step, add `typecheck`, `test:e2e`, `test` (if Vitest used) scripts and a content validation script. Verify real install/build before reporting success.

## 2. Suggested file layout

```text
src/
  app/                App, routes, providers, error boundary
  pages/              GalleryPage, ArchivePage, WorkPage, SourcesPage, NotFoundPage
  features/
    gallery/          GalleryScene, PaintingStage, Hotspot, HotspotLegend, transitions
    reader/           ReaderDialog, WorkRenderer, TranslationView, ArticleView
    creative/         AdvertisementView, CrosswordView (if selected)
  components/
    layout/           Header, Footer, SkipLink, PageShell
    media/            ArtworkImage, AudioPlayer, ArtifactViewer
    ui/               Button, IconButton, VisuallyHidden, SectionHeading
  content/
    registry.ts       Typed work metadata, scenes, source IDs
    works/            Local Markdown / translation data
    sources.ts        Citation records
    creative/         Crossword data or ad metadata
  styles/             tokens.css, globals.css, component modules
  lib/                registry validation, geometry helpers
public/
  art/                Optimized licensed reproductions
  media/              Approved audio, artifacts, poster images
  fonts/              Licensed local WOFF2 (if used)
  _headers            Host-specific security headers if supported
 tests/               Browser tests, fixtures (optional unit tests beside code)
 docs/                Approved project docs
```

Directory tree illustrative. Keep component boundaries proportional to reuse; avoid unnecessary abstractions. Use semantic links for route navigation; buttons for modal, toggles and puzzle actions.

## 3. Components and responsibilities
| Component | Contract |
|---|---|
| `AppShell` / `Header` / `Footer` | Landmarks, persistent nav, active scene indication if useful, skip link, credits |
| `GalleryPage` / `GalleryIntro` | Ordered scenes, section anchors, archive preview |
| `GalleryScene` | Renders scene metadata and stable sticky stage; computes local scroll progress |
| `PaintingStage` / `ArtworkImage` | Responsive image, caption, known coordinate plane, fallback, shared transform |
| `PaintingHotspot` | Accessible target, label, state; no document-specific rendering |
| `HotspotLegend` | Normal-flow equivalents to all targets, always discoverable |
| `SceneTransition` or `useSceneMotion` | Shared motion mapping; reduced-motion alternative; no scroll interception |
| `ReaderDialog` | Base UI modal wrapper, focus/escape/scroll restoration, mobile fullscreen option |
| `WorkPage` / `WorkRenderer` | Canonical document view; switches by content kind, shared by dialog |
| `EssayView`, `TranslationView`, `ArticleView` | Typed text rendering, translation segmentation, citation links |
| `AudioPlayer` | Native audio controls, no autoplay, transcript link |
| `ArtifactViewer` | Preview, descriptive caption, full-resolution link; accessible text alternative |
| `CreativeShelf` / `CrosswordView` / `AdvertisementView` | Separate creative works; puzzle logic isolated if chosen |
| `ArchiveIndex` / `WorkListItem` | Complete catalog from registry; optional filters |
| `WorksCited` / `ArtworkCredit` | MLA-formatted source entries and reproduction rights |

## 4. Data contracts (illustrative TypeScript)

```ts
type SceneId = 'ars-amatoria' | 'apollo-daphne' | 'pyramus-thisbe';
type WorkKind = 'context' | 'translation' | 'analysis' | 'article' |
  'advertisement' | 'crossword' | 'creative-other';
type WorkId = string;
type SourceId = string;

interface Source {
  id: SourceId;
  mla: string; // human-reviewed citation, not generated from title alone
  url?: string;
  rights?: string;
  accessed?: string;
}
interface MediaAsset {
  id: string;
  kind: 'image' | 'audio' | 'pdf';
  path: string;
  title: string;
  alt?: string; // required for meaningful image assets
  transcriptWorkId?: WorkId;
  sourceIds: SourceId[];
}
interface Work {
  id: WorkId;
  sceneId: SceneId;
  kind: WorkKind;
  title: string;
  summary: string;
  category: 'academic' | 'previous' | 'creative';
  status: 'placeholder' | 'draft' | 'ready';
  bodyKey?: string; // resolves to a bundled Markdown file or typed data
  mediaIds: string[];
  sourceIds: SourceId[];
}
interface Hotspot {
  id: string;
  label: string;
  workId: WorkId;
  x: number; // normalized [0, 1] on the original image plane
  y: number;
  outlinePath?: string; // optional decorative SVG path in same viewBox
}
interface Scene {
  id: SceneId;
  order: 1 | 2 | 3;
  title: string;
  subtitle: string;
  intro: string;
  artworkId: string;
  accent: string;
  hotspots: Hotspot[];
}
```

For audio/artifact accessibility, extend media metadata as needed. For creative works spanning multiple scenes, add a tag or allow a null sceneId after review. For translation data, use `{ id, latin?, english, lineRange? }[]` or preserve Markdown line breaks; exact passage is a student input. Do not populate invented Latin. All IDs and source references validated; paths are local trusted files; no arbitrary remote HTML. Release validation should reject missing required content or placeholders, broken media, invalid coordinates, orphan IDs and missing citation metadata. Vite `import.meta.glob` with raw text imports is one option for local Markdown; validate all expected files in build.

## 5. Geometry / interaction implementation
A common failure mode is positioning hotspots relative to a viewport while artwork is rendered with `object-fit: contain` or `cover`. Put the image and overlay inside the same sized, positioned art plane whose aspect ratio equals the selected reproduction. Render the image at 100% width/height and apply transforms to the parent containing both image and markers. Position markers via normalized x/y and CSS absolute percentages. If using crop/cover, compute the exact crop offsets and scale or explicitly author crop-specific geometry. Do not guess based on a screenshot. Decorative SVG outlines use the same intrinsic dimensions/viewBox; mark them aria-hidden. Verify at each breakpoint and with zoom.

Use per-section `useScroll({ target, offset })`, then `useTransform` for small opacity, scale, or translation changes. Motion values stay outside React render cycles. Pause decorative effects when offscreen; never animate hotspot location independently from its image. On reduced motion, bypass sticky choreography and render stable sections. Keep focusable content available even during fades; if visually hidden, don't leave invisible interactive controls in tab order. Use `IntersectionObserver` for discrete active-scene indication if desired. Do not add per-frame listeners just to update navigation.

## 6. Routing and state
- Router: gallery at `/`, archive at `/archive` or anchor, reader at `/works/:slug`, sources at `/sources`. Shareable IDs stable.
- Route-aware modal option: open from gallery by storing prior location and trigger reference, retain gallery as background, render work dialog on top. Direct visits or reload render standalone work page. Closing a known overlay returns to originating route and restores focus/scroll; direct-load close should link to archive/home, not blindly call history.back().
- Simpler fallback: ordinary work links and explicit back-to-gallery links with scene anchors. Prefer this over broken modal history.
- Only local state for hotspot/reader state, filters and crossword inputs; no global store. Avoid duplicate content across panel and page; share renderer.
- Native audio, stop playback when closing/unmounting unless explicitly intended otherwise. No autoplay.

## 7. Deployment and quality gates
Recommended: free static hosting with a public or intentionally shared URL, subject to teacher approval and account eligibility. Cloudflare Pages is familiar and supports generic static builds (`npm run build`, `dist`); current Cloudflare React guide now directs new React deployments to Workers with Static Assets, so compare that option and a simple static Pages project. No Worker API required. For Pages SPA fallback, follow official Serving Pages behavior (avoid conflicting top-level `404.html`); for Workers use documented SPA not-found handling. Alternatively use another free static host with rewrite support. Verify current limits, Node runtime and project settings; do not promise free eligibility without checking.

Suggested checks: `npm ci`, lint, TypeScript check, content check, build, preview, browser tests. Deploy preview before final; test direct deep URLs, history, refresh, audio and assets over HTTPS. No secrets, analytics, third-party tracking, school credentials or private files. Use an appropriate host CSP/security headers after validating actual asset requirements; avoid embedding arbitrary third-party scripts. If public, get student/teacher approval for the content and personal details.

### Test matrix
- Desktop Chromium and Safari/WebKit; mobile touch viewport; narrow 320px; zoom 200%; keyboard-only; reduced motion.
- Six hotspot links open expected works; archive includes each work and both required attachments; all labels visible without hover.
- Reader focus trap/return, Escape, back/forward, deep link and refresh; no accidental scroll lock; no lost reader content.
- Artwork alignment through resize; image failure fallback; audio control and missing-media fallback; puzzle validation/reset (if implemented).
- Automated axe scan of gallery, archive, reader, and creative page; manual contrast, focus, reading order and touch verification.
- No runtime errors or broken requests in clean browser. Record initial load budgets and optimize only actual bottlenecks.

## 8. Official technical references (checked 2026-12-03)
- Vite scaffold: https://vite.dev/guide/
- Motion React: https://motion.dev/docs/react ; https://motion.dev/docs/react-scroll-animations ; https://motion.dev/docs/react-accessibility
- Base UI Dialog: https://base-ui.com/react/components/dialog ; https://base-ui.com/react/overview/quick-start
- React Router declarative: https://reactrouter.com/start/modes ; https://reactrouter.com/api/declarative-routers/BrowserRouter
- Markdown: https://github.com/remarkjs/react-markdown
- Lucide: https://lucide.dev/guide/react/
- Cloudflare: https://developers.cloudflare.com/pages/configuration/serving-pages/ ; https://developers.cloudflare.com/pages/framework-guides/deploy-anything/ ; https://developers.cloudflare.com/workers/framework-guides/web-apps/react/
- Testing: https://playwright.dev/docs/accessibility-testing ; https://vitest.dev/guide/

These are engineering references, not the MLA bibliography for the literature assignment.
