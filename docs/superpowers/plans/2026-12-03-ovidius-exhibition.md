# OVIDIUS Exhibition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> ## ⛔ Standing rules for every agent
> - **NEVER commit (or push). Always wait for the owner.** Each task ends with a **Checkpoint**: stop, list the changed files, and let the owner commit. Never run `git commit`, `git push`, `git stash` or `git reset`.
> - **Do not start this plan until the owner has approved it.**
> - **Never write the student's graded work** (essays, translation, obituary, advertisement, scene intros, epigraphs). Leave the `[PLACEHOLDER]` files as they are.

**Goal:** Build the single-page OVIDIUS exhibition. It has three paintings in a continuous cinematic scroll, numbered hotspots that open works in a native-dialog "codex" reader addressable by `?work=`, a Bibliotheca archive, Fontes works cited, and a colophon.

**Architecture:**
- **Pure logic** (motion maths, colour and daylight maths, URL helpers, typed content registry) lives in DOM-free `.ts` modules tested with Node's built-in runner.
- **React components** read the registry. Motion's `useScroll`/`useTransform` drive transforms and opacity, with no per-frame React renders.
- **The day** (*Ab Meridie ad Noctem*, Tasks 11–15): each room paints its own wall in static CSS, and one hook (`useDaylight`) writes the day's CSS custom properties to `<html>` on scroll. Those properties drive the colonnade light, the cast shadows, the picture lamp, the nav backdrop and the day dial.
- **The continuous day** (Tasks 19–22, owner-approved 2026-12-04): one fixed wall for the whole screen replaces the per-room walls. The day moves on every scroll step after the cover, the text tone follows it, and the picture lamp lights the painting at night. Part 3's Global Constraints supersede the matching lines below.
- **Clean seams, bronze placards and the scroll guide** (Tasks 23–27, owner-approved 2026-12-04):
  - the cover is static, with stripes reaching the top of the wall and a solid nav with a straight edge;
  - bronze placards (sunlit by day, darkening to night bronze) replace the soft text plates;
  - a scroll guide down the right edge, whose marker moves at one steady speed with the page, replaces the day dial in the nav.
  Part 4's Global Constraints supersede the matching lines below.
- **The reader** is a native `<dialog>` synced to the query string through the History API.

**Tech Stack:**
- Existing scaffold: Vite 8.4, React 19.3, TypeScript 7.0, oxlint.
- Runtime additions: `motion` 14.x, `react-markdown` 10.x, `@fontsource/eb-garamond` and `@fontsource/cormorant-garamond` 5.x.
- Dev additions: `@playwright/test` 1.65 + `@axe-core/playwright` 4.14.
- Unit tests: `node --test` on Node 24 (native TypeScript stripping).

**Spec:** `docs/superpowers/specs/2026-12-03-ovidius-exhibition-design.md`. Read it before starting; every task implements part of it.

## Global Constraints
- **NEVER commit or push.** Checkpoints replace commits. The owner commits.
- **Node** ≥ 22.12 (the machine has 24.22). Unit tests run on Node's native TypeScript stripping, so **every relative import uses an explicit `.ts`/`.tsx` extension**, and code uses only erasable TypeScript syntax (no `enum`, no `namespace`, no parameter properties).
- **Modules in `src/lib/` and `src/content/`** (except `src/content/bodies.ts`) must not touch the DOM, `window`, `import.meta` or Vite APIs, because Node imports them.
- **Dependencies:** only those listed in Tech Stack. No router, Base UI, icon library, CSS framework, Vitest, GSAP or Lenis.
- **Motion:** no scroll pinning, scroll hijacking or snapping. Per frame, animate only `transform` and `opacity` (directly or through the custom properties that feed them), plus one colour: the nav backdrop (`--nav-bg`). The room walls are static CSS. *(Superseded by Part 3 for Tasks 19–22.)* React state may change only when `settled` flips.
- **Reduced motion** (`prefers-reduced-motion: reduce`): all scene values at rest (`REST_FRAME`), the colonnade and cast-shadow geometry at rest (`REST_GEOMETRY`), the hero static, and CSS animations and transitions off. The light's colour and strength, the lamp, the nav tone, the dial and the hour still follow scroll.
- **Latin spelled with U, never V:** OVIDIUS, FUGA. Kickers: MERIDIES, VESPER, NOX. Far words: AMOR, FUGA, RIMA.
- **Tokens (exact).** `src/lib/daylight.ts` holds the same values, and `tests/unit/daylight.test.ts` checks both the match and WCAG AA:

  | Token / constant | Value |
  |---|---|
  | `--wall-noon` / `WALL.noon` | `#c8ba9e` (200 186 158) |
  | `WALL.dusk` | `#462616` (70 38 22) |
  | `--wall-night` / `WALL.night` | `#0f0a0e` (15 10 14) |
  | `--marble` | `#e9dfc9` |
  | `--brass` | `#b69a64` |
  | `--paper` | `#f0e9d9` |
  | `--ink` | `#25231e` |
  | `--ink-brass` (paper) | `#7a6236` |
  | `--ink-brass-day` (noon walls) | `#544020` |
- **Tones:** the hero and Room I use the day tone (ink `--fg`, `--fg-dim` = ink at .78, accent `--ink-brass-day`). Rooms II and III use the night tone (marble `--fg`, `--fg-dim` = marble at .68, accent `--brass`). Components colour text with `--fg`, `--fg-dim` and `--accent`, never `--marble` or `--brass` directly, except on their own dark panels (hotspot rings and tags, the nav menu popover). *(From Task 20 the tone follows the day: see Part 3.)*
- **Paintings are never tinted:** no daylight effect draws over a canvas. *(From Task 21: by day only; at night the picture lamp's light does. See Part 3.)*
- **Placeholder token:** `[PLACEHOLDER]`. Never remove it from a file unless the student supplies the real content.
- **Asset paths in content data are relative** (`art/x.jpg`), with no leading slash.
- **Student texts** (Dear Venus, art critique, audio script, Babylonian Chronicle, board text) are reproduced **verbatim** from the PDFs in `src/content/assets/**`.

---

### Task 1: Tooling and a clean scaffold

**Files:**
- Modify: `package.json` (scripts; dependencies via npm)
- Modify: `tsconfig.node.json`
- Modify: `.gitignore`
- Modify: `index.html`
- Modify: `src/main.tsx`
- Replace: `src/App.tsx`
- Delete: `src/App.css`, `src/index.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`

**Interfaces:**
- Produces: npm scripts `typecheck`, `test:unit`, `test:e2e`, `check:release`; the default export `App` from `src/App.tsx`.

- [ ] **Step 1: Install dependencies**

Run:
```bash
npm install motion@^14.14.0 react-markdown@^10.1.0 @fontsource/eb-garamond@^5.3.0 @fontsource/cormorant-garamond@^5.3.0
npm install -D @playwright/test@^1.65.2 @axe-core/playwright@^4.14.1
npx playwright install chromium webkit
```
Expected: all three commands exit 0, and `package.json` lists the six packages.

- [ ] **Step 2: Replace the `scripts` block in `package.json`**

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "typecheck": "tsc -b",
    "lint": "oxlint",
    "preview": "vite preview",
    "test:unit": "node --test \"tests/unit/**/*.test.ts\"",
    "test:e2e": "playwright test",
    "check:release": "node scripts/check-release.ts"
  },
```

- [ ] **Step 3: Let the Node-side TypeScript project cover tests, scripts and the Playwright config**

Replace `tsconfig.node.json` with:
```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts", "playwright.config.ts", "tests", "scripts"]
}
```

- [ ] **Step 4: Ignore Playwright output**

Append to `.gitignore`:
```
# Playwright
test-results/
playwright-report/
blob-report/
```

- [ ] **Step 5: Remove the template files**

Run:
```bash
rm src/App.css src/index.css src/assets/hero.png src/assets/react.svg src/assets/vite.svg public/icons.svg
rmdir src/assets
```
Expected: no errors. `src/content/assets/` is a different folder and must remain.

- [ ] **Step 6: Replace `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="OVIDIUS: Amor et Metamorphosis. A digital exhibition of three Ovid texts for Advanced Latin Literature." />
    <meta name="theme-color" content="#2f281e" />
    <title>OVIDIUS · Amor et Metamorphosis</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Minimal entry and app**

`src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`src/App.tsx`:
```tsx
export default function App() {
  return (
    <main id="top">
      <h1>OVIDIUS</h1>
    </main>
  );
}
```

- [ ] **Step 8: Verify the scaffold**

Run: `npm run typecheck && npm run lint && npm run build`
Expected: all three succeed, and the build lists `dist/index.html` plus one JS asset.

- [ ] **Step 9: Checkpoint (no commit)**

Stop. Report the changed and deleted files to the owner. The owner commits (suggested message: `chore: tooling and clean scaffold`).

---

### Task 2: Motion maths (pure, TDD)

**Files:**
- Create: `src/lib/motion-math.ts`
- Test: `tests/unit/motion-math.test.ts`

**Interfaces:**
- Produces:
  - `clamp(v: number, lo?: number, hi?: number): number`
  - `smoothstep(t: number): number`
  - `lerp(a: number, b: number, t: number): number`
  - `interface SceneFrame { scale; light; textT; farVh; nearVh; driftVh: number; settled: boolean }`
  - `REST_FRAME: SceneFrame`
  - `sceneFrame(v: number, zoom: number): SceneFrame`
  - `heroFrame(progress: number): { liftVh: number; opacity: number }`

- [ ] **Step 1: Write the failing tests**

`tests/unit/motion-math.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REST_FRAME, clamp, heroFrame, lerp, sceneFrame, smoothstep } from '../../src/lib/motion-math.ts';

const near = (actual: number, expected: number, eps = 1e-9) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} is not ≈ ${expected}`);

test('clamp bounds a value to [lo, hi], default [0, 1]', () => {
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(2), 1);
  assert.equal(clamp(0.4), 0.4);
  assert.equal(clamp(5, 0, 10), 5);
});

test('smoothstep is 0 at 0, 0.5 at 0.5, 1 at 1, and clamps outside [0, 1]', () => {
  assert.equal(smoothstep(0), 0);
  near(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);
  assert.equal(smoothstep(-3), 0);
  assert.equal(smoothstep(3), 1);
});

test('lerp interpolates linearly', () => {
  assert.equal(lerp(2, 4, 0), 2);
  assert.equal(lerp(2, 4, 1), 4);
  assert.equal(lerp(2, 4, 0.5), 3);
});

test('sceneFrame before entering: zoomed into the detail, dark, text hidden, not settled', () => {
  const f = sceneFrame(0, 1.5);
  assert.equal(f.scale, 1.5);
  near(f.light, 0.08);
  assert.equal(f.textT, 0);
  assert.equal(f.settled, false);
});

test('sceneFrame at the centre of its journey: whole, lit, revealed, settled, no offsets', () => {
  const f = sceneFrame(0.5, 1.5);
  assert.equal(f.scale, 1);
  assert.equal(f.light, 1);
  assert.equal(f.textT, 1);
  assert.equal(f.settled, true);
  assert.equal(f.farVh, 0);
  assert.equal(f.nearVh, 0);
  assert.equal(f.driftVh, 0);
});

test('sceneFrame partway in: still zooming and not settled', () => {
  const f = sceneFrame(0.2, 1.5);
  assert.ok(f.scale > 1 && f.scale < 1.5, `scale ${f.scale}`);
  assert.equal(f.settled, false);
});

test('sceneFrame while leaving: whole but dimmed and no longer settled', () => {
  const f = sceneFrame(0.95, 1.5);
  assert.equal(f.scale, 1);
  assert.ok(f.light < 0.6, `light ${f.light}`);
  assert.equal(f.settled, false);
});

test('sceneFrame parallax offsets: far layer lags, text leads, painting drifts', () => {
  const f = sceneFrame(1, 1);
  assert.equal(f.farVh, 40);
  assert.equal(f.nearVh, -10);
  assert.equal(f.driftVh, 5);
});

test('REST_FRAME is the reduced-motion state', () => {
  assert.deepEqual(REST_FRAME, { scale: 1, light: 1, textT: 1, farVh: 0, nearVh: 0, driftVh: 0, settled: true });
});

test('heroFrame lifts and fades the hero as the first viewport scrolls away', () => {
  assert.deepEqual(heroFrame(0), { liftVh: 0, opacity: 1 });
  const half = heroFrame(0.5);
  near(half.liftVh, -9);
  near(half.opacity, 0.35);
  assert.deepEqual(heroFrame(2), { liftVh: -18, opacity: 0 });
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test:unit`
Expected: FAIL, because the module `src/lib/motion-math.ts` cannot be found.

- [ ] **Step 3: Implement**

`src/lib/motion-math.ts`:
```ts
export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));

export const smoothstep = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface SceneFrame {
  scale: number;
  light: number;
  textT: number;
  farVh: number;
  nearVh: number;
  driftVh: number;
  settled: boolean;
}

export const REST_FRAME: SceneFrame = {
  scale: 1,
  light: 1,
  textT: 1,
  farVh: 0,
  nearVh: 0,
  driftVh: 0,
  settled: true,
};

/**
 * v is the painting frame's journey through the viewport:
 * 0 = its top edge is entering at the bottom; 1 = its bottom edge is leaving at the top.
 * zoom is the starting scale of the detail-to-whole reveal.
 */
export function sceneFrame(v: number, zoom: number): SceneFrame {
  const enter = smoothstep((v - 0.03) / 0.42);
  const dim = smoothstep((v - 0.74) / 0.24);
  return {
    scale: lerp(zoom, 1, enter),
    light: clamp(0.08 + 0.92 * enter - 0.55 * dim),
    textT: smoothstep((v - 0.1) / 0.32),
    farVh: (v - 0.5) * 80,
    nearVh: (0.5 - v) * 20,
    driftVh: (v - 0.5) * 10,
    settled: enter > 0.97 && dim < 0.3,
  };
}

/** progress = scrollY / viewport height. */
export function heroFrame(progress: number): { liftVh: number; opacity: number } {
  const p = clamp(progress);
  return { liftVh: 0 - 18 * p, opacity: clamp(1 - 1.3 * p) };
}
```
(`0 - 18 * p` and `(0.5 - v) * 20` avoid `-0`, which `assert.equal` treats as different from `0`.)

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test:unit`
Expected: `pass 10`, `fail 0`.

- [ ] **Step 5: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both succeed.

- [ ] **Step 6: Checkpoint (no commit)**

Stop and report the changes. The owner commits (suggested: `feat: scroll choreography maths`).

---

### Task 3: Ambient wall colour (pure, TDD)

**Files:**
- Create: `src/lib/wall.ts`
- Test: `tests/unit/wall.test.ts`

**Interfaces:**
- Consumes: `clamp`, `lerp`, `smoothstep` from `src/lib/motion-math.ts`.
- Produces:
  - ``type Hex = `#${string}` ``
  - `interface WallStop { y: number; color: Hex }`
  - `hexToRgb(hex: Hex): [number, number, number]`
  - `mixColor(a: Hex, b: Hex, t: number): string` (returns `rgb(r g b)`)
  - `wallAt(y: number, stops: readonly WallStop[]): string`

- [ ] **Step 1: Write the failing tests**

`tests/unit/wall.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToRgb, mixColor, wallAt, type WallStop } from '../../src/lib/wall.ts';

test('hexToRgb parses #rrggbb in either case', () => {
  assert.deepEqual(hexToRgb('#ff8000'), [255, 128, 0]);
  assert.deepEqual(hexToRgb('#1B261E'), [27, 38, 30]);
});

test('hexToRgb rejects malformed colours', () => {
  assert.throws(() => hexToRgb('#fff'), /Invalid hex colour/);
});

test('mixColor blends each channel, rounds, and clamps t', () => {
  assert.equal(mixColor('#000000', '#ffffff', 0.5), 'rgb(128 128 128)');
  assert.equal(mixColor('#000000', '#ffffff', 0), 'rgb(0 0 0)');
  assert.equal(mixColor('#000000', '#ffffff', 2), 'rgb(255 255 255)');
});

const stops: WallStop[] = [
  { y: 100, color: '#000000' },
  { y: 300, color: '#ffffff' },
  { y: 500, color: '#ff0000' },
];

test('wallAt holds the first colour before the first stop', () => {
  assert.equal(wallAt(0, stops), 'rgb(0 0 0)');
});

test('wallAt holds the last colour after the last stop', () => {
  assert.equal(wallAt(900, stops), 'rgb(255 0 0)');
});

test('wallAt eases between the two stops that bracket y', () => {
  assert.equal(wallAt(200, stops), 'rgb(128 128 128)');
  assert.equal(wallAt(300, stops), 'rgb(255 255 255)');
  assert.equal(wallAt(400, stops), 'rgb(255 128 128)');
});

test('wallAt tolerates coincident stops', () => {
  const same: WallStop[] = [{ y: 100, color: '#000000' }, { y: 100, color: '#ffffff' }];
  assert.equal(wallAt(100, same), 'rgb(0 0 0)');
});

test('wallAt requires at least one stop', () => {
  assert.throws(() => wallAt(0, []), /at least one stop/);
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npm run test:unit`
Expected: FAIL, because `src/lib/wall.ts` cannot be found. (The motion-math tests still pass.)

- [ ] **Step 3: Implement**

`src/lib/wall.ts`:
```ts
import { clamp, lerp, smoothstep } from './motion-math.ts';

export type Hex = `#${string}`;

export interface WallStop {
  y: number;
  color: Hex;
}

export function hexToRgb(hex: Hex): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Invalid hex colour: ${hex}`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixColor(a: Hex, b: Hex, t: number): string {
  const from = hexToRgb(a);
  const to = hexToRgb(b);
  const k = clamp(t);
  return `rgb(${from.map((v, i) => Math.round(lerp(v, to[i], k))).join(' ')})`;
}

/** Colour of the wall at document position y, eased between the stops that bracket it. */
export function wallAt(y: number, stops: readonly WallStop[]): string {
  if (stops.length === 0) throw new Error('wallAt needs at least one stop');
  const first = stops[0];
  if (y <= first.y) return mixColor(first.color, first.color, 0);
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1];
    const b = stops[i];
    if (y <= b.y) {
      const span = b.y - a.y;
      return mixColor(a.color, b.color, span > 0 ? smoothstep((y - a.y) / span) : 1);
    }
  }
  const last = stops[stops.length - 1];
  return mixColor(last.color, last.color, 0);
}
```

- [ ] **Step 4: Run and confirm pass**

Run: `npm run test:unit`
Expected: `fail 0` (18 tests in total).

- [ ] **Step 5: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both succeed.

- [ ] **Step 6: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: ambient wall colour interpolation`).

---

### Task 4: Work URL helpers (pure, TDD)

**Files:**
- Create: `src/lib/work-url.ts`
- Test: `tests/unit/work-url.test.ts`

**Interfaces:**
- Produces:
  - `interface WorkLocation { work: string | null; part: string | null }`
  - `readWorkLocation(search: string): WorkLocation`
  - `hrefWithWork(href: string, work: string, part?: string): string`
  - `hrefWithoutWork(href: string): string`

- [ ] **Step 1: Write the failing tests**

`tests/unit/work-url.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hrefWithWork, hrefWithoutWork, readWorkLocation } from '../../src/lib/work-url.ts';

test('readWorkLocation reads work and part from a query string', () => {
  assert.deepEqual(readWorkLocation('?work=art-critique&part=audio'), { work: 'art-critique', part: 'audio' });
  assert.deepEqual(readWorkLocation(''), { work: null, part: null });
});

test('hrefWithWork adds work while keeping other params and the hash', () => {
  assert.equal(hrefWithWork('https://x.test/?mode=a#ars', 'dear-venus'), 'https://x.test/?mode=a&work=dear-venus#ars');
});

test('hrefWithWork sets a part, or clears a stale one', () => {
  assert.equal(hrefWithWork('https://x.test/', 'art-critique', 'audio'), 'https://x.test/?work=art-critique&part=audio');
  assert.equal(hrefWithWork('https://x.test/?work=a&part=b', 'c'), 'https://x.test/?work=c');
});

test('hrefWithoutWork strips work and part and leaves a clean URL', () => {
  assert.equal(hrefWithoutWork('https://x.test/?work=a&part=b'), 'https://x.test/');
  assert.equal(hrefWithoutWork('https://x.test/?mode=a&work=b#x'), 'https://x.test/?mode=a#x');
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npm run test:unit`
Expected: FAIL, because `src/lib/work-url.ts` cannot be found.

- [ ] **Step 3: Implement**

`src/lib/work-url.ts`:
```ts
export interface WorkLocation {
  work: string | null;
  part: string | null;
}

export function readWorkLocation(search: string): WorkLocation {
  const params = new URLSearchParams(search);
  return { work: params.get('work'), part: params.get('part') };
}

export function hrefWithWork(href: string, work: string, part?: string): string {
  const url = new URL(href);
  url.searchParams.set('work', work);
  if (part) url.searchParams.set('part', part);
  else url.searchParams.delete('part');
  return url.toString();
}

export function hrefWithoutWork(href: string): string {
  const url = new URL(href);
  url.searchParams.delete('work');
  url.searchParams.delete('part');
  return url.toString();
}
```

- [ ] **Step 4: Run and confirm pass**

Run: `npm run test:unit`
Expected: `fail 0` (22 tests).

- [ ] **Step 5: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both succeed.

- [ ] **Step 6: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: work URL helpers`).

---

### Task 5: Served media assets

**Files:**
- Create: `public/art/pleading.jpg`, `public/art/apollo-daphne.jpg`, `public/art/thisbe.jpg`, `public/art/mosaic-pavement.jpg`, `public/art/mosaic-panel.jpg`
- Create: `public/media/audio-guide.m4a`, `public/media/investigation-board.jpg`, `public/media/babylonian-chronicle-and-board.pdf`
- Read only (never modify): `src/content/assets/**`

**Interfaces:**
- Produces: the relative asset paths used by Task 6, which are `art/pleading.jpg`, `art/apollo-daphne.jpg`, `art/thisbe.jpg`, `art/mosaic-pavement.jpg`, `art/mosaic-panel.jpg`, `media/audio-guide.m4a`, `media/investigation-board.jpg` and `media/babylonian-chronicle-and-board.pdf`.

- [ ] **Step 1: Download the three public-domain paintings from Wikimedia Commons**

Run:
```bash
mkdir -p public/art public/media
curl -sSL -A "ovidius-build/0.1" -o public/art/pleading.jpg "https://upload.wikimedia.org/wikipedia/commons/5/5e/Lawrence_Alma-Tadema_%281836-1912%29_-_Pleading_-_638_-_Guildhall_Art_Gallery.jpg"
curl -sSL -A "ovidius-build/0.1" -o public/art/apollo-daphne.jpg "https://upload.wikimedia.org/wikipedia/commons/0/04/Apollo_and_Daphne_waterhouse.jpg"
curl -sSL -A "ovidius-build/0.1" -o public/art/thisbe.jpg "https://upload.wikimedia.org/wikipedia/commons/9/9c/John_William_Waterhouse_-_Thisbe%2C_1909.jpg"
sips -s formatOptions 80 public/art/thisbe.jpg --out public/art/thisbe.jpg
```
Expected: three JPEG files, with no HTML error pages (check with `file public/art/*.jpg`).
If a URL returns an error page, download the same file through `https://commons.wikimedia.org/wiki/Special:FilePath/<File name>` (it redirects to the original), using the file names from the Commons URLs in Task 6's `sources.ts`. If an original's long side exceeds 3000px, downscale it with `sips -Z 3000`.

- [ ] **Step 2: The Princeton mosaic (public domain, courtesy Princeton University Art Museum) and its figured-panel detail**

Run:
```bash
cp src/content/assets/daphne-critique/mosaic-princeton-y1965-219-max.jpg public/art/mosaic-pavement.jpg
sips -c 495 460 --cropOffset 105 740 public/art/mosaic-pavement.jpg --out public/art/mosaic-panel.jpg
```

- [ ] **Step 3: The recording, the investigation board image, and the original PDF**

Run:
```bash
cp src/content/assets/daphne-critique/audio-guide.m4a public/media/audio-guide.m4a
pdftoppm -f 1 -l 1 -r 150 -jpeg -jpegopt quality=85 -singlefile src/content/assets/thisbe-investigation/article-and-investigation-board.pdf public/media/investigation-board
cp src/content/assets/thisbe-investigation/article-and-investigation-board.pdf public/media/babylonian-chronicle-and-board.pdf
```

- [ ] **Step 4: Verify the dimensions**

Run: `sips -g pixelWidth -g pixelHeight public/art/*.jpg public/media/investigation-board.jpg`
Expected:

| File | Size (px) |
|---|---|
| `apollo-daphne.jpg` | 937 × 1219 |
| `mosaic-panel.jpg` | 460 × 495 |
| `mosaic-pavement.jpg` | 2000 × 678 |
| `pleading.jpg` | 1000 × 618 |
| `thisbe.jpg` | 1692 × 3000 |
| `investigation-board.jpg` | 2000 × 1125 |

The three paintings may differ from these sizes: the originals' resolution is not fixed. **Record the measured sizes in your report.** Task 6 copies them into `scenes.ts`, so the aspect ratios match the files exactly. The mosaic and board sizes must match exactly.

Open `public/art/mosaic-panel.jpg` and confirm it shows the square figured panel (Daphne and Apollo) with a thin strip of border.

- [ ] **Step 5: Checkpoint (no commit)**

Stop and report the new binary files. The owner commits (suggested: `chore: add served art and media assets`). The owner decides whether large binaries belong in git.

---

### Task 6: Content registry, Markdown bodies and the integrity test

**Files:**
- Create: `src/content/types.ts`, `src/content/allocation.ts`, `src/content/sources.ts`, `src/content/works.ts`, `src/content/scenes.ts`, `src/content/bodies.ts`
- Create: `src/content/works/*.md` (13 files, listed in Step 5)
- Test: `tests/unit/content-integrity.test.ts`

**Interfaces:**
- Consumes: ``Hex`` from `src/lib/wall.ts`; the asset paths from Task 5.
- Produces:
  - Types `SceneId`, `AcademicKind`, `WorkCategory`, `WorkStatus`, `SourceGroup`, `SourceStatus`, `Numeral`, `Source`, `Block`, `WorkPart`, `Work`, `Hotspot`, `Painting`, `Scene`.
  - `academicAllocation: Record<SceneId, AcademicKind>`, `sceneTextFor(scene: SceneId): string`, `sceneForAcademic(kind: AcademicKind): SceneId`.
  - `sources: Source[]`, `sourceById: Map<string, Source>`.
  - `works: Work[]`, `workById: Map<string, Work>`, `hasWork(id: string): boolean`, `getWork(id: string): Work`.
  - `HERO_WALL: Hex`, `scenes: Scene[]`, `sceneForWork(workId: string): Scene | undefined`.
  - `bodyText(name: string): string` (browser only).

- [ ] **Step 1: Write the failing integrity test**

`tests/unit/content-integrity.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { academicAllocation } from '../../src/content/allocation.ts';
import { scenes } from '../../src/content/scenes.ts';
import { sourceById, sources } from '../../src/content/sources.ts';
import { workById, works } from '../../src/content/works.ts';

const root = process.cwd();
const servedFile = (relative: string) => join(root, 'public', relative);
const REQUIRED_WORKS = [
  'context-essay', 'literary-translation', 'rhetorical-analysis',
  'dear-venus', 'art-critique', 'babylonian-chronicle',
  'obituary', 'advertisement',
];

test('all eight rubric works exist exactly once', () => {
  assert.deepEqual(works.map((w) => w.id).sort(), [...REQUIRED_WORKS].sort());
});

test('each academic kind is allocated to exactly one scene (three different texts)', () => {
  const kinds = Object.values(academicAllocation);
  assert.equal(kinds.length, 3);
  assert.equal(new Set(kinds).size, 3);
});

test('three scenes in order I, II, III, each with two hotspots on the image plane', () => {
  assert.deepEqual(scenes.map((s) => s.numeral), ['I', 'II', 'III']);
  for (const scene of scenes) {
    assert.equal(scene.hotspots.length, 2, scene.id);
    for (const h of scene.hotspots) {
      assert.ok(h.x >= 0 && h.x <= 1 && h.y >= 0 && h.y <= 1, `${scene.id} ${h.numeral} is off the plane`);
      assert.ok(workById.has(h.work), `${scene.id} ${h.numeral} → unknown work ${h.work}`);
    }
  }
});

test('every academic work is reachable from the scene it is allocated to', () => {
  for (const scene of scenes) {
    assert.ok(scene.hotspots.some((h) => h.work === academicAllocation[scene.id]), scene.id);
  }
});

test('asset paths are relative', () => {
  const paths = [
    ...scenes.map((s) => s.painting.src),
    ...works.flatMap((w) => w.blocks.flatMap((b) =>
      b.type === 'figure' || b.type === 'audio' ? [b.src] : b.type === 'download' ? [b.href] : [])),
  ];
  for (const p of paths) assert.ok(!p.startsWith('/'), `${p} must not start with /`);
});

test('every served asset exists in public/', () => {
  for (const scene of scenes) assert.ok(existsSync(servedFile(scene.painting.src)), scene.painting.src);
  for (const work of works) {
    for (const block of work.blocks) {
      const path = block.type === 'figure' || block.type === 'audio' ? block.src : block.type === 'download' ? block.href : null;
      if (path !== null) assert.ok(existsSync(servedFile(path)), `${work.id}: ${path}`);
    }
  }
});

test('every markdown body file exists', () => {
  for (const work of works) {
    for (const block of work.blocks) {
      if (block.type === 'markdown') {
        assert.ok(existsSync(join(root, 'src/content/works', `${block.body}.md`)), `${work.id}: ${block.body}.md`);
      }
    }
  }
});

test('every source reference resolves and source ids are unique', () => {
  const refs = [
    ...scenes.map((s) => s.painting.sourceId),
    ...works.flatMap((w) => [...w.sourceIds, ...w.blocks.flatMap((b) => (b.type === 'figure' ? b.sourceIds : []))]),
  ];
  for (const id of refs) assert.ok(sourceById.has(id), `unknown source ${id}`);
  assert.equal(new Set(sources.map((s) => s.id)).size, sources.length);
});

test('every declared part has a block with that partId', () => {
  for (const work of works) {
    for (const part of work.parts) {
      assert.ok(work.blocks.some((b) => b.partId === part.id), `${work.id}#${part.id}`);
    }
  }
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npm run test:unit`
Expected: FAIL, because `src/content/allocation.ts` cannot be found.

- [ ] **Step 3: Types and allocation**

`src/content/types.ts`:
```ts
import type { Hex } from '../lib/wall.ts';

export type SceneId = 'ars-amatoria' | 'apollo-daphne' | 'pyramus-thisbe';
export type AcademicKind = 'context-essay' | 'literary-translation' | 'rhetorical-analysis';
export type WorkCategory = 'academic' | 'previous' | 'creative';
export type WorkStatus = 'placeholder' | 'ready';
export type SourceGroup = 'texts' | 'artworks' | 'research' | 'media';
export type SourceStatus = 'verified' | 'needs-verification' | 'needs-info';
export type Numeral = 'I' | 'II' | 'III';

export interface Source {
  id: string;
  group: SourceGroup;
  /** MLA entry. *asterisks* mark italics; nothing else is parsed. */
  mla: string;
  url?: string;
  status: SourceStatus;
}

export type Block =
  | { type: 'markdown'; body: string; partId?: string; verse?: boolean }
  | { type: 'figure'; src: string; alt: string; caption: string; sourceIds: string[]; partId?: string }
  | { type: 'audio'; src: string; title: string; duration: string; partId?: string }
  | { type: 'download'; href: string; label: string; partId?: string };

export interface WorkPart {
  id: string;
  label: string;
}

export interface Work {
  id: string;
  title: string;
  category: WorkCategory;
  kind: string;
  text: string;
  status: WorkStatus;
  blocks: Block[];
  sourceIds: string[];
  parts: WorkPart[];
}

export interface Hotspot {
  numeral: 'I' | 'II';
  object: string;
  x: number;
  y: number;
  work: string;
}

export interface Painting {
  src: string;
  width: number;
  height: number;
  alt: string;
  artist: string;
  title: string;
  date: string;
  collection: string;
  sourceId: string;
}

export interface Scene {
  id: SceneId;
  numeral: Numeral;
  title: string;
  tagline: string;
  kicker: string;
  farWord: string;
  wall: Hex;
  text: string;
  intro: string;
  epigraph: string | null;
  painting: Painting;
  zoom: number;
  origin: { x: number; y: number };
  flip: boolean;
  hotspots: [Hotspot, Hotspot];
}
```

`src/content/allocation.ts`:
```ts
import type { AcademicKind, SceneId } from './types.ts';

/**
 * Which academic work belongs to which text. Each kind must appear exactly once
 * (the assignment requires three different texts). Swap values to reallocate.
 */
export const academicAllocation: Record<SceneId, AcademicKind> = {
  'ars-amatoria': 'context-essay',
  'apollo-daphne': 'literary-translation',
  'pyramus-thisbe': 'rhetorical-analysis',
};

const SCENE_TEXT: Record<SceneId, string> = {
  'ars-amatoria': 'Ars Amatoria',
  'apollo-daphne': 'Metamorphoses I',
  'pyramus-thisbe': 'Metamorphoses IV',
};

export function sceneTextFor(scene: SceneId): string {
  return SCENE_TEXT[scene];
}

export function sceneForAcademic(kind: AcademicKind): SceneId {
  const scene = (Object.keys(academicAllocation) as SceneId[]).find((s) => academicAllocation[s] === kind);
  if (scene === undefined) throw new Error(`Academic work ${kind} is not allocated to a scene`);
  return scene;
}
```

- [ ] **Step 4: Sources, works, scenes, bodies**

`src/content/sources.ts`:
```ts
import type { Source } from './types.ts';

export const sources: Source[] = [
  {
    id: 'ovid-latin-text',
    group: 'texts',
    status: 'needs-info',
    mla: '[PLACEHOLDER] Ovid. Edition of the *Ars Amatoria* and *Metamorphoses* used in class: editor, title, publisher, year.',
  },
  {
    id: 'princeton-mosaic',
    group: 'artworks',
    status: 'verified',
    url: 'https://artmuseum.princeton.edu/art/collections/objects/29457',
    mla: '"Mosaic Pavement Depicting Apollo Trying to Assault Daphne." Late 3rd century CE, stone, Princeton University Art Museum, https://artmuseum.princeton.edu/art/collections/objects/29457. Accessed 20 Oct. 2026.',
  },
  {
    id: 'alma-tadema-pleading',
    group: 'artworks',
    status: 'needs-verification',
    url: 'https://commons.wikimedia.org/wiki/File:Lawrence_Alma-Tadema_(1836-1912)_-_Pleading_-_638_-_Guildhall_Art_Gallery.jpg',
    mla: 'Alma-Tadema, Lawrence. *Pleading*. 1876, Guildhall Art Gallery, London. *Wikimedia Commons*, commons.wikimedia.org/wiki/File:Lawrence_Alma-Tadema_(1836-1912)_-_Pleading_-_638_-_Guildhall_Art_Gallery.jpg. Accessed 3 Dec. 2026.',
  },
  {
    id: 'waterhouse-apollo-daphne',
    group: 'artworks',
    status: 'needs-verification',
    url: 'https://commons.wikimedia.org/wiki/File:Apollo_and_Daphne_waterhouse.jpg',
    mla: 'Waterhouse, John William. *Apollo and Daphne*. 1908, private collection. *Wikimedia Commons*, commons.wikimedia.org/wiki/File:Apollo_and_Daphne_waterhouse.jpg. Accessed 3 Dec. 2026.',
  },
  {
    id: 'waterhouse-thisbe',
    group: 'artworks',
    status: 'needs-verification',
    url: 'https://commons.wikimedia.org/wiki/File:John_William_Waterhouse_-_Thisbe,_1909.jpg',
    mla: 'Waterhouse, John William. *Thisbe*. 1909, private collection. *Wikimedia Commons*, commons.wikimedia.org/wiki/File:John_William_Waterhouse_-_Thisbe,_1909.jpg. Accessed 3 Dec. 2026.',
  },
  {
    id: 'board-veil-image',
    group: 'media',
    status: 'needs-info',
    mla: '[PLACEHOLDER] Source of the veil engraving used on the investigation board.',
  },
  {
    id: 'board-tracks-image',
    group: 'media',
    status: 'needs-info',
    mla: '[PLACEHOLDER] Source of the animal-tracks photograph used on the investigation board.',
  },
];

export const sourceById = new Map(sources.map((s) => [s.id, s]));
```

`src/content/works.ts`:
```ts
import { sceneForAcademic, sceneTextFor } from './allocation.ts';
import type { AcademicKind, Work } from './types.ts';

const ACADEMIC: Record<AcademicKind, { title: string; kind: string; verse: boolean }> = {
  'context-essay': { title: 'Context Essay', kind: 'Context essay', verse: false },
  'literary-translation': { title: 'Literary Translation', kind: 'Literary translation', verse: true },
  'rhetorical-analysis': { title: 'Rhetorical Analysis Essay', kind: 'Rhetorical analysis', verse: false },
};

function academicWork(id: AcademicKind): Work {
  const meta = ACADEMIC[id];
  return {
    id,
    title: meta.title,
    category: 'academic',
    kind: meta.kind,
    text: sceneTextFor(sceneForAcademic(id)),
    status: 'placeholder',
    blocks: [{ type: 'markdown', body: id, verse: meta.verse }],
    sourceIds: ['ovid-latin-text'],
    parts: [],
  };
}

export const works: Work[] = [
  academicWork('context-essay'),
  academicWork('literary-translation'),
  academicWork('rhetorical-analysis'),
  {
    id: 'dear-venus',
    title: 'Dear Venus',
    category: 'previous',
    kind: 'Advice column · The Roman Daily',
    text: 'Ars Amatoria',
    status: 'ready',
    blocks: [{ type: 'markdown', body: 'dear-venus' }],
    sourceIds: ['ovid-latin-text'],
    parts: [],
  },
  {
    id: 'art-critique',
    title: 'Art Critique & Audio Guide',
    category: 'previous',
    kind: 'Art critique article and audio guide',
    text: 'Metamorphoses I',
    status: 'ready',
    blocks: [
      {
        type: 'figure',
        src: 'art/mosaic-pavement.jpg',
        alt: 'A long Roman floor mosaic: two panels of zigzag patterns flank a central square in which Daphne, with plants sprouting at her feet, flees from a haloed Apollo who reaches toward her.',
        caption: 'Roman, *Mosaic pavement depicting Apollo trying to assault Daphne*, late 3rd century CE. Stone, 190 × 592 cm. From the House of the Menander, Daphne (Antioch). Princeton University Art Museum, y1965-219. Image courtesy of the Princeton University Art Museum.',
        sourceIds: ['princeton-mosaic'],
      },
      {
        type: 'figure',
        src: 'art/mosaic-panel.jpg',
        alt: 'Detail of the central panel: Daphne turns away in fear with laurel shoots rising around her legs, while Apollo, crowned and haloed, reaches out his hand.',
        caption: 'Detail of the figured panel (107 × 105 cm). Image courtesy of the Princeton University Art Museum.',
        sourceIds: ['princeton-mosaic'],
      },
      { type: 'markdown', body: 'art-critique-article', partId: 'article' },
      { type: 'audio', src: 'media/audio-guide.m4a', title: 'Audio guide', duration: '2:34', partId: 'audio' },
      { type: 'markdown', body: 'art-critique-audio-script' },
    ],
    sourceIds: ['princeton-mosaic', 'ovid-latin-text'],
    parts: [
      { id: 'article', label: 'Article' },
      { id: 'audio', label: 'Audio guide' },
    ],
  },
  {
    id: 'babylonian-chronicle',
    title: 'The Babylonian Chronicle',
    category: 'previous',
    kind: 'Investigative article and investigation board',
    text: 'Metamorphoses IV',
    status: 'ready',
    blocks: [
      { type: 'markdown', body: 'babylonian-chronicle', partId: 'article' },
      {
        type: 'figure',
        src: 'media/investigation-board.jpg',
        alt: 'Investigation board titled "Investigation Board: Pyramus & Thisbe in Babylon, Ninus’ Tomb", with panels for the timeline, physical evidence, witness statements, possible theories and a final conclusion. The full text follows.',
        caption: 'Investigation board (previous project). Its text is transcribed below.',
        sourceIds: ['board-veil-image', 'board-tracks-image'],
        partId: 'board',
      },
      { type: 'markdown', body: 'investigation-board-text' },
      { type: 'download', href: 'media/babylonian-chronicle-and-board.pdf', label: 'Download the original article and board (PDF)' },
    ],
    sourceIds: ['board-veil-image', 'board-tracks-image', 'ovid-latin-text'],
    parts: [
      { id: 'article', label: 'Article' },
      { id: 'board', label: 'Investigation board' },
    ],
  },
  {
    id: 'obituary',
    title: 'Obituary',
    category: 'creative',
    kind: 'Creative addition · obituary',
    text: 'Ovid',
    status: 'placeholder',
    blocks: [{ type: 'markdown', body: 'obituary' }],
    sourceIds: [],
    parts: [],
  },
  {
    id: 'advertisement',
    title: 'Advertisement',
    category: 'creative',
    kind: 'Creative addition · advertisement',
    text: 'Ovid',
    status: 'placeholder',
    blocks: [{ type: 'markdown', body: 'advertisement' }],
    sourceIds: [],
    parts: [],
  },
];

export const workById = new Map(works.map((w) => [w.id, w]));

export function hasWork(id: string): boolean {
  return workById.has(id);
}

export function getWork(id: string): Work {
  const work = workById.get(id);
  if (work === undefined) throw new Error(`Unknown work: ${id}`);
  return work;
}
```

`src/content/scenes.ts`:
```ts
import type { Hex } from '../lib/wall.ts';
import { academicAllocation, sceneTextFor } from './allocation.ts';
import type { Scene } from './types.ts';

export const HERO_WALL: Hex = '#2f281e';

/** Hotspot objects and coordinates are provisional until the essays exist (spec §5.1). */
export const scenes: Scene[] = [
  {
    id: 'ars-amatoria',
    numeral: 'I',
    title: 'Ars Amatoria',
    tagline: 'Love as an art',
    kicker: 'MERIDIES',
    farWord: 'AMOR',
    wall: '#3a3024',
    text: sceneTextFor('ars-amatoria'),
    intro: '[PLACEHOLDER] Two or three sentences introducing the Ars Amatoria, in the student’s voice.',
    epigraph: null,
    painting: {
      src: 'art/pleading.jpg',
      width: 1000,
      height: 618,
      alt: 'A young woman in pale robes sits on a sunlit marble bench by the sea, chin in her hand and flowers in her lap; a man in a blue head-cloth reclines along the bench and reaches toward her.',
      artist: 'Lawrence Alma-Tadema',
      title: 'Pleading',
      date: '1876',
      collection: 'Guildhall Art Gallery, London',
      sourceId: 'alma-tadema-pleading',
    },
    zoom: 1.3,
    origin: { x: 0.27, y: 0.45 },
    flip: false,
    hotspots: [
      { numeral: 'I', object: 'The pleading hand', x: 0.28, y: 0.64, work: 'dear-venus' },
      { numeral: 'II', object: 'The fallen rose', x: 0.055, y: 0.665, work: academicAllocation['ars-amatoria'] },
    ],
  },
  {
    id: 'apollo-daphne',
    numeral: 'II',
    title: 'Apollo & Daphne',
    tagline: 'Love as a force',
    kicker: 'VESPER',
    farWord: 'FUGA',
    wall: '#1b261e',
    text: sceneTextFor('apollo-daphne'),
    intro: '[PLACEHOLDER] Two or three sentences introducing Apollo and Daphne (Metamorphoses I), in the student’s voice.',
    epigraph: null,
    painting: {
      src: 'art/apollo-daphne.jpg',
      width: 937,
      height: 1219,
      alt: 'Apollo, in a rose-coloured cloak and carrying a lyre, reaches for Daphne, who turns away among laurel branches in a wooded landscape.',
      artist: 'John William Waterhouse',
      title: 'Apollo and Daphne',
      date: '1908',
      collection: 'Private collection',
      sourceId: 'waterhouse-apollo-daphne',
    },
    zoom: 1.35,
    origin: { x: 0.2, y: 0.12 },
    flip: true,
    hotspots: [
      { numeral: 'I', object: 'The laurel', x: 0.22, y: 0.1, work: 'art-critique' },
      { numeral: 'II', object: 'The lyre', x: 0.76, y: 0.5, work: academicAllocation['apollo-daphne'] },
    ],
  },
  {
    id: 'pyramus-thisbe',
    numeral: 'III',
    title: 'Pyramus & Thisbe',
    tagline: 'Love as a tragedy',
    kicker: 'NOX',
    farWord: 'RIMA',
    wall: '#140d12',
    text: sceneTextFor('pyramus-thisbe'),
    intro: '[PLACEHOLDER] Two or three sentences introducing Pyramus and Thisbe (Metamorphoses IV), in the student’s voice.',
    epigraph: null,
    painting: {
      src: 'art/thisbe.jpg',
      width: 1692,
      height: 3000,
      alt: 'Thisbe, in a red patterned robe, leans against a pale tiled wall and presses her ear to a thin crack in it; a loom and an open doorway are behind her.',
      artist: 'John William Waterhouse',
      title: 'Thisbe',
      date: '1909',
      collection: 'Private collection',
      sourceId: 'waterhouse-thisbe',
    },
    zoom: 2,
    origin: { x: 0.86, y: 0.14 },
    flip: false,
    hotspots: [
      { numeral: 'I', object: 'The crack in the wall', x: 0.855, y: 0.2, work: academicAllocation['pyramus-thisbe'] },
      { numeral: 'II', object: 'The ball of thread', x: 0.6, y: 0.765, work: 'babylonian-chronicle' },
    ],
  },
];

export function sceneForWork(workId: string): Scene | undefined {
  return scenes.find((scene) => scene.hotspots.some((h) => h.work === workId));
}
```

`src/content/bodies.ts` (browser only; uses Vite):
```ts
const files = import.meta.glob<string>('./works/*.md', { query: '?raw', import: 'default', eager: true });

export function bodyText(name: string): string {
  const text = files[`./works/${name}.md`];
  if (text === undefined) throw new Error(`Missing work body: ${name}.md`);
  return text;
}
```

**Painting sizes:** the `width` and `height` of each painting in `scenes.ts` must equal the pixel sizes measured in Task 5, Step 4. The values above are the expected ones; if Task 5 measured different sizes, use the measured ones.

- [ ] **Step 5: Markdown bodies**

Create these 13 files in `src/content/works/`. The student texts are **verbatim** from the PDFs in `src/content/assets/**`; keep their wording, spelling and punctuation. After creating them, open each source PDF beside its Markdown file and confirm the paragraph breaks match (Step 6).

`dear-venus.md`:
```markdown
## The Roman Daily

### 1. Letter to Venus

Dear Venus,

I am a young Roman living near the Forum, and there is a girl named Julia whom I would very much like to know better. I would like to seek romantic advice from you, since you are the goddess of love. Society tells me that I should probably be starting a family soon, but I have no experience in how to do so. We live in different parts of Rome, so it is hard to be able to see her. It is also hard for me to catch her attention since we live so far away from each other. Aside from that, I also have no means of transportation, or excuse, to visit her from so far away. I am worried that any move may come off as hesitant or awkward. Thus I would like to seek your advice on these matters in hopes that you can enlighten me and swiftly resolve this dilemma.

Ex animo,  
Lucius Caecilius Iucundus

### 2. Venus’ Response

**Ask Venus**  
*By Venus, goddess of love*

Do you need romantic help? Perhaps you’re trying to get the girl of your dreams? Well here are all of your burning questions answered by none other than the goddess of love herself, Venus.

So the other day I received a letter from a young man by the name of Lucius Caecilius Iucundus. He sought out advice on how to approach this girl that he is separated oh-so-far away from. To this I will answer: the Circus Maximus is a great place to meet and garner the attention of others. For one, the packed seating allows for close seating to your lover, not an awkward encounter; in fact many others do so as well (139). Thus, do not be afraid to approach your lover and sit next to them. And also the commute to the Circus Maximus is much less bothersome than a commute across the city. Another piece of advice is to not be hesitant to praise her hair or hands; after all, all women believe that there will be the one that suits them (621, 623-624). This will help you obtain her best impression. With these two pieces of advice, I wish you the best of luck

Venus
```

`art-critique-article.md`:
```markdown
## Art Critique

This mosaic has an interesting back story. It was originally made in Antioch (which is modern-day Turkey), and we don’t know who the artist was. However, the mosaic was used to decorate the floor of the House of Menander, a wealthy Roman villa.

In the panel, Daphne is obviously running away from Apollo, with Apollo close behind, and his hand outstretched. Apollo also has a sort of holy crown above his head. Daphne has plants sprouting from her feet. Both Daphne and Apollo are clothed in this depiction, which is different from much of the other artworks.

One similarity between what Ovid says and this depiction is the difference in emotions between the two characters. As Ovid says, “Protinus alter amat, fugit altera nomen amantis” (474), which means “Immediately one loves; the other flees the name of the one loving.” The mosaic does this by how the characters are positioned, Apollo towards Daphne, and Daphne away from Apollo. Daphne also has a gesture of fright. Apollo’s outstretched hand also provides context towards his desire for Daphne.

However, one way that this mosaic deviates from what Ovid writes is in the following quote: “in frondem crines, in ramos brachia crescunt” (550), which means “her hairs grows into foliage, her arms grow into branches”. Yet the mosaic doesn’t necessarily follow this word for word; we can see plants sprouting from her feet, yet there is no depiction of her arms turning into branches (they’re still very much human), nor does it show Daphne’s hair turning into foliage/leaves. The artist also slightly leaves out the deal that Daphne has with her father, Peneus, as there is no depiction of water nor any sort of deal anywhere.

However, it does sort of capture a part about the roots, where Ovid writes, “pes modo tam velox pigris radicibus haeret” (551), which means “her foot recently so fast clings to still roots”. Of course, these plants aren’t necessarily roots, yet they do signify that there is some sort of transformation with her feet. Perhaps the artist was trying to accentuate the nature in which Daphne is no longer able to flee from Apollo.
```

`art-critique-audio-script.md`:
```markdown
## Audio guide script

Welcome to our exhibit on Daphne and Apollo! Today, we're looking at a Roman mosaic depicting the famous myth of Apollo’s pursuit of Daphne.

This mosaic dates back to the late third century AD and was originally created in Antioch, which is located in modern-day Turkey. Although the artist is unknown, we do know that this mosaic once decorated the floor of the House of Menander, a wealthy Roman villa. Today, it belongs to the Princeton University Art Museum.

Mosaics like this one were created by arranging small pieces of stone into these kinds of patterns. The border shows this geometric design. The fact that this mosaic decorated a wealthy Roman home also shows how popular this myth was in Roman culture.

Looking at the artwork, we can notice the two figures in the center. On the right, we see Apollo reaching his hand toward Daphne, who's trying to escape on the left. His outstretched arm and forward movement emphasize his determination to catch her.

If you look closely at Apollo's head, you’ll also notice a circular, halo-like shape surrounding it, which helps emphasize his divine status as a god. This tactic is also employed with many other works of art of the time period.

On Daphne, we can see her body is facing away from Apollo, while her gestures suggest fear and desperation. Obviously, this is the central conflict of the myth: Apollo desires Daphne, but Daphne wants nothing to do with him.

Another interesting detail is that both characters are wearing fairly elaborate clothing. This is a lot different from several other artistic depictions of the myth. The artist also uses the figures' gestures to show movement, making the scene feel more dynamic.

One particularly interesting detail is the vegetation growing around Daphne's feet. This represents the beginning of her transformation into a laurel tree. However, unlike Ovid's version of the myth, where Daphne's hair becomes leaves and her arms become branches, the artist keeps most of her body human. In reality, Ovid suggests that her feet should instead be turned into roots, as the text suggests.

This specific artist focuses on the chase itself, capturing both Apollo's determination and Daphne's fear.

---

“Mosaic Pavement Depicting Apollo Trying to Assault Daphne.” Late 3rd century CE, stone, Princeton University Art Museum, https://artmuseum.princeton.edu/art/collections/objects/29457. Accessed 20 Oct. 2026.
```

`babylonian-chronicle.md`:
```markdown
## The Babylonian Chronicle

Pyramus and Thisbe, two young people from Babylonia, were found dead beneath a mulberry tree near Ninus’ tomb. According to sources, they had planned to meet there. Although initial evidence seemed to suggest an animal attack, further investigation indicates that a misunderstanding, rather than direct contact with a wild animal, was what’s responsible.

Apparently, Pyramus and Thisbe had reportedly been maintaining a secret relationship despite their fathers’ opposition to their marriage. Since they lived in such proximity, they had been able to communicate through a small crack in their shared wall, allowing them to exchange messages without their parents’ knowledge (lines 55-80). A neighbor was quoted to say, “We knew the two were fond of each other, but nobody realized they had discovered a way to communicate through the wall.”

On the morning of their disappearance, the couple arranged to escape their homes at midnight and meet beneath a white mulberry tree near Ninus’ tomb, adjacent to a spring (lines 81-92). Thisbe arrived first but encountered a lioness that had recently killed cattle. She fled into a nearby cave, but in the process ended up dropping her veil, to which the lioness subsequently discovered and damaged the garment before returning to the forest (lines 93-104).

Pyramus arrived shortly afterward, and discovered the animal tracks and Thisbe’s bloodstained veil. Based on these findings, and having nothing else to go off of, he concluded that Thisbe must have been killed.

We interviewed a local wildlife expert, and they said this: “The presence of a bloodstained garment near animal tracks does not necessarily establish that its owner was attacked. The blood could have originated from the animal’s previous prey”

When Thisbe returned to the designated meeting place, she discovered Pyramus beneath the mulberry tree. The subsequent events resulted in both of their deaths (lines 128-166).

One thing that the crime scene experts picked up on was that mulberry tree’s previously white fruit turned into a dark purple color. Regardless, following the tragedy, both families arranged funeral ceremonies and placed the couple’s ashes in a single urn (lines 158-166). Thus it is concluded that no one was killed by the lioness.
```

`investigation-board-text.md` (a text alternative transcribed from the board):
```markdown
## Investigation board: text

**Investigation Board.** Pyramus & Thisbe in Babylon, Ninus’ Tomb

### Timeline

- **Morning.** The couple planned a secret midnight meeting
- **Midnight.** Thisbe fled from a lioness, leaving her veil behind
- **Shortly afterward.** Pyramus found tracks and the stained veil; he assumed the worst
- **Later that night.** Thisbe returned alive; both later died near the tree

### Physical evidence

- **Evidence 1: Veil.** Torn by the lioness. (93–104)
- **Evidence 2: Tracks.** Confirm animal presence, not an attack. (105–115)

### Witness statements

- **Witness 1: Neighbor.** “We knew the two were fond of each other”
- **Witness 2: Wildlife expert.** “The blood could have originated from the animal’s previous prey”

### Possible theories

- **Theory 1: Lioness attack.** Supports: Torn veil and animal tracks. Weakness: Thisbe escaped and returned alive.
- **Theory 2: Huge misunderstanding.** Supports: The veil and the order of events. Weakness: No independent eyewitness at the tomb.

### Final conclusion

**A huge misunderstanding.**

Thisbe escaped the lioness, but the stained veil misled Pyramus. Her return disproves the animal-attack theory. The couple’s deaths were not caused by the lioness.
```

`context-essay.md`:
```markdown
[PLACEHOLDER] The student's context essay (350–450 words) goes here. Write it in Google Docs, download it as Markdown (File → Download → Markdown), and paste it here exactly as submitted to MySMES, including its Works Cited. Then set the work's status to "ready" in src/content/works.ts.
```

`literary-translation.md`:
```markdown
[PLACEHOLDER] The student's literary translation (35–45 lines) goes here. Keep one line of the translation per line of text: line breaks are preserved. Paste it exactly as submitted to MySMES, then set the work's status to "ready" in src/content/works.ts.
```

`rhetorical-analysis.md`:
```markdown
[PLACEHOLDER] The student's rhetorical analysis essay (350–450 words, at least three Latin quotations) goes here, pasted exactly as submitted to MySMES with its Works Cited. Then set the work's status to "ready" in src/content/works.ts.
```

`obituary.md`:
```markdown
[PLACEHOLDER] The student's obituary (creative addition) goes here. Once it is written, set the work's status to "ready" and its text label in src/content/works.ts.
```

`advertisement.md`:
```markdown
[PLACEHOLDER] The student's advertisement (creative addition) goes here. If it is an image, save it in public/art/ and add a figure block (with alt text, caption and sources) before this text in src/content/works.ts.
```

- [ ] **Step 6: Proofread the verbatim texts against their PDFs**

Run each command and compare its output with the matching Markdown file. The words must be identical; only the headings and paragraph breaks are layout.
```bash
pdftotext -layout src/content/assets/dear-venus/dear-venus.pdf - | less
pdftotext -layout src/content/assets/daphne-critique/art-critique-article-and-audio-script.pdf - | less
pdftotext -layout -f 2 -l 2 src/content/assets/thisbe-investigation/article-and-investigation-board.pdf - | less
```
Compare the board against `public/media/investigation-board.jpg`. If any wording differs, the PDF wins: correct the Markdown.

- [ ] **Step 7: Run the tests and confirm they pass**

Run: `npm run test:unit`
Expected: `fail 0` (31 tests).

- [ ] **Step 8: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both succeed.

- [ ] **Step 9: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: typed content registry and work bodies`).

---

### Task 7: Release check script

**Files:**
- Create: `scripts/check-release.ts`

**Interfaces:**
- Consumes: `works`, `scenes`, `sources`.
- Produces: `npm run check:release`, which exits 1 and lists every problem, or exits 0 with "Release check passed."

- [ ] **Step 1: Implement**

`scripts/check-release.ts`:
```ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scenes } from '../src/content/scenes.ts';
import { sources } from '../src/content/sources.ts';
import { works } from '../src/content/works.ts';

const TOKEN = '[PLACEHOLDER]';
const problems: string[] = [];

for (const work of works) {
  if (work.status !== 'ready') problems.push(`work ${work.id}: status is "${work.status}"`);
  for (const block of work.blocks) {
    if (block.type !== 'markdown') continue;
    const text = readFileSync(join(process.cwd(), 'src/content/works', `${block.body}.md`), 'utf8');
    if (text.includes(TOKEN)) problems.push(`work ${work.id}: ${block.body}.md still contains ${TOKEN}`);
  }
}
for (const scene of scenes) {
  if (scene.intro.includes(TOKEN)) problems.push(`scene ${scene.id}: intro is a placeholder`);
}
for (const source of sources) {
  if (source.status !== 'verified') problems.push(`source ${source.id}: ${source.status}`);
}

if (problems.length > 0) {
  console.error(`Release check failed (${problems.length} problems):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Release check passed.');
```

- [ ] **Step 2: Run it and confirm it fails for the right reasons**

Run: `npm run check:release`
Expected: exit code 1. The list must include:
- `work context-essay: status is "placeholder"` and the same for `literary-translation`, `rhetorical-analysis`, `obituary` and `advertisement`;
- the matching `.md still contains [PLACEHOLDER]` lines;
- three scene intro lines;
- `source ovid-latin-text: needs-info`, `board-veil-image: needs-info`, `board-tracks-image: needs-info`;
- three `needs-verification` painting sources.

It must not mention `dear-venus`, `art-critique` or `babylonian-chronicle`.

- [ ] **Step 3: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both succeed.

- [ ] **Step 4: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `chore: release readiness check`).

---

### Task 8: Visual foundation, nav and hero (first E2E)

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/sections/Nav.tsx`, `src/sections/Nav.module.css`, `src/sections/Hero.tsx`, `src/sections/Hero.module.css`
- Create: `playwright.config.ts`, `tests/e2e/shell.spec.ts`
- Modify: `src/main.tsx`, `src/App.tsx`

**Interfaces:**
- Consumes: `heroFrame` (Task 2), `HERO_WALL` (Task 6).
- Produces: `Nav()`, `Hero()`. The `<main id="top" tabIndex={-1}>` landmark. The anchors `#ars-amatoria`, `#apollo-daphne`, `#pyramus-thisbe`, `#bibliotheca`, `#creative`, `#fontes` are linked here and created in Tasks 10 and 12. The hero `<header>` carries `data-wall`.

- [ ] **Step 1: Write the failing E2E test and the Playwright config**

`playwright.config.ts`:
```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', use: { ...devices['iPhone 14'] } },
  ],
});
```

`tests/e2e/shell.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('the first viewport names the exhibition and offers two ways in', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'OVIDIUS' })).toBeVisible();
  await expect(page.getByText('Amor et Metamorphosis', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enter the exhibition' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the archive' })).toBeVisible();
});

test('the nav exposes every section', async ({ page, isMobile }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Exhibition' });
  if (isMobile) await nav.getByRole('button', { name: 'Menu' }).click();
  for (const name of ['I · Ars', 'II · Daphne', 'III · Thisbe', 'Bibliotheca', 'Creative', 'Fontes']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/shell.spec.ts`
Expected: FAIL. The heading is found, but "Amor et Metamorphosis", the links and the navigation are missing.

- [ ] **Step 3: Tokens and global styles**

`src/styles/tokens.css`:
```css
:root {
  --wall-hero: #2f281e;
  --wall-ars: #3a3024;
  --wall-daphne: #1b261e;
  --wall-thisbe: #140d12;
  --wall: var(--wall-hero);

  --marble: #e9dfc9;
  --marble-dim: rgb(233 223 201 / 0.68);
  --brass: #b69a64;
  --paper: #f0e9d9;
  --ink: #25231e;
  --ink-dim: rgb(37 35 30 / 0.7);
  --ink-brass: #7a6236;

  --font-display: 'Cormorant Garamond', 'Iowan Old Style', Georgia, serif;
  --font-body: 'EB Garamond', 'Iowan Old Style', Georgia, serif;
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --nav-h: 3.5rem;
  --gutter: clamp(1rem, 5vw, 5rem);
}
```

`src/styles/global.css`:
```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  background: var(--wall);
  color: var(--marble);
  scrollbar-gutter: stable;
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

html:has(dialog[open]) {
  overflow: hidden;
}

body {
  margin: 0;
  background: var(--wall);
  font: 400 1.125rem/1.55 var(--font-body);
  -webkit-font-smoothing: antialiased;
}

img {
  display: block;
  max-width: 100%;
}

a {
  color: inherit;
}

button {
  font: inherit;
  color: inherit;
}

:focus-visible {
  outline: 2px solid var(--focus, var(--brass));
  outline-offset: 3px;
}

main:focus {
  outline: none;
}

section[id],
h3[id] {
  scroll-margin-top: var(--nav-h);
}

.skip-link {
  position: fixed;
  top: -4rem;
  left: 1rem;
  z-index: 50;
  padding: 0.6rem 1rem;
  background: var(--paper);
  color: var(--ink);
}

.skip-link:focus {
  top: 1rem;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    animation-delay: 0s !important;
    transition-delay: 0s !important;
  }
}
```

`src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/500.css';
import '@fontsource/eb-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 4: Nav**

`src/sections/Nav.tsx`:
```tsx
import type { MouseEvent } from 'react';
import styles from './Nav.module.css';

const LINKS = [
  { href: '#ars-amatoria', label: 'I · Ars' },
  { href: '#apollo-daphne', label: 'II · Daphne' },
  { href: '#pyramus-thisbe', label: 'III · Thisbe' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#creative', label: 'Creative' },
  { href: '#fontes', label: 'Fontes' },
] as const;

function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
}

export function Nav() {
  return (
    <nav className={styles.nav} aria-label="Exhibition">
      <a className={styles.brand} href="#top">
        OVIDIUS
      </a>
      <ul className={styles.links}>
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.menuButton} popoverTarget="nav-menu">
        Menu
      </button>
      <ul id="nav-menu" popover="auto" className={styles.menu} aria-label="Exhibition sections">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

`src/sections/Nav.module.css`:
```css
.nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 1.6rem;
  height: var(--nav-h);
  padding: 0 var(--gutter);
  background: linear-gradient(var(--wall) 35%, transparent);
  font: 500 0.8rem/1 var(--font-body);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.brand {
  margin-right: auto;
  font: 500 1rem/1 var(--font-display);
  letter-spacing: 0.32em;
  text-decoration: none;
}

.links {
  display: flex;
  gap: 1.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.links a {
  text-decoration: none;
  opacity: 0.85;
}

.links a:hover {
  opacity: 1;
}

.menuButton {
  display: none;
  min-height: 44px;
  padding: 0.45rem 0.9rem;
  border: 1px solid rgb(182 154 100 / 0.6);
  background: none;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

.menu {
  inset: var(--nav-h) var(--gutter) auto auto;
  min-width: 12rem;
  margin: 0;
  padding: 0.6rem 0;
  border: 1px solid rgb(182 154 100 / 0.4);
  background: rgb(14 11 9 / 0.97);
  color: var(--marble);
  list-style: none;
}

.menu a {
  display: block;
  padding: 0.8rem 1.2rem;
  text-decoration: none;
}

@media (max-width: 760px) {
  .links {
    display: none;
  }

  .menuButton {
    display: inline-block;
  }
}
```

- [ ] **Step 5: Hero**

`src/sections/Hero.tsx`:
```tsx
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HERO_WALL } from '../content/scenes.ts';
import { heroFrame } from '../lib/motion-math.ts';
import styles from './Hero.module.css';

export function Hero() {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const frame = useTransform(scrollY, (y) => heroFrame(reduced ? 0 : y / window.innerHeight));
  const y = useTransform(frame, (f) => `${f.liftVh}vh`);
  const opacity = useTransform(frame, (f) => f.opacity);

  return (
    <header className={styles.hero} data-wall={HERO_WALL}>
      <motion.div className={styles.inner} style={{ y, opacity }}>
        <h1 className={styles.title}>OVIDIUS</h1>
        <div className={styles.rule} aria-hidden="true" />
        <p className={styles.subtitle} lang="la">
          Amor et Metamorphosis
        </p>
        <p className={styles.desc}>
          An exhibition in three rooms: love as an art, love as a force, love as a tragedy. Select the numbered
          objects in each painting to read the works.
        </p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#ars-amatoria">
            Enter the exhibition
          </a>
          <a className={styles.secondary} href="#bibliotheca">
            Go to the archive
          </a>
        </div>
      </motion.div>
    </header>
  );
}
```

`src/sections/Hero.module.css`:
```css
.hero {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100svh;
  padding: calc(var(--nav-h) + 3rem) 1.5rem 4rem;
  text-align: center;
}

.inner {
  max-width: 60rem;
}

.inner > * {
  animation: rise 1.4s var(--ease-out) both;
}

.inner > :nth-child(2) { animation-delay: 0.15s; }
.inner > :nth-child(3) { animation-delay: 0.3s; }
.inner > :nth-child(4) { animation-delay: 0.45s; }
.inner > :nth-child(5) { animation-delay: 0.6s; }

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

.title {
  margin: 0 -0.34em 0 0;
  font: 400 clamp(2.2rem, 11vw, 9rem)/1 var(--font-display);
  letter-spacing: 0.34em;
}

.rule {
  width: 5rem;
  height: 1px;
  margin: 1.6rem auto;
  background: var(--brass);
}

.subtitle {
  margin: 0;
  font: italic 400 clamp(1.4rem, 3vw, 2.1rem)/1.2 var(--font-display);
}

.desc {
  max-width: 34rem;
  margin: 1.2rem auto 2.4rem;
  color: var(--marble-dim);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
}

.primary,
.secondary {
  display: inline-block;
  padding: 0.85rem 1.4rem;
  font: 500 0.8rem/1 var(--font-body);
  letter-spacing: 0.16em;
  text-decoration: none;
  text-transform: uppercase;
}

.primary {
  border: 1px solid rgb(182 154 100 / 0.75);
}

.primary:hover {
  background: rgb(182 154 100 / 0.14);
}

.secondary {
  color: var(--marble-dim);
}
```

- [ ] **Step 6: App shell**

`src/App.tsx`:
```tsx
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  return (
    <>
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
      </main>
    </>
  );
}
```

- [ ] **Step 7: Run and confirm pass**

Run: `npx playwright test tests/e2e/shell.spec.ts`
Expected: 6 passed (2 tests × 3 projects).

- [ ] **Step 8: Look at it**

Run `npm run dev` and open the printed URL. Check:
- the title reads OVIDIUS in wide-spaced capitals on the warm umber wall, with a brass rule;
- the subtitle is in italic;
- the entrance animation plays once;
- at widths of 760px or less the nav shows "Menu", and it opens a list.

- [ ] **Step 9: Typecheck, lint, unit tests**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

- [ ] **Step 10: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: visual foundation, nav and hero`).

---

### Task 9: Codex reader (dialog, URL sync, work bodies)

**Files:**
- Create: `src/components/Italics.tsx`
- Create: `src/reader/useWorkParam.ts`, `src/reader/ReaderDialog.tsx`, `src/reader/ReaderDialog.module.css`, `src/reader/WorkBody.tsx`, `src/reader/WorkBody.module.css`
- Create: `tests/e2e/reader.spec.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `readWorkLocation`, `hrefWithWork`, `hrefWithoutWork` (Task 4); `hasWork`, `getWork`, `sceneForWork`, `bodyText`, `Work`, `Block` (Task 6).
- Produces:
  - `Italics({ text }: { text: string })`: renders `*segments*` as `<em>`.
  - `useWorkParam(): { work: string | null; part: string | null; open(work: string, part?: string): void; close(): void }`.
  - `ReaderDialog(props: { workId: string | null; part: string | null; onRequestClose: () => void; onClosed: (closedWorkId: string | null) => void })`.
  - `WorkBody({ work }: { work: Work })`.
  - DOM contract: each part's block has `id="part-<partId>"`, and the dialog's accessible name is the work title.

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/reader.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

test('a deep link opens the work in the reader', async ({ page }) => {
  await page.goto('/?work=dear-venus');
  const reader = page.getByRole('dialog', { name: 'Dear Venus' });
  await expect(reader).toBeVisible();
  await expect(reader.getByText('Lucius Caecilius Iucundus').first()).toBeVisible();
});

test('Escape closes the reader and cleans the URL', async ({ page }) => {
  await page.goto('/?work=dear-venus');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('the close button closes the reader', async ({ page }) => {
  await page.goto('/?work=babylonian-chronicle');
  await page.getByRole('button', { name: 'Close reader' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('an unknown work id is ignored and stripped', async ({ page }) => {
  await page.goto('/?work=not-a-work');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('a part link scrolls the reader to that part', async ({ page }) => {
  await page.goto('/?work=art-critique&part=audio');
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await expect(page.locator('#part-audio')).toBeInViewport();
});

test('the recording has controls and does not autoplay', async ({ page }) => {
  await page.goto('/?work=art-critique&part=audio');
  const audio = page.locator('#part-audio audio');
  await expect(audio).toHaveAttribute('controls', '');
  expect(await audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
});

test('the mosaic is shown with its museum credit', async ({ page }) => {
  await page.goto('/?work=art-critique');
  const reader = page.getByRole('dialog', { name: 'Art Critique & Audio Guide' });
  await expect(reader.getByRole('img', { name: /Roman floor mosaic/ })).toBeVisible();
  await expect(reader.getByText('Image courtesy of the Princeton University Art Museum').first()).toBeVisible();
});

test('the investigation board has a text alternative', async ({ page }) => {
  await page.goto('/?work=babylonian-chronicle&part=board');
  const reader = page.getByRole('dialog', { name: 'The Babylonian Chronicle' });
  await expect(reader.getByRole('img', { name: /Investigation board/ })).toBeVisible();
  await expect(reader.getByText('Her return disproves the animal-attack theory.', { exact: false }).first()).toBeAttached();
});

test('placeholder works say so', async ({ page }) => {
  await page.goto('/?work=context-essay');
  await expect(page.getByRole('dialog', { name: 'Context Essay' }).getByText('Placeholder: this work has not been added yet.')).toBeVisible();
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/reader.spec.ts`
Expected: FAIL. No dialog exists yet.

- [ ] **Step 3: Italics helper**

`src/components/Italics.tsx`:
```tsx
/** Renders text where *asterisk-wrapped* segments are italic. Nothing else is parsed. */
export function Italics({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return <>{parts.map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : part))}</>;
}
```

- [ ] **Step 4: URL-synced reader state**

`src/reader/useWorkParam.ts`:
```ts
import { useCallback, useEffect, useState } from 'react';
import { hasWork } from '../content/works.ts';
import { hrefWithWork, hrefWithoutWork, readWorkLocation, type WorkLocation } from '../lib/work-url.ts';

const NONE: WorkLocation = { work: null, part: null };

function currentLocation(): WorkLocation {
  const loc = readWorkLocation(window.location.search);
  if (loc.work !== null && !hasWork(loc.work)) {
    window.history.replaceState(window.history.state, '', hrefWithoutWork(window.location.href));
    return NONE;
  }
  return loc;
}

function wasPushedBySite(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'ovidWork' in state;
}

export interface WorkParam extends WorkLocation {
  open: (work: string, part?: string) => void;
  close: () => void;
}

export function useWorkParam(): WorkParam {
  const [loc, setLoc] = useState<WorkLocation>(currentLocation);

  useEffect(() => {
    const onPop = () => setLoc(currentLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((work: string, part?: string) => {
    window.history.pushState({ ovidWork: work }, '', hrefWithWork(window.location.href, work, part));
    setLoc({ work, part: part ?? null });
  }, []);

  const close = useCallback(() => {
    if (readWorkLocation(window.location.search).work === null) {
      setLoc(NONE);
      return;
    }
    if (wasPushedBySite(window.history.state)) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', hrefWithoutWork(window.location.href));
      setLoc(NONE);
    }
  }, []);

  return { ...loc, open, close };
}
```

- [ ] **Step 5: Work body renderer**

`src/reader/WorkBody.tsx`:
```tsx
import Markdown from 'react-markdown';
import { Italics } from '../components/Italics.tsx';
import { bodyText } from '../content/bodies.ts';
import type { Block, Work } from '../content/types.ts';
import styles from './WorkBody.module.css';

export function WorkBody({ work }: { work: Work }) {
  return (
    <div className={styles.body}>
      {work.blocks.map((block, i) => (
        <BlockView key={`${work.id}-${i}`} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  const id = block.partId === undefined ? undefined : `part-${block.partId}`;
  switch (block.type) {
    case 'markdown':
      return (
        <div id={id} className={block.verse ? styles.verse : styles.prose}>
          <Markdown>{bodyText(block.body)}</Markdown>
        </div>
      );
    case 'figure':
      return (
        <figure id={id} className={styles.figure}>
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
          <figcaption>
            <Italics text={block.caption} />
          </figcaption>
        </figure>
      );
    case 'audio':
      return (
        <section id={id} className={styles.audio} aria-label={block.title}>
          <p className={styles.audioTitle}>
            {block.title} <span>· {block.duration}</span>
          </p>
          <audio controls preload="none" src={block.src} />
          <a className={styles.download} href={block.src} download>
            Download the recording
          </a>
        </section>
      );
    case 'download':
      return (
        <p id={id}>
          <a className={styles.download} href={block.href}>
            {block.label}
          </a>
        </p>
      );
  }
}
```

`src/reader/WorkBody.module.css`:
```css
.body {
  display: grid;
  gap: 1.6rem;
}

.prose > :first-child,
.verse > :first-child {
  margin-top: 0;
}

.prose h2,
.verse h2 {
  margin: 2rem 0 0.6rem;
  font: 400 1.7rem/1.15 var(--font-display);
}

.prose h3 {
  margin: 1.6rem 0 0.4rem;
  font: 500 1rem/1.3 var(--font-body);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-brass);
}

.prose p,
.verse p {
  margin: 0 0 1em;
}

.prose ul {
  padding-left: 1.2rem;
}

.prose hr {
  margin: 2rem 0;
  border: 0;
  border-top: 1px solid rgb(37 35 30 / 0.2);
}

.verse p {
  white-space: pre-line;
}

.figure {
  margin: 0 -1.6rem;
}

.figure img {
  width: 100%;
  height: auto;
  background: rgb(37 35 30 / 0.08);
}

.figure figcaption {
  padding: 0.6rem 1.6rem 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--ink-dim);
}

.audio {
  display: grid;
  gap: 0.7rem;
  padding: 1rem 1.1rem;
  border: 1px solid rgb(37 35 30 / 0.2);
}

.audioTitle {
  margin: 0;
  font: italic 400 1.4rem/1.2 var(--font-display);
}

.audioTitle span {
  font: 400 0.9rem var(--font-body);
  color: var(--ink-dim);
}

.audio audio {
  width: 100%;
}

.download {
  font-size: 0.95rem;
  color: var(--ink-brass);
}
```

- [ ] **Step 6: The dialog**

`src/reader/ReaderDialog.tsx`:
```tsx
import { useEffect, useRef, useState } from 'react';
import { sceneForWork } from '../content/scenes.ts';
import type { Work } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import styles from './ReaderDialog.module.css';
import { WorkBody } from './WorkBody.tsx';

interface ReaderDialogProps {
  workId: string | null;
  part: string | null;
  onRequestClose: () => void;
  onClosed: (closedWorkId: string | null) => void;
}

function kickerFor(work: Work): string {
  const scene = sceneForWork(work.id);
  if (scene !== undefined) return `${scene.numeral} · ${scene.title}`;
  return work.category === 'creative' ? 'Creative addition' : work.text;
}

export function ReaderDialog({ workId, part, onRequestClose, onClosed }: ReaderDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const work = workId === null ? null : getWork(workId);
  // Keep showing the last work while the dialog animates closed.
  const [shown, setShown] = useState<Work | null>(work);
  if (work !== null && work !== shown) setShown(work);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    if (work !== null && !dialog.open) dialog.showModal();
    if (work === null && dialog.open) dialog.close();
  }, [work]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null || work === null) return;
    const target = part === null ? null : dialog.querySelector(`#part-${CSS.escape(part)}`);
    if (target !== null) target.scrollIntoView({ block: 'start' });
    else dialog.scrollTop = 0;
  }, [work, part]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    const handleClose = () => {
      dialog.querySelectorAll('audio').forEach((audio) => audio.pause());
      onRequestClose();
      onClosed(dialog.dataset.work ?? null);
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onRequestClose, onClosed]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="reader-title"
      data-work={shown?.id}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {shown !== null && (
        <div className={styles.sheet}>
          <header className={styles.head}>
            <span className={styles.kicker}>{kickerFor(shown)}</span>
            <button type="button" className={styles.action} onClick={() => void copyLink()}>
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <button type="button" className={styles.action} aria-label="Close reader" onClick={() => ref.current?.close()}>
              Close ✕
            </button>
          </header>
          <article className={styles.article}>
            <h1 id="reader-title" className={styles.title}>
              {shown.title}
            </h1>
            <p className={styles.meta}>
              {shown.kind} · {shown.text}
            </p>
            {shown.status === 'placeholder' && (
              <p className={styles.notice}>Placeholder: this work has not been added yet.</p>
            )}
            <WorkBody work={shown} />
          </article>
        </div>
      )}
    </dialog>
  );
}
```

`src/reader/ReaderDialog.module.css`:
```css
.dialog {
  --focus: var(--ink-brass);
  width: min(46rem, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0 0 0 auto;
  padding: 0;
  border: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--paper);
  color: var(--ink);
  box-shadow: -2rem 0 6rem rgb(0 0 0 / 0.5);
  translate: 100% 0;
  transition:
    translate 0.55s var(--ease-out),
    overlay 0.55s allow-discrete,
    display 0.55s allow-discrete;
}

.dialog[open] {
  translate: 0 0;
}

@starting-style {
  .dialog[open] {
    translate: 100% 0;
  }
}

.dialog::backdrop {
  background: rgb(6 4 3 / 0);
  transition:
    background 0.55s,
    overlay 0.55s allow-discrete,
    display 0.55s allow-discrete;
}

.dialog[open]::backdrop {
  background: rgb(6 4 3 / 0.55);
}

@starting-style {
  .dialog[open]::backdrop {
    background: rgb(6 4 3 / 0);
  }
}

.sheet {
  min-height: 100%;
}

.head {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.8rem 1.6rem;
  border-bottom: 1px solid rgb(37 35 30 / 0.12);
  background: rgb(240 233 217 / 0.96);
}

.kicker {
  margin-right: auto;
  font: 500 0.75rem/1.2 var(--font-body);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-brass);
}

.action {
  min-height: 44px;
  padding: 0.55rem 0.8rem;
  border: 1px solid rgb(37 35 30 / 0.28);
  background: none;
  color: var(--ink);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
}

.action:hover {
  background: rgb(37 35 30 / 0.06);
}

.article {
  max-width: 38rem;
  margin: 0 auto;
  padding: 2.6rem 1.6rem 5rem;
  font-size: 1.18rem;
  line-height: 1.65;
}

.title {
  margin: 0 0 0.3rem;
  font: italic 400 clamp(2.2rem, 5vw, 3rem)/1.05 var(--font-display);
}

.meta {
  margin: 0 0 2rem;
  font-size: 0.9rem;
  color: var(--ink-dim);
}

.notice {
  padding: 0.9rem 1.1rem;
  border: 1px dashed rgb(122 98 54 / 0.7);
  font-size: 0.95rem;
  color: var(--ink-brass);
}

@media (max-width: 760px) {
  .dialog {
    width: 100vw;
  }
}
```

- [ ] **Step 7: Wire the reader into the app**

`src/App.tsx`:
```tsx
import { useCallback } from 'react';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  const { work, part, close } = useWorkParam();

  const restoreFocus = useCallback((closedId: string | null) => {
    const legend = closedId === null ? null : document.querySelector<HTMLElement>(`[data-legend-work="${closedId}"]`);
    (legend ?? document.getElementById('top'))?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
      </main>
      <ReaderDialog workId={work} part={part} onRequestClose={close} onClosed={restoreFocus} />
    </>
  );
}
```

- [ ] **Step 8: Run and confirm pass**

Run: `npx playwright test tests/e2e/reader.spec.ts`
Expected: 27 passed (9 tests × 3 projects).

- [ ] **Step 9: Look at it**

Run `npm run dev` and open `/?work=art-critique`. Check:
- the paper sheet slides in from the right;
- the full pavement image appears, then the panel detail with its credit;
- the article, the audio player (paused) and the script follow;
- Esc closes the sheet with a slide-out.

- [ ] **Step 10: Typecheck, lint, unit tests**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

- [ ] **Step 11: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: codex reader with URL-addressable works`).

---

### Task 10: Gallery scenes: art plane, hotspots, legend, scroll choreography

**Files:**
- Create: `src/gallery/open-work.ts`, `src/gallery/useSceneMotion.ts`, `src/gallery/ArtPlane.tsx`, `src/gallery/ArtPlane.module.css`, `src/gallery/Legend.tsx`, `src/gallery/Legend.module.css`, `src/gallery/Scene.tsx`, `src/gallery/Scene.module.css`, `src/gallery/Gallery.tsx`
- Create: `tests/e2e/gallery.spec.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `sceneFrame`, `REST_FRAME`, `SceneFrame` (Task 2); `scenes`, `getWork`, `Scene` (Task 6); `useWorkParam`, `ReaderDialog` (Task 9).
- Produces:
  - `type OpenWork = (workId: string, trigger: HTMLElement | null, part?: string) => void`.
  - `useSceneMotion(target, zoom): SceneMotion`.
  - `Gallery({ onOpen })`.
  - DOM contract:
    - `section#scene-<id>[data-scene][data-wall][data-settled?]`
    - anchor `span#<id>` 10svh inside the section
    - frame `[data-frame]`
    - hotspot `button[data-work]`
    - legend `button[data-legend-work]`

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/gallery.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';

const CASES = [
  { scene: 'ars-amatoria', work: 'dear-venus', title: 'Dear Venus' },
  { scene: 'ars-amatoria', work: 'context-essay', title: 'Context Essay' },
  { scene: 'apollo-daphne', work: 'art-critique', title: 'Art Critique & Audio Guide' },
  { scene: 'apollo-daphne', work: 'literary-translation', title: 'Literary Translation' },
  { scene: 'pyramus-thisbe', work: 'rhetorical-analysis', title: 'Rhetorical Analysis Essay' },
  { scene: 'pyramus-thisbe', work: 'babylonian-chronicle', title: 'The Babylonian Chronicle' },
] as const;

async function settle(page: Page, scene: string) {
  await page.locator(`#scene-${scene} [data-frame]`).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
}

for (const c of CASES) {
  test(`hotspot in ${c.scene} opens ${c.title}`, async ({ page }) => {
    await page.goto('/');
    await settle(page, c.scene);
    await page.locator(`#scene-${c.scene} button[data-work="${c.work}"]`).click();
    await expect(page.getByRole('dialog', { name: c.title })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`\\?work=${c.work}$`));
  });
}

test('hotspots are hidden until their painting settles', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#scene-pyramus-thisbe button[data-work="babylonian-chronicle"]')).toHaveCSS('opacity', '0');
});

test('hotspots have descriptive accessible names', async ({ page }) => {
  await page.goto('/');
  await settle(page, 'pyramus-thisbe');
  await expect(page.getByRole('button', { name: 'I: The crack in the wall, Rhetorical Analysis Essay' })).toBeVisible();
});

test('a legend button opens its work and focus returns to it after closing', async ({ page }) => {
  await page.goto('/');
  const legendButton = page.locator('[data-legend-work="art-critique"]');
  await legendButton.scrollIntoViewIfNeeded();
  await legendButton.click();
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(legendButton).toBeFocused();
});

test('Back closes a reader opened from the gallery', async ({ page }) => {
  await page.goto('/');
  const legendButton = page.locator('[data-legend-work="dear-venus"]');
  await legendButton.scrollIntoViewIfNeeded();
  await legendButton.click();
  await expect(page.getByRole('dialog', { name: 'Dear Venus' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('nav anchors land on each painting', async ({ page, isMobile }) => {
  test.skip(isMobile, 'nav links are in the menu on phones; covered by shell.spec');
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Exhibition' }).getByRole('link', { name: 'III · Thisbe', exact: true }).click();
  await expect(page.locator('#scene-pyramus-thisbe [data-frame]')).toBeInViewport({ ratio: 0.5 });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/gallery.spec.ts`
Expected: FAIL. No scenes exist yet.

- [ ] **Step 3: Shared callback type and the motion hook**

`src/gallery/open-work.ts`:
```ts
export type OpenWork = (workId: string, trigger: HTMLElement | null, part?: string) => void;
```

`src/gallery/useSceneMotion.ts`:
```ts
import { useState, type RefObject } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { REST_FRAME, sceneFrame, type SceneFrame } from '../lib/motion-math.ts';

export interface SceneMotion {
  scale: MotionValue<number>;
  shade: MotionValue<number>;
  glow: MotionValue<number>;
  textT: MotionValue<number>;
  far: MotionValue<string>;
  near: MotionValue<string>;
  drift: MotionValue<string>;
  settled: boolean;
}

/** Scroll-linked values for one scene. No React renders per frame: only `settled` is state. */
export function useSceneMotion(target: RefObject<HTMLElement | null>, zoom: number): SceneMotion {
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const frame = useTransform(scrollYProgress, (v): SceneFrame => (reduced ? REST_FRAME : sceneFrame(v, zoom)));
  const scale = useTransform(frame, (f) => f.scale);
  const shade = useTransform(frame, (f) => 0.9 * (1 - f.light));
  const glow = useTransform(frame, (f) => 0.55 * f.light);
  const textT = useTransform(frame, (f) => f.textT);
  const far = useTransform(frame, (f) => `${f.farVh}vh`);
  const near = useTransform(frame, (f) => `${f.nearVh}vh`);
  const drift = useTransform(frame, (f) => `${f.driftVh}vh`);
  const [settled, setSettled] = useState(false);
  useMotionValueEvent(frame, 'change', (f) => setSettled(f.settled));
  return { scale, shade, glow, textT, far, near, drift, settled: reduced || settled };
}
```

- [ ] **Step 4: Art plane with hotspots**

`src/gallery/ArtPlane.tsx`:
```tsx
import { useState, type RefObject } from 'react';
import { motion, type MotionValue } from 'motion/react';
import type { Scene } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import styles from './ArtPlane.module.css';
import type { OpenWork } from './open-work.ts';

interface ArtPlaneProps {
  scene: Scene;
  frameRef: RefObject<HTMLDivElement | null>;
  scale: MotionValue<number>;
  shade: MotionValue<number>;
  glow: MotionValue<number>;
  onOpen: OpenWork;
}

export function ArtPlane({ scene, frameRef, scale, shade, glow, onOpen }: ArtPlaneProps) {
  const [failed, setFailed] = useState(false);
  const { painting, origin } = scene;

  return (
    <div ref={frameRef} className={styles.frame} data-frame="">
      <motion.div className={styles.plane} style={{ scale, transformOrigin: `${origin.x * 100}% ${origin.y * 100}%` }}>
        {failed ? (
          <div className={styles.fallback} role="img" aria-label={painting.alt}>
            <span>{painting.title}</span>
          </div>
        ) : (
          <img
            className={styles.image}
            src={painting.src}
            width={painting.width}
            height={painting.height}
            alt={painting.alt}
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
        <motion.div className={styles.shade} style={{ opacity: shade }} aria-hidden="true" />
        <motion.div className={styles.glow} style={{ opacity: glow }} aria-hidden="true" />
        {scene.hotspots.map((h) => {
          const title = getWork(h.work).title;
          const align = h.x < 0.2 ? 'start' : h.x > 0.8 ? 'end' : undefined;
          return (
            <button
              key={h.numeral}
              type="button"
              className={styles.hotspot}
              style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}
              data-work={h.work}
              data-align={align}
              aria-label={`${h.numeral}: ${h.object}, ${title}`}
              onClick={(event) => onOpen(h.work, event.currentTarget)}
            >
              <span className={styles.ring} aria-hidden="true">
                {h.numeral}
              </span>
              <span className={styles.tag} aria-hidden="true">
                {h.object} · {title}
              </span>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
```

`src/gallery/ArtPlane.module.css`:
```css
.frame {
  position: relative;
  width: min(100cqi, calc(var(--maxh) * var(--arn)));
  aspect-ratio: var(--arn);
  overflow: hidden;
  background: #000;
  box-shadow: 0 2.5rem 6rem rgb(0 0 0 / 0.55);
}

.plane {
  position: absolute;
  inset: 0;
  will-change: transform;
}

.image {
  width: 100%;
  height: 100%;
}

.fallback {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: #221c15;
  color: var(--marble-dim);
  font: italic 400 1.4rem var(--font-display);
}

.shade {
  position: absolute;
  inset: 0;
  background: #070504;
  pointer-events: none;
}

.glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(120% 60% at 50% -10%, rgb(255 236 200 / 0.18), transparent 60%);
  mix-blend-mode: soft-light;
  pointer-events: none;
}

.hotspot {
  position: absolute;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: none;
  translate: -50% -50%;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s var(--ease-out);
}

[data-settled] .hotspot,
[data-scene]:focus-within .hotspot {
  opacity: 1;
  pointer-events: auto;
}

.ring {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--brass);
  border-radius: 50%;
  background: rgb(18 14 10 / 0.62);
  backdrop-filter: blur(3px);
  color: var(--marble);
  font: 500 0.95rem/1 var(--font-display);
  transition:
    transform 0.3s var(--ease-out),
    background-color 0.3s;
}

[data-settled] .ring {
  animation: pulse 1.6s var(--ease-out) 1;
}

@keyframes pulse {
  from {
    box-shadow: 0 0 0 0 rgb(182 154 100 / 0.7);
  }
  to {
    box-shadow: 0 0 0 16px rgb(182 154 100 / 0);
  }
}

.tag {
  position: absolute;
  top: calc(100% + 0.1rem);
  left: 50%;
  padding: 0.35rem 0.6rem;
  background: rgb(18 14 10 / 0.88);
  color: var(--marble);
  font: 500 0.78rem/1 var(--font-body);
  letter-spacing: 0.06em;
  white-space: nowrap;
  translate: -50% 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s;
}

.hotspot[data-align='start'] .tag {
  left: 0;
  translate: 0 0;
}

.hotspot[data-align='end'] .tag {
  right: 0;
  left: auto;
  translate: 0 0;
}

.hotspot:hover .ring,
.hotspot:focus-visible .ring {
  transform: scale(1.12);
  background: var(--brass);
  color: #16110b;
}

.hotspot:hover .tag,
.hotspot:focus-visible .tag {
  opacity: 1;
}
```

- [ ] **Step 5: Legend**

`src/gallery/Legend.tsx`:
```tsx
import type { Scene } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import styles from './Legend.module.css';
import type { OpenWork } from './open-work.ts';

export function Legend({ scene, onOpen }: { scene: Scene; onOpen: OpenWork }) {
  return (
    <ol className={styles.legend} aria-label={`Works in ${scene.title}`}>
      {scene.hotspots.map((h) => {
        const work = getWork(h.work);
        return (
          <li key={h.numeral}>
            <button
              type="button"
              className={styles.item}
              data-legend-work={h.work}
              onClick={(event) => onOpen(h.work, event.currentTarget)}
            >
              <span className={styles.numeral} aria-hidden="true">
                {h.numeral}
              </span>
              <span>
                <span className={styles.object}>{h.object}</span>
                <span className={styles.work}>
                  {work.title} · {work.kind}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
```

`src/gallery/Legend.module.css`:
```css
.legend {
  display: grid;
  gap: 0.2rem;
  margin: 1.8rem 0 0;
  padding: 1rem 0 0;
  border-top: 1px solid rgb(233 223 201 / 0.16);
  list-style: none;
}

.item {
  display: grid;
  grid-template-columns: 2rem 1fr;
  gap: 0.5rem;
  align-items: baseline;
  width: 100%;
  min-height: 44px;
  padding: 0.55rem 0.2rem;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}

.item:hover {
  background: rgb(233 223 201 / 0.05);
}

.numeral {
  color: var(--brass);
  font: 500 1rem/1 var(--font-display);
}

.object {
  display: block;
}

.work {
  display: block;
  font-size: 0.85rem;
  color: var(--marble-dim);
}
```

- [ ] **Step 6: Scene and Gallery**

`src/gallery/Scene.tsx`:
```tsx
import { useRef } from 'react';
import { motion, type MotionStyle } from 'motion/react';
import type { Scene as SceneData } from '../content/types.ts';
import { ArtPlane } from './ArtPlane.tsx';
import { Legend } from './Legend.tsx';
import type { OpenWork } from './open-work.ts';
import styles from './Scene.module.css';
import { useSceneMotion } from './useSceneMotion.ts';

export function Scene({ scene, layer, onOpen }: { scene: SceneData; layer: number; onOpen: OpenWork }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const m = useSceneMotion(frameRef, scene.zoom);
  const { painting } = scene;
  const portrait = painting.height > painting.width;
  const artStyle = {
    y: m.drift,
    '--arn': painting.width / painting.height,
    '--maxh': portrait ? '86svh' : '74svh',
  } as MotionStyle;
  const textStyle = { y: m.near, '--t': m.textT } as MotionStyle;

  return (
    <section
      id={`scene-${scene.id}`}
      className={styles.scene}
      style={{ zIndex: layer }}
      aria-labelledby={`${scene.id}-title`}
      data-scene=""
      data-wall={scene.wall}
      data-settled={m.settled ? '' : undefined}
      data-flip={scene.flip ? '' : undefined}
      data-portrait={portrait ? '' : undefined}
    >
      <span id={scene.id} className={styles.anchor} aria-hidden="true" />
      <div className={styles.stage}>
        <motion.div className={styles.far} style={{ y: m.far }} aria-hidden="true" data-decorative="">
          {scene.farWord}
        </motion.div>
        <motion.div className={styles.artcol} style={artStyle}>
          <ArtPlane scene={scene} frameRef={frameRef} scale={m.scale} shade={m.shade} glow={m.glow} onOpen={onOpen} />
          <p className={styles.tomb}>
            <b>{painting.artist}</b>, <i>{painting.title}</i>, {painting.date}. {painting.collection}.{' '}
            <a href={`#source-${painting.sourceId}`}>Credit</a>
          </p>
        </motion.div>
        <motion.div className={styles.text} style={textStyle}>
          <p className={styles.kicker}>
            {scene.numeral} · <span lang="la">{scene.kicker}</span>
          </p>
          <h2 id={`${scene.id}-title`} className={styles.title}>
            {scene.title}
          </h2>
          <p className={styles.tagline}>{scene.tagline}</p>
          <p className={styles.lede}>{scene.intro}</p>
          {scene.epigraph !== null && (
            <p className={styles.epigraph} lang="la">
              {scene.epigraph}
            </p>
          )}
          <Legend scene={scene} onOpen={onOpen} />
        </motion.div>
      </div>
    </section>
  );
}
```

`src/gallery/Scene.module.css`:
```css
.scene {
  position: relative;
  padding: 14svh 0;
  overflow-x: clip;
  /* Sections overlap by 16svh; let clicks in the overlap fall through to the scene below. */
  pointer-events: none;
}

.scene + .scene {
  margin-top: -16svh;
}

.anchor {
  position: absolute;
  top: 10svh;
  left: 0;
}

.stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.75fr) minmax(15rem, 1fr);
  gap: clamp(1.5rem, 4vw, 4.5rem);
  align-items: center;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 var(--gutter);
}

.scene[data-portrait] .stage {
  grid-template-columns: minmax(0, 1fr) minmax(15rem, 1fr);
}

.scene[data-flip] .artcol {
  order: 2;
}

.far {
  position: absolute;
  inset: 50% 0 auto;
  z-index: 0;
  margin-top: -0.5em;
  color: rgb(233 223 201 / 0.05);
  font: 500 clamp(7rem, 24vw, 24rem)/1 var(--font-display);
  letter-spacing: 0.12em;
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
}

.artcol,
.text {
  position: relative;
  z-index: 1;
  pointer-events: auto;
}

.artcol {
  display: flex;
  flex-direction: column;
  align-items: center;
  container-type: inline-size;
}

.tomb {
  width: min(100cqi, calc(var(--maxh) * var(--arn)));
  margin: 0.9rem 0 0;
  color: var(--marble-dim);
  font-size: 0.82rem;
  line-height: 1.45;
}

.tomb b {
  color: var(--marble);
  font-weight: 500;
}

.tomb a {
  color: var(--marble-dim);
}

.text {
  max-width: 30rem;
}

.text > * {
  --k: clamp(0, calc(var(--t, 1) * 2.6 - var(--i) * 0.32), 1);
  opacity: var(--k);
  transform: translateY(calc((1 - var(--k)) * 22px));
}

.scene:focus-within .text > * {
  --k: 1;
}

.text > :nth-child(1) { --i: 0; }
.text > :nth-child(2) { --i: 1; }
.text > :nth-child(3) { --i: 2; }
.text > :nth-child(4) { --i: 3; }
.text > :nth-child(5) { --i: 4; }
.text > :nth-child(6) { --i: 5; }

.kicker {
  margin: 0;
  color: var(--brass);
  font: 500 0.85rem/1 var(--font-body);
  letter-spacing: 0.3em;
}

.title {
  margin: 0.7rem 0 0.2rem;
  font: 400 clamp(2.4rem, 4.6vw, 4.2rem)/1 var(--font-display);
  letter-spacing: 0.02em;
}

.tagline {
  margin: 0;
  color: var(--marble-dim);
  font: italic 400 1.45rem/1.3 var(--font-display);
}

.lede {
  margin: 1.4rem 0 0;
  color: var(--marble-dim);
}

.epigraph {
  margin: 1.2rem 0 0;
  padding-left: 1rem;
  border-left: 1px solid rgb(182 154 100 / 0.5);
  color: var(--marble-dim);
  font-style: italic;
}

@media (max-width: 760px) {
  .stage,
  .scene[data-portrait] .stage {
    grid-template-columns: 1fr;
  }

  .scene[data-flip] .artcol {
    order: 0;
  }

  .title {
    font-size: 2.6rem;
  }
}
```

`src/gallery/Gallery.tsx`:
```tsx
import { scenes } from '../content/scenes.ts';
import type { OpenWork } from './open-work.ts';
import { Scene } from './Scene.tsx';

export function Gallery({ onOpen }: { onOpen: OpenWork }) {
  return (
    <>
      {scenes.map((scene, index) => (
        <Scene key={scene.id} scene={scene} layer={index + 1} onOpen={onOpen} />
      ))}
    </>
  );
}
```

- [ ] **Step 7: Wire the gallery into the app, with the focus-return trigger**

`src/App.tsx`:
```tsx
import { useCallback, useRef } from 'react';
import { Gallery } from './gallery/Gallery.tsx';
import type { OpenWork } from './gallery/open-work.ts';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  const { work, part, open, close } = useWorkParam();
  const trigger = useRef<HTMLElement | null>(null);

  const openWork = useCallback<OpenWork>(
    (id, from, partId) => {
      trigger.current = from;
      open(id, partId);
    },
    [open],
  );

  const restoreFocus = useCallback((closedId: string | null) => {
    const legend = closedId === null ? null : document.querySelector<HTMLElement>(`[data-legend-work="${closedId}"]`);
    const target = trigger.current ?? legend ?? document.getElementById('top');
    trigger.current = null;
    target?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Gallery onOpen={openWork} />
      </main>
      <ReaderDialog workId={work} part={part} onRequestClose={close} onClosed={restoreFocus} />
    </>
  );
}
```

- [ ] **Step 8: Run and confirm pass**

Run: `npx playwright test tests/e2e/gallery.spec.ts tests/e2e/reader.spec.ts`
Expected: all pass. The `nav anchors` test is skipped on the `iphone` project.

- [ ] **Step 9: Look at it (the vertical-slice review)**

Run `npm run dev`, scroll slowly from top to bottom, and check:
- each painting opens zoomed on its detail and pulls back to the whole as it reaches the centre;
- *Thisbe* opens on the crack in the wall;
- the far word drifts slower than the page, and the text leads slightly;
- the next scene overlaps the previous one as it rises;
- the hotspots fade in with one pulse once a painting settles;
- the hotspot labels appear on hover and are not clipped at the edges;
- Scene II has its text on the left;
- at 390px wide, everything stacks with no horizontal scroll.

**Show this to the owner before Task 11.** It is the vertical-slice gate.

- [ ] **Step 10: Typecheck, lint, unit tests**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

- [ ] **Step 11: Checkpoint (no commit)**

Stop and report. The owner reviews the slice and commits (suggested: `feat: gallery scenes with continuous scroll choreography`).

---

### Task 11: Daylight maths (pure, TDD) and the rooms' time of day

The scroll is one day (spec §4, *Ab Meridie ad Noctem*). This task adds the pure maths every later daylight task reads, and replaces each room's fixed wall colour with its time of day.

**Files:**
- Create: `src/lib/colour.ts`, `src/lib/daylight.ts`
- Create: `tests/unit/colour.test.ts`, `tests/unit/daylight.test.ts`
- Delete: `src/lib/wall.ts`, `tests/unit/wall.test.ts` (superseded; nothing reads `wallAt` yet)
- Modify: `src/styles/tokens.css` (add three tokens), `src/content/types.ts`, `src/content/scenes.ts`, `src/sections/Hero.tsx`, `src/gallery/Scene.tsx`

**Interfaces:**
- Consumes: `clamp`, `lerp`, `smoothstep` (Task 2).
- Produces:
  - `colour.ts`: `type Rgb = readonly [number, number, number]`, `type Hex`, `hexToRgb(hex): Rgb`, `mixRgb(a, b, t): Rgb`, `rgbChannels(c): string` ("r g b"), `relativeLuminance(c)`, `contrastRatio(a, b)`, `alphaOver(fg, alpha, bg): Rgb`.
  - `daylight.ts`: `type Day = number`, `type Tone = 'day' | 'night'`, `WALL` (`noon`, `dusk`, `night`), `INK`, `MARBLE`, `BRASS`, `BRASS_DAY`, `TONES`, `NAV_LINK_ALPHA`, `AA`, `BAND_START_SVH`, `BAND_END_SVH`, `toneFor(day): Tone`, `wallColor(day): Rgb`, `wallBand(c: Rgb): string`, `interface DayRegion { top; height; day }`, `dayAt(y, regions): Day`, `wallAt(y, regions, svhPx): Rgb`, `interface Hour { latin; english }`, `hourAt(day): Hour`, `interface NavTone { bg: Rgb; tone: Tone }`, `navTone(wall: Rgb): NavTone`, `REST_GEOMETRY`, `daylightVars(day, reduced): Record<string, string>`.
  - Content: `Scene.day: 0 | 0.5 | 1` replaces `Scene.wall`. `HERO_WALL` is removed. The hero and each scene section carry `data-day` (the hero `"0"`), which Task 13 measures.

- [ ] **Step 1: Write the failing tests**

`tests/unit/colour.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alphaOver, contrastRatio, hexToRgb, mixRgb, relativeLuminance, rgbChannels } from '../../src/lib/colour.ts';

test('hexToRgb parses #rrggbb in either case', () => {
  assert.deepEqual(hexToRgb('#ff8000'), [255, 128, 0]);
  assert.deepEqual(hexToRgb('#1B261E'), [27, 38, 30]);
});

test('hexToRgb rejects malformed colours', () => {
  assert.throws(() => hexToRgb('#fff'), /Invalid hex colour/);
});

test('mixRgb blends each channel, rounds, and clamps t', () => {
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], 0.5), [128, 128, 128]);
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], -1), [0, 0, 0]);
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], 2), [255, 255, 255]);
});

test('rgbChannels formats space-separated integers', () => {
  assert.equal(rgbChannels([200, 186.4, 158]), '200 186 158');
});

test('relativeLuminance and contrastRatio match WCAG reference values', () => {
  assert.equal(relativeLuminance([0, 0, 0]), 0);
  assert.equal(relativeLuminance([255, 255, 255]), 1);
  assert.equal(contrastRatio([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(contrastRatio([255, 255, 255], [0, 0, 0]), 21);
  assert.equal(contrastRatio([118, 118, 118], [255, 255, 255]).toFixed(2), '4.54');
});

test('alphaOver composites a translucent foreground', () => {
  assert.deepEqual(alphaOver([255, 255, 255], 0.5, [0, 0, 0]), [128, 128, 128]);
  assert.deepEqual(alphaOver([10, 20, 30], 1, [0, 0, 0]), [10, 20, 30]);
});
```

`tests/unit/daylight.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alphaOver, contrastRatio, hexToRgb, type Hex } from '../../src/lib/colour.ts';
import {
  AA,
  BRASS,
  BRASS_DAY,
  INK,
  MARBLE,
  NAV_LINK_ALPHA,
  REST_GEOMETRY,
  TONES,
  WALL,
  dayAt,
  daylightVars,
  hourAt,
  navTone,
  toneFor,
  wallAt,
  wallBand,
  wallColor,
  type DayRegion,
} from '../../src/lib/daylight.ts';

const ROOM_DAYS = [0, 0.5, 1] as const;

test('wallColor hits the three walls exactly at noon, dusk and night', () => {
  assert.deepEqual(wallColor(0), WALL.noon);
  assert.deepEqual(wallColor(0.5), WALL.dusk);
  assert.deepEqual(wallColor(1), WALL.night);
});

test('toneFor: noon is the day tone; dusk and night are the night tone', () => {
  assert.equal(toneFor(0), 'day');
  assert.equal(toneFor(0.5), 'night');
  assert.equal(toneFor(1), 'night');
});

test('every text role meets AA on its own room wall', () => {
  for (const day of ROOM_DAYS) {
    const wall = wallColor(day);
    const tone = TONES[toneFor(day)];
    const roles = {
      fg: tone.fg,
      dim: alphaOver(tone.fg, tone.dim, wall),
      accent: tone.accent,
    };
    for (const [role, colour] of Object.entries(roles)) {
      const ratio = contrastRatio(colour, wall);
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('the nav links meet AA over their backdrop at every point in the day', () => {
  for (let i = 0; i <= 100; i++) {
    const { bg, tone } = navTone(wallColor(i / 100));
    const link = alphaOver(TONES[tone].fg, NAV_LINK_ALPHA, bg);
    const ratio = contrastRatio(link, bg);
    assert.ok(ratio >= AA, `day ${i / 100}: ${ratio.toFixed(2)}`);
  }
});

test('navTone keeps the wall untouched wherever the wall already passes', () => {
  assert.deepEqual(navTone(WALL.noon), { bg: WALL.noon, tone: 'day' });
  assert.deepEqual(navTone(WALL.night), { bg: WALL.night, tone: 'night' });
});

test('the CSS tokens match the colours the contrast tests check', () => {
  const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
  const token = (name: string) => {
    const match = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
    assert.ok(match, `--${name} missing from tokens.css`);
    return hexToRgb(match[1] as Hex);
  };
  assert.deepEqual(token('wall-noon'), WALL.noon);
  assert.deepEqual(token('wall-night'), WALL.night);
  assert.deepEqual(token('ink'), INK);
  assert.deepEqual(token('marble'), MARBLE);
  assert.deepEqual(token('brass'), BRASS);
  assert.deepEqual(token('ink-brass-day'), BRASS_DAY);
});

test('wallBand fades the room colour in between 6svh and 16svh', () => {
  assert.equal(
    wallBand([70, 38, 22]),
    'linear-gradient(to bottom, rgb(70 38 22 / 0) 6svh, rgb(70 38 22 / 0.156) 8.5svh, ' +
      'rgb(70 38 22 / 0.5) 11svh, rgb(70 38 22 / 0.844) 13.5svh, rgb(70 38 22 / 1) 16svh)',
  );
});

const regions: DayRegion[] = [
  { top: 0, height: 1000, day: 0 }, // centre 500
  { top: 1000, height: 1000, day: 0 }, // centre 1500
  { top: 1840, height: 1000, day: 0.5 }, // centre 2340
  { top: 2680, height: 1000, day: 1 }, // centre 3180
];

test('dayAt holds noon until the first room centre and night after the last', () => {
  assert.equal(dayAt(0, regions), 0);
  assert.equal(dayAt(1500, regions), 0);
  assert.equal(dayAt(5000, regions), 1);
  assert.equal(dayAt(100, []), 0);
});

test('dayAt eases between the centres that bracket y', () => {
  assert.equal(dayAt(2340, regions), 0.5);
  assert.equal(dayAt((2340 + 3180) / 2, regions), 0.75);
  const a = dayAt(1600, regions);
  const b = dayAt(1700, regions);
  assert.ok(a > 0 && a < b && b < 0.5);
});

test('wallAt mirrors the CSS bands: constant inside a room, eased across each band', () => {
  const svh = 10; // 1svh = 10px
  assert.deepEqual(wallAt(500, regions, svh), WALL.noon);
  assert.deepEqual(wallAt(1840 + 60, regions, svh), WALL.noon); // band start of room II
  assert.deepEqual(wallAt(1840 + 160, regions, svh), WALL.dusk); // band end of room II
  assert.deepEqual(wallAt(2600, regions, svh), WALL.dusk);
  assert.deepEqual(wallAt(2680 + 160, regions, svh), WALL.night);
  const mid = wallAt(1840 + 110, regions, svh);
  assert.ok(mid[0] < WALL.noon[0] && mid[0] > WALL.dusk[0]);
});

test('hourAt names the Roman hour, matched to the room kickers', () => {
  assert.deepEqual(hourAt(0), { latin: 'HORA SEXTA', english: 'noon' });
  assert.equal(hourAt(0.19).latin, 'HORA SEXTA');
  assert.equal(hourAt(0.2).latin, 'HORA NONA');
  assert.equal(hourAt(0.5).latin, 'VESPER');
  assert.equal(hourAt(0.75).latin, 'PRIMA VIGILIA');
  assert.deepEqual(hourAt(1), { latin: 'PRIMA VIGILIA', english: 'first watch' });
});

test('daylightVars at noon: noon colonnade only, lamp off, sun at the top of the dial', () => {
  const v = daylightVars(0, false);
  assert.equal(v['--day'], '0');
  assert.equal(v['--col-noon'], '0.4');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--col-night'], '0');
  assert.equal(v['--lamp'], '0');
  assert.equal(v['--dial-x'], '0');
  assert.equal(v['--dial-y'], '0');
  assert.equal(v['--sun'], '1');
  assert.equal(v['--moon'], '0');
  assert.equal(v['--col-y'], '52%');
  assert.equal(v['--col-skew'], '8deg');
});

test('daylightVars at dusk: dusk colonnade at full strength, leaning and high', () => {
  const v = daylightVars(0.5, false);
  assert.equal(v['--col-dusk'], '0.59');
  assert.equal(v['--col-noon'], '0');
  assert.equal(v['--col-night'], '0');
  assert.equal(v['--col-skew'], '38deg');
  assert.equal(v['--col-y'], '4%');
  assert.equal(v['--cast-x'], '6rem');
});

test('daylightVars at night: moonlight, lamp on, crescent moon at the horizon', () => {
  const v = daylightVars(1, false);
  assert.equal(v['--col-night'], '0.18');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--lamp'], '1');
  assert.equal(v['--moon'], '1');
  assert.equal(v['--sun'], '0');
  assert.equal(v['--dial-x'], '16');
  assert.equal(v['--dial-y'], '16');
  assert.equal(v['--cast-x'], '0rem');
});

test('daylightVars under reduced motion: geometry at rest, colour and lamp still follow the day', () => {
  for (const day of [0, 0.3, 0.5, 0.9, 1]) {
    const v = daylightVars(day, true);
    for (const [key, value] of Object.entries(REST_GEOMETRY)) assert.equal(v[key], value);
  }
  assert.equal(daylightVars(1, true)['--lamp'], '1');
  assert.equal(daylightVars(0.5, true)['--col-dusk'], '0.59');
});

test('daylightVars layer strengths never exceed the strongest stripe', () => {
  for (let i = 0; i <= 100; i++) {
    const v = daylightVars(i / 100, false);
    const total = Number(v['--col-noon']) + Number(v['--col-dusk']) + Number(v['--col-night']);
    assert.ok(total <= 0.5901, `day ${i / 100}: ${total}`);
  }
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npm run test:unit`
Expected: FAIL. The two new files cannot find `src/lib/colour.ts` and `src/lib/daylight.ts`.

- [ ] **Step 3: Implement `src/lib/colour.ts`**

```ts
import { clamp, lerp } from './motion-math.ts';

export type Rgb = readonly [number, number, number];
export type Hex = `#${string}`;

export function hexToRgb(hex: Hex): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Invalid hex colour: ${hex}`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Channel-wise blend from a to b, rounded; t is clamped to [0, 1]. */
export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t);
  return [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), Math.round(lerp(a[2], b[2], k))];
}

/** "r g b", for use inside rgb(var(--x)) or rgb(var(--x) / a). */
export const rgbChannels = (c: Rgb): string => c.map((v) => Math.round(v)).join(' ');

const linear = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2 relative luminance. */
export const relativeLuminance = (c: Rgb): number =>
  0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);

/** WCAG 2 contrast ratio, from 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The colour a translucent foreground shows over an opaque background. */
export const alphaOver = (fg: Rgb, alpha: number, bg: Rgb): Rgb => mixRgb(bg, fg, alpha);
```

- [ ] **Step 4: Implement `src/lib/daylight.ts`**

```ts
import { alphaOver, contrastRatio, mixRgb, rgbChannels, type Rgb } from './colour.ts';
import { lerp, smoothstep } from './motion-math.ts';

/** The day runs 0 (noon) → 0.5 (dusk) → 1 (night). */
export type Day = number;
export type Tone = 'day' | 'night';

export const WALL = {
  noon: [200, 186, 158],
  dusk: [70, 38, 22],
  night: [15, 10, 14],
} as const satisfies Record<string, Rgb>;

export const INK: Rgb = [37, 35, 30]; // #25231e
export const MARBLE: Rgb = [233, 223, 201]; // #e9dfc9
export const BRASS: Rgb = [182, 154, 100]; // #b69a64
export const BRASS_DAY: Rgb = [84, 64, 32]; // #544020

/** Text roles per tone: full text, dimmed text (alpha of fg) and the accent (kickers, numerals). */
export const TONES: Record<Tone, { fg: Rgb; dim: number; accent: Rgb }> = {
  day: { fg: INK, dim: 0.78, accent: BRASS_DAY },
  night: { fg: MARBLE, dim: 0.68, accent: BRASS },
};

/** Nav links are drawn at this opacity of the tone's fg. */
export const NAV_LINK_ALPHA = 0.85;
/** WCAG AA for normal-size text. */
export const AA = 4.5;

/** Each room's wall band (where its colour fades in over the room before), in svh from the room's top edge. */
export const BAND_START_SVH = 6;
export const BAND_END_SVH = 16;

export const toneFor = (day: Day): Tone => (day < 0.25 ? 'day' : 'night');

const s1 = (day: Day) => smoothstep(day / 0.5);
const s2 = (day: Day) => smoothstep((day - 0.5) / 0.5);
/** Eased three-point curve: a at noon, b at dusk, c at night. */
const arc = (a: number, b: number, c: number, day: Day) => (day < 0.5 ? lerp(a, b, s1(day)) : lerp(b, c, s2(day)));

/** Wall colour for any point in the day. Rooms use 0, 0.5 and 1 exactly. */
export function wallColor(day: Day): Rgb {
  return day < 0.5 ? mixRgb(WALL.noon, WALL.dusk, s1(day)) : mixRgb(WALL.dusk, WALL.night, s2(day));
}

/** CSS background for a room: transparent above the band, the room's wall below it, smoothstep-eased between. */
export function wallBand(c: Rgb): string {
  const ch = rgbChannels(c);
  const span = BAND_END_SVH - BAND_START_SVH;
  const stops = [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const a = smoothstep(k);
    const at = +(BAND_START_SVH + span * k).toFixed(2);
    return `rgb(${ch} / ${+a.toFixed(3)}) ${at}svh`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

export interface DayRegion {
  /** Document y of the region's top edge, in px. */
  top: number;
  height: number;
  day: Day;
}

/** The day at document position y: eased between the centres of the regions that bracket it. */
export function dayAt(y: number, regions: readonly DayRegion[]): Day {
  if (regions.length === 0) return 0;
  const centre = (r: DayRegion) => r.top + r.height / 2;
  if (y <= centre(regions[0])) return regions[0].day;
  for (let i = 1; i < regions.length; i++) {
    const a = regions[i - 1];
    const b = regions[i];
    if (y <= centre(b)) {
      const span = centre(b) - centre(a);
      return span > 0 ? lerp(a.day, b.day, smoothstep((y - centre(a)) / span)) : b.day;
    }
  }
  return regions[regions.length - 1].day;
}

/** The wall colour actually painted at document y (mirrors wallBand: each room fades in over the one before). */
export function wallAt(y: number, regions: readonly DayRegion[], svhPx: number): Rgb {
  let c: Rgb = WALL.noon;
  for (const r of regions) {
    const start = r.top + BAND_START_SVH * svhPx;
    const span = (BAND_END_SVH - BAND_START_SVH) * svhPx;
    c = mixRgb(c, wallColor(r.day), smoothstep((y - start) / span));
  }
  return c;
}

export interface Hour {
  latin: string;
  english: string;
}

/** Roman hours, matched so each room's hour agrees with its kicker (MERIDIES, VESPER, NOX). */
export function hourAt(day: Day): Hour {
  if (day < 0.2) return { latin: 'HORA SEXTA', english: 'noon' };
  if (day < 0.4) return { latin: 'HORA NONA', english: 'mid-afternoon' };
  if (day < 0.75) return { latin: 'VESPER', english: 'evening' };
  return { latin: 'PRIMA VIGILIA', english: 'first watch' };
}

export interface NavTone {
  bg: Rgb;
  tone: Tone;
}

/** The nav's backdrop: the wall under it, darkened toward night only as far as its links need for AA. */
export function navTone(wall: Rgb): NavTone {
  const passes = (tone: Tone, bg: Rgb) => contrastRatio(alphaOver(TONES[tone].fg, NAV_LINK_ALPHA, bg), bg) >= AA;
  if (passes('day', wall)) return { bg: wall, tone: 'day' };
  for (let k = 0; k <= 1; k += 0.05) {
    const bg = mixRgb(wall, WALL.night, k);
    if (passes('night', bg)) return { bg, tone: 'night' };
  }
  return { bg: WALL.night, tone: 'night' };
}

/** Geometry the colonnade and cast shadow hold under reduced motion (also the CSS defaults). */
export const REST_GEOMETRY = {
  '--col-y': '20%',
  '--col-skew': '16deg',
  '--col-sx': '1',
  '--cast-x': '1.5rem',
  '--cast-y': '2.5rem',
} as const;

const fixed = (v: number, digits = 4) => (+v.toFixed(digits)).toString();

/**
 * Every per-frame CSS custom property the daylight drives, for one point in the day.
 * Colours are never animated: the three colonnade layers (noon, dusk, night) are fixed and crossfade.
 */
export function daylightVars(day: Day, reduced: boolean): Record<string, string> {
  const strength = arc(0.4, 0.59, 0.18, day);
  const moon = smoothstep((day - 0.7) / 0.2);
  const angle = (day * Math.PI) / 2;
  const vars: Record<string, string> = {
    '--day': fixed(day),
    '--col-noon': fixed(strength * (1 - s1(day))),
    '--col-dusk': fixed(strength * s1(day) * (1 - s2(day))),
    '--col-night': fixed(strength * s2(day)),
    '--cast-o': fixed(arc(0.35, 0.5, 0.6, day)),
    '--lamp': fixed(smoothstep((day - 0.7) / 0.25)),
    '--dial-x': fixed(16 * Math.sin(angle), 3),
    '--dial-y': fixed(16 - 16 * Math.cos(angle), 3),
    '--dial-p': fixed(day),
    '--sun': fixed(1 - moon),
    '--moon': fixed(moon),
  };
  if (reduced) return { ...vars, ...REST_GEOMETRY };
  return {
    ...vars,
    '--col-y': `${fixed(arc(52, 4, 30, day), 2)}%`,
    '--col-skew': `${fixed(arc(8, 38, -12, day), 2)}deg`,
    '--col-sx': fixed(arc(0.875, 1.375, 1.125, day), 3),
    '--cast-x': `${fixed(arc(1.5, 6, 0, day), 3)}rem`,
    '--cast-y': `${fixed(arc(3, 1, 2, day), 3)}rem`,
  };
}
```

- [ ] **Step 5: Add the new tokens**

In `src/styles/tokens.css`, add these three lines at the top of the `:root` block (Task 12 rewrites the rest of the file; leave the other tokens alone for now):
```css
  --wall-noon: #c8ba9e;
  --wall-night: #0f0a0e;
  --ink-brass-day: #544020;
```

- [ ] **Step 6: Run and confirm pass**

Run: `npm run test:unit`
Expected: all new tests pass. `wall.test.ts` still passes too, until Step 7 deletes it.

- [ ] **Step 7: Replace each room's wall colour with its time of day**

1. Delete `src/lib/wall.ts` and `tests/unit/wall.test.ts` (`rm`, not `git rm`).
2. `src/content/types.ts`: delete the first line (`import type { Hex } from '../lib/wall.ts';`), and in `interface Scene` replace `wall: Hex;` with:
   ```ts
     /** Time of day for the room: 0 noon, 0.5 dusk, 1 night (spec §4). */
     day: 0 | 0.5 | 1;
   ```
3. `src/content/scenes.ts`: delete the line `import type { Hex } from '../lib/wall.ts';` and the line `export const HERO_WALL: Hex = '#2f281e';` (and the blank line after it). Then replace `wall: '#3a3024',` with `day: 0,`, `wall: '#1b261e',` with `day: 0.5,` and `wall: '#140d12',` with `day: 1,`.
4. `src/sections/Hero.tsx`: delete the line `import { HERO_WALL } from '../content/scenes.ts';` and replace `data-wall={HERO_WALL}` with `data-day="0"`.
5. `src/gallery/Scene.tsx`: replace `data-wall={scene.wall}` with `data-day={scene.day}`.

- [ ] **Step 8: Typecheck, lint, unit tests, E2E**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass. Nothing visible changes yet: `--wall` still holds the hero colour (Task 12 replaces it).

- [ ] **Step 9: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: daylight maths and the rooms' time of day`).

---

### Task 12: Day tones, room walls and text plates

The wall stops being one colour. Each room paints its own wall (noon, dusk, night) as plain CSS, and the next room's colour fades in across the 10svh band where it rises over the room before, where no text sits. Text takes the tone of its room: dark ink in the hero and Room I, marble in Rooms II and III. Each text block gets a "plate": a soft-edged patch of its room's own wall behind it, invisible on its own, so that the colonnade and lamp light (Tasks 13 and 14) fade out around the words. This is the readability guarantee of spec §4.4.

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/global.css`
- Modify: `src/sections/Hero.tsx`, `src/sections/Hero.module.css`, `src/sections/Nav.tsx`, `src/sections/Nav.module.css`
- Modify: `src/gallery/Scene.tsx`, `src/gallery/Scene.module.css`, `src/gallery/Legend.module.css`
- Create: `tests/e2e/tones.spec.ts`

**Interfaces:**
- Consumes: `wallColor`, `wallBand`, `toneFor` (Task 11); `rgbChannels` (Task 11).
- Produces:
  - Tone roles as CSS custom properties: `--fg`, `--fg-dim`, `--accent`, `--hair`, `--ghost`, `--focus`. They are night-tone by default and swapped by any `[data-tone='day']` ancestor.
  - `--room-wall` ("r g b") on each scene section.
  - `--nav-bg` ("r g b", default noon) read by the nav backdrop. `<nav data-nav data-tone="day">`: Task 13 drives both.
  - `.text` sits at `z-index: 2` above the art column (Task 14's lamp pool must stay under text).

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/tones.spec.ts`:
```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const ROOMS = [
  { id: 'ars-amatoria', tone: 'day', wall: '200 186 158', title: 'rgb(37, 35, 30)' },
  { id: 'apollo-daphne', tone: 'night', wall: '70 38 22', title: 'rgb(233, 223, 201)' },
  { id: 'pyramus-thisbe', tone: 'night', wall: '15 10 14', title: 'rgb(233, 223, 201)' },
] as const;

async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

test('the hero is noon: pale stone wall and dark ink', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header[data-tone="day"][data-day="0"]')).toHaveCount(1);
  const html = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  expect(html).toBe('rgb(200, 186, 158)');
  await expect(page.locator('h1')).toHaveCSS('color', 'rgb(37, 35, 30)');
});

for (const room of ROOMS) {
  test(`room ${room.id} paints its own wall, text tone and text plate`, async ({ page }) => {
    await page.goto('/');
    const scene = page.locator(`#scene-${room.id}`);
    await expect(scene).toHaveAttribute('data-tone', room.tone);
    const wall = await scene.evaluate((el) => getComputedStyle(el).getPropertyValue('--room-wall').trim());
    expect(wall).toBe(room.wall);
    const image = await scene.evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(image).toContain('linear-gradient');
    const title = scene.locator('h2');
    await expect(title).toHaveCSS('color', room.title);
    const plate = await title.evaluate((el) => getComputedStyle(el.parentElement!, '::before').content);
    expect(plate).not.toBe('none');
  });
}

test.describe('contrast in every room', () => {
  test.use({ reducedMotion: 'reduce' });
  for (const room of ROOMS) {
    test(`no contrast violations with ${room.id} centred`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).exclude('[data-decorative]').analyze();
      expect(results.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))).toEqual([]);
    });
  }
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/tones.spec.ts --project=chromium`
Expected: FAIL. The hero has no `data-tone`, the html background is the old dark wall, and the scenes have no `--room-wall`.

- [ ] **Step 3: Tokens**

Replace the whole of `src/styles/tokens.css` with:
```css
:root {
  --wall-noon: #c8ba9e;
  --wall-night: #0f0a0e;

  --marble: #e9dfc9;
  --marble-dim: rgb(233 223 201 / 0.68);
  --brass: #b69a64;
  --paper: #f0e9d9;
  --ink: #25231e;
  --ink-dim: rgb(37 35 30 / 0.7);
  --ink-brass: #7a6236;
  --ink-brass-day: #544020;
  --moulding: 8px;

  /* Tone roles. The night tone (marble on dark walls) is the default; [data-tone='day'] swaps them.
     The values are checked for WCAG AA against each room's wall by tests/unit/daylight.test.ts. */
  --fg: var(--marble);
  --fg-dim: var(--marble-dim);
  --accent: var(--brass);
  --hair: rgb(233 223 201 / 0.16);
  --ghost: rgb(233 223 201 / 0.05);
  --focus: var(--brass);

  --font-display: 'Cormorant Garamond', 'Iowan Old Style', Georgia, serif;
  --font-body: 'EB Garamond', 'Iowan Old Style', Georgia, serif;
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --nav-h: 3.5rem;
  --gutter: clamp(1rem, 5vw, 5rem);
}

/* Noon: the hero and Room I (dark ink on pale stone). */
[data-tone='day'] {
  --fg: var(--ink);
  --fg-dim: rgb(37 35 30 / 0.78);
  --accent: var(--ink-brass-day);
  --hair: rgb(37 35 30 / 0.2);
  --ghost: rgb(37 35 30 / 0.06);
  --focus: var(--ink-brass-day);
}

[data-tone] {
  color: var(--fg);
}
```

- [ ] **Step 4: Global styles**

In `src/styles/global.css`, replace the `html` and `body` rules with:
```css
html {
  background: var(--wall-noon);
  color: var(--fg);
  scrollbar-gutter: stable;
  scroll-behavior: smooth;
  /* WebKit's scroll anchoring reads scroll-linked parallax transforms (hero lift, scene drift) as
     layout shifts and moves the scroll position to compensate. Off for the whole page. */
  overflow-anchor: none;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  /* Each room paints its own wall (Scene.tsx). The body only shows above the first room (the hero:
     noon) and below the last (under the library's rise: night). Rooms are opaque in between. */
  background: linear-gradient(var(--wall-noon) 50%, var(--wall-night) 50%);
  font: 400 1.125rem/1.55 var(--font-body);
  -webkit-font-smoothing: antialiased;
}
```
Leave the `:focus-visible` rule as it is: `--focus` now comes from the tone.

- [ ] **Step 5: The hero takes the day tone**

`src/sections/Hero.tsx`: change the opening tag to
```tsx
    <header className={styles.hero} data-day="0" data-tone="day">
```

`src/sections/Hero.module.css`: make these replacements.
- In `.rule`: `background: var(--brass);` → `background: var(--accent);`
- In `.desc`: `color: var(--marble-dim);` → `color: var(--fg-dim);`
- In `.primary`: `border: 1px solid rgb(182 154 100 / 0.75);` → `border: 1px solid color-mix(in srgb, var(--accent) 75%, transparent);`
- In `.primary:hover`: `background: rgb(182 154 100 / 0.14);` → `background: color-mix(in srgb, var(--accent) 14%, transparent);`
- In `.secondary`: `color: var(--marble-dim);` → `color: var(--fg-dim);`

- [ ] **Step 6: Rooms paint their wall and tone**

`src/gallery/Scene.tsx`:
1. Add the imports:
   ```tsx
   import { rgbChannels } from '../lib/colour.ts';
   import { toneFor, wallBand, wallColor } from '../lib/daylight.ts';
   ```
2. Before `return`, add:
   ```tsx
     const wall = wallColor(scene.day);
     const roomStyle = {
       zIndex: layer,
       '--room-wall': rgbChannels(wall),
       backgroundImage: wallBand(wall),
     } as CSSProperties;
   ```
   and add `type CSSProperties` to the `react` import (`import { useRef, type CSSProperties } from 'react';`).
3. On the `<section>`, replace `style={{ zIndex: layer }}` with `style={roomStyle}` and add `data-tone={toneFor(scene.day)}` after `data-day={scene.day}`.

`src/gallery/Scene.module.css`: make these replacements.
- In `.stage`: replace `gap: clamp(1.5rem, 4vw, 4.5rem);` with
  ```css
  --gap: clamp(1.5rem, 4vw, 4.5rem);
  gap: var(--gap);
  ```
- In `.far`: `color: rgb(233 223 201 / 0.05);` → `color: var(--ghost);`
- Replace the `.artcol, .text` rule with:
  ```css
  .artcol,
  .text {
    position: relative;
    z-index: 1;
    pointer-events: auto;
  }

  /* Text above the art column, so the lamp's pool of light (ArtPlane) never lies over words. */
  .text {
    z-index: 2;
  }
  ```
- In `.tomb`: `color: var(--marble-dim);` → `color: var(--fg-dim);`, and add `position: relative;` and `z-index: 0;` to the rule (the plate below needs its own stacking context).
- In `.tomb b`: `color: var(--marble);` → `color: var(--fg);`
- In `.tomb a`: `color: var(--marble-dim);` → `color: var(--fg-dim);`
- In `.kicker`: `color: var(--brass);` → `color: var(--accent);`
- In `.tagline`, `.lede` and `.epigraph`: `color: var(--marble-dim);` → `color: var(--fg-dim);`
- In `.epigraph`: `border-left: 1px solid rgb(182 154 100 / 0.5);` → `border-left: 1px solid color-mix(in srgb, var(--accent) 50%, transparent);`
- Append the plates:
  ```css
  /* Text plates: a patch of this room's own wall behind each text block, opaque over the text and
     fading out around it. The wall is flat inside a room, so a plate is invisible on its own; it hides
     the colonnade stripes and the lamp's glow from behind words, which keeps every text role at the
     contrast tests/unit/daylight.test.ts checks. The side fade stays within half the column gap, so a
     plate never reaches the painting. */
  .text::before,
  .tomb::before {
    --fade-x: calc(var(--gap) / 2);
    --fade-y: var(--plate-top, 2.5rem);
    content: '';
    position: absolute;
    inset: calc(-1 * var(--fade-y)) calc(-1 * var(--fade-x)) -2.5rem;
    z-index: -1;
    background: rgb(var(--room-wall));
    mask-image:
      linear-gradient(90deg, transparent, #000 var(--fade-x), #000 calc(100% - var(--fade-x)), transparent),
      linear-gradient(transparent, #000 var(--fade-y), #000 calc(100% - 2.5rem), transparent);
    mask-composite: intersect;
    pointer-events: none;
  }

  /* The credit line sits just under the frame: its plate must not rise over the painting. */
  .tomb {
    --plate-top: 0.6rem;
  }
  ```

`src/gallery/Legend.module.css`: make these replacements.
- In `.legend`: `border-top: 1px solid rgb(233 223 201 / 0.16);` → `border-top: 1px solid var(--hair);`
- In `.item:hover`: `background: rgb(233 223 201 / 0.05);` → `background: var(--ghost);`
- In `.numeral`: `color: var(--brass);` → `color: var(--accent);`
- In `.work`: `color: var(--marble-dim);` → `color: var(--fg-dim);`

- [ ] **Step 7: The nav reads its backdrop and tone**

`src/sections/Nav.tsx`: change the opening tag to
```tsx
    <nav className={styles.nav} aria-label="Exhibition" data-nav="" data-tone="day">
```

`src/sections/Nav.module.css`: make these replacements.
- In `.nav`: `background: linear-gradient(var(--wall) 35%, transparent);` →
  ```css
  /* Opaque through the link row, so the links' contrast depends only on --nav-bg (daylight navTone). */
  background: linear-gradient(rgb(var(--nav-bg, 200 186 158)) 62%, transparent);
  ```
- In `.menuButton`: `border: 1px solid rgb(182 154 100 / 0.6);` → `border: 1px solid color-mix(in srgb, var(--accent) 60%, transparent);`
- Leave `.menu` as it is: the popover keeps its own dark panel and marble text in every tone.

- [ ] **Step 8: Run and confirm pass**

Run: `npx playwright test tests/e2e/tones.spec.ts`
Expected: all pass on chromium, webkit and iphone.

If axe reports a violation, fix its cause (a colour that still reads `--marble`, `--marble-dim` or `--brass` where a tone role belongs). Do not exclude elements other than `[data-decorative]`.

- [ ] **Step 9: Look at it**

In `npm run dev`, scroll the whole page:
- The hero and Room I are pale stone with dark ink.
- Between Rooms I and II, the burnt-amber wall fades in across a short band where Room II rises. No text sits in the band.
- Room III is near-black. Below it, the page stays night.
- At 390px wide, the bands still fall between the rooms, not over any text.

The nav stays pale until Task 13 drives it.

- [ ] **Step 10: Typecheck, lint, all tests**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass.

- [ ] **Step 11: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: day tones, room walls and text plates`).

---

### Task 13: Daylight from scroll: the colonnade and the nav

One hook turns the scroll position into the day and writes it to CSS custom properties on `<html>`, once per scroll frame and with no React state. Each room gets a colonnade: soft stripes of sunlight and column shadow from a Roman portico (*Ars* 1.67). They are drawn as three fixed layers (noon white, dusk gold, night silver-blue moonlight) that only crossfade (opacity) and move (transform). The nav's backdrop follows the wall under it, nudged darker where its links need contrast, and its tone flips.

**Files:**
- Create: `src/gallery/useDaylight.ts`, `src/gallery/Colonnade.tsx`, `src/gallery/Colonnade.module.css`
- Create: `tests/e2e/daylight.spec.ts`
- Modify: `src/App.tsx`, `src/gallery/Scene.tsx`

**Interfaces:**
- Consumes: `dayAt`, `wallAt`, `navTone`, `daylightVars`, `DayRegion`, `Tone` (Task 11); `rgbChannels` (Task 11); `data-day` on the hero and scenes (Task 11); `[data-nav]` and `--nav-bg` (Task 12).
- Produces:
  - `useDaylight(): void`, called once from `App`.
  - On `<html>`, every key of `daylightVars` (`--day`, `--col-*`, `--cast-*`, `--lamp`, `--dial-*`, `--sun`, `--moon`) and `--nav-bg`. `[data-nav]`'s `data-tone` is kept current.
  - `Colonnade({ variant: 'wall' | 'moulding' })`. Each variant renders a `data-colonnade` element; Task 14 uses the `moulding` variant.

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/daylight.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';

async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

const cssVar = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

/** Scrolls so the viewport's top edge sits `fraction` of a viewport height below the element's top. */
async function topInto(page: Page, selector: string, fraction: number) {
  await page.locator(selector).evaluate((el, f) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + f * window.innerHeight, behavior: 'instant' });
  }, fraction);
}

test('the day follows scroll: noon at the top, dusk in Room II, night in Room III', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 1);
  await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.5);
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeGreaterThan(0.95);
  await expect.poll(async () => Number(await cssVar(page, '--col-night'))).toBeGreaterThan(0.15);
});

test('every room has a decorative colonnade', async ({ page }) => {
  await page.goto('/');
  const layers = page.locator('[data-scene] > [data-colonnade="wall"]');
  await expect(layers).toHaveCount(3);
  for (const layer of await layers.all()) await expect(layer).toHaveAttribute('aria-hidden', 'true');
});

test('the nav takes the tone of the wall under it', async ({ page }) => {
  const nav = page.locator('nav[data-nav]');
  await page.goto('/');
  await expect(nav).toHaveAttribute('data-tone', 'day');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('200 186 158');
  // Past Room III's wall band (its top 16svh), so the wall under the nav is pure night.
  await topInto(page, '#scene-pyramus-thisbe', 0.3);
  await expect(nav).toHaveAttribute('data-tone', 'night');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  await expect(nav.getByRole('link', { name: 'OVIDIUS' })).toHaveCSS('color', 'rgb(233, 223, 201)');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the light changes colour but the stripes hold still', async ({ page }) => {
    await page.goto('/');
    await centreOn(page, '#scene-apollo-daphne');
    await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.5);
    expect(await cssVar(page, '--col-skew')).toBe('16deg');
    expect(await cssVar(page, '--col-y')).toBe('20%');
  });
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/daylight.spec.ts --project=chromium`
Expected: FAIL. `--day` is empty and there are no colonnade layers.

- [ ] **Step 3: The hook**

`src/gallery/useDaylight.ts`:
```ts
import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayAt, daylightVars, navTone, wallAt, type DayRegion, type Tone } from '../lib/daylight.ts';

function measureRegions(): DayRegion[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-day]'), (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height, day: Number(el.dataset.day) };
  }).sort((a, b) => a.top - b.top);
}

/**
 * The day, from scroll: once per scroll frame, writes daylightVars to <html>, and the nav's backdrop
 * and tone. No React state. Under reduced motion the colours and the lamp still follow the day;
 * daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const regions = useRef<DayRegion[]>([]);
  const navToneNow = useRef<Tone | null>(null);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const vh = window.innerHeight;
      const day = dayAt(top + vh / 2, regions.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const nav = document.querySelector<HTMLElement>('[data-nav]');
      if (nav) {
        const { bg, tone } = navTone(wallAt(top + nav.offsetHeight / 2, regions.current, vh / 100));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (tone !== navToneNow.current) {
          navToneNow.current = tone;
          nav.dataset.tone = tone;
        }
      }
    },
    [reduced],
  );

  useEffect(() => {
    const measure = () => {
      regions.current = measureRegions();
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    return () => observer.disconnect();
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
```

- [ ] **Step 4: The colonnade**

`src/gallery/Colonnade.tsx`:
```tsx
import styles from './Colonnade.module.css';

/**
 * Sunlight and column shadow from a portico (Ars 1.67): three fixed layers (noon, dusk, night)
 * that only crossfade and move. Their opacities and geometry come from daylightVars via useDaylight.
 */
export function Colonnade({ variant }: { variant: 'wall' | 'moulding' }) {
  return (
    <div className={styles[variant]} aria-hidden="true" data-decorative="" data-colonnade={variant}>
      <div className={`${styles.stripes} ${styles.noon}`} />
      <div className={`${styles.stripes} ${styles.dusk}`} />
      <div className={`${styles.stripes} ${styles.night}`} />
    </div>
  );
}
```

`src/gallery/Colonnade.module.css`:
```css
.wall,
.moulding {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

/* Fades in with the room's wall band (daylight BAND_START_SVH / BAND_END_SVH), so a room's light
   never falls on the room before it. */
.wall {
  mask-image: linear-gradient(transparent 6svh, #000 16svh);
}

/* Only the moulding ring around the canvas (the mount's padding): the light never touches the painting. */
.moulding {
  padding: var(--moulding);
  mask-image: linear-gradient(#000 0 0), linear-gradient(#000 0 0);
  mask-clip: content-box, border-box;
  mask-composite: exclude;
}

.stripes {
  position: absolute;
  inset: 0 -40%;
  /* The defaults equal daylight REST_GEOMETRY: the page before scripts run, and reduced motion. */
  transform: translateY(var(--col-y, 20%)) skewX(var(--col-skew, 16deg)) scaleX(var(--col-sx, 1));
  mask-image: linear-gradient(transparent, #000 12%, #000 80%, transparent);
  mix-blend-mode: screen;
  will-change: transform, opacity;
}

/* Soft edges are baked into each gradient: no filter runs per frame. Period 80px; scaleX varies it. */
.noon {
  opacity: var(--col-noon, 0.4);
  background: repeating-linear-gradient(
    90deg,
    transparent 0,
    rgb(255 247 228) 6px,
    rgb(255 247 228) 37px,
    transparent 43px,
    transparent 80px
  );
}

.dusk {
  opacity: var(--col-dusk, 0);
  background: repeating-linear-gradient(
    90deg,
    transparent 0,
    rgb(255 160 80) 12px,
    rgb(255 160 80) 45px,
    transparent 57px,
    transparent 80px
  );
}

.night {
  opacity: var(--col-night, 0);
  background: repeating-linear-gradient(
    90deg,
    transparent 0,
    rgb(150 172 230) 12px,
    rgb(150 172 230) 26px,
    transparent 38px,
    transparent 80px
  );
}
```

- [ ] **Step 5: Put a colonnade in every room**

`src/gallery/Scene.tsx`: import it (`import { Colonnade } from './Colonnade.tsx';`) and render it as the section's first child, before the anchor `<span>`:
```tsx
      <Colonnade variant="wall" />
```
The section has a `z-index`, so it isolates blending: the stripes screen against the room's own wall. The `.stage` comes later in the DOM and paints above them. The text plates (Task 12) hide them behind words.

- [ ] **Step 6: Call the hook**

`src/App.tsx`: add `import { useDaylight } from './gallery/useDaylight.ts';` and call `useDaylight();` on the line after `const trigger = useRef<HTMLElement | null>(null);`.

- [ ] **Step 7: Run and confirm pass**

Run: `npx playwright test tests/e2e/daylight.spec.ts tests/e2e/tones.spec.ts tests/e2e/gallery.spec.ts`
Expected: all pass on all three projects.

- [ ] **Step 8: Look at it**

In `npm run dev`, scroll from the hero to the end of Room III:
- **Noon (Room I):** short, near-upright white stripes on the lower part of the wall.
- **Dusk (Room II):** the stripes climb the wall, lean steeply, widen and turn gold.
- **Night (Room III):** faint, cool silver-blue moonlight stripes.
- Text never has stripes behind it; they fade out around each text block.
- The nav's backdrop matches the wall under it, and its text turns from ink to marble as dusk arrives.
- No stutter while scrolling: only transform and opacity change per frame. Check a performance recording if unsure.

With macOS "Reduce motion" on, the stripes keep one angle and position while their colour still changes.

- [ ] **Step 9: Typecheck, lint, all tests**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass.

- [ ] **Step 10: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: daylight from scroll, with the colonnade and nav`).

---

### Task 14: Light on the art: moulding, cast shadow and picture lamp

Each painting sits in a slim dark moulding. The colonnade stripes cross the moulding but never the canvas. The painting's cast shadow on the wall follows the light: short and dropping at noon, long and sideways at dusk, short and straight down under the lamp at night. A small brass picture light above each frame switches on at nightfall and pools warm light on the wall and moulding. **Painting colours are never tinted:** nothing new is drawn over the canvas.

**Files:**
- Modify: `src/gallery/ArtPlane.tsx`, `src/gallery/ArtPlane.module.css`, `src/gallery/Scene.module.css`
- Create: `tests/e2e/art-light.spec.ts`

**Interfaces:**
- Consumes: `Colonnade` (Task 13); `--cast-x`, `--cast-y`, `--cast-o`, `--lamp` written by `useDaylight` (Task 13); `--moulding` (Task 12).
- Produces: `[data-mount]` wrapping each `[data-frame]`; `[data-cast]` and `[data-lamp]` inside it. `frameRef` still points at `[data-frame]`, so the scroll choreography and hotspots are unchanged.

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/art-light.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';

async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

const cssVar = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

test('each painting sits in an 8px moulding', async ({ page }) => {
  await page.goto('/');
  const mounts = page.locator('[data-mount]');
  await expect(mounts).toHaveCount(3);
  for (const mount of await mounts.all()) {
    const m = (await mount.boundingBox())!;
    const f = (await mount.locator('[data-frame]').boundingBox())!;
    expect(Math.abs(f.x - m.x - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(f.y - m.y - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.x + m.width - (f.x + f.width) - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.y + m.height - (f.y + f.height) - 8)).toBeLessThanOrEqual(1);
    await expect(mount.locator('[data-colonnade="moulding"]')).toHaveAttribute('aria-hidden', 'true');
    await expect(mount.locator('[data-lamp]')).toHaveAttribute('aria-hidden', 'true');
  }
});

test('nothing tints the canvas', async ({ page }) => {
  await page.goto('/');
  for (const img of await page.locator('[data-frame] img').all()) {
    await expect(img).toHaveCSS('filter', 'none');
    await expect(img).toHaveCSS('mix-blend-mode', 'normal');
  }
});

test('the lamp is off by day and on at night', async ({ page }) => {
  await page.goto('/');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.9);
  const lamp = page.locator('#scene-pyramus-thisbe [data-lamp]');
  const glow = await lamp.evaluate((el) => Number(getComputedStyle(el, '::after').opacity));
  expect(glow).toBeGreaterThan(0.9);
});

test('the cast shadow swings with the light', async ({ page }) => {
  await page.goto('/');
  const cast = page.locator('#scene-apollo-daphne [data-cast]');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--cast-x')).toBe('1.5rem');
  const noon = await cast.evaluate((el) => getComputedStyle(el).transform);
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => parseFloat(await cssVar(page, '--cast-x'))).toBeGreaterThan(5);
  const dusk = await cast.evaluate((el) => getComputedStyle(el).transform);
  expect(dusk).not.toBe(noon);
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/art-light.spec.ts --project=chromium`
Expected: FAIL. There are no `[data-mount]` elements.

- [ ] **Step 3: Mount the painting**

`src/gallery/ArtPlane.tsx`:
1. Add `import { Colonnade } from './Colonnade.tsx';`.
2. Wrap the existing frame `<div ref={frameRef} …>…</div>` (leave its contents unchanged) so that the component returns:
   ```tsx
     <div className={styles.mount} data-mount="">
       <div className={styles.cast} aria-hidden="true" data-cast="" />
       <div className={styles.pool} aria-hidden="true" />
       <span className={styles.lamp} aria-hidden="true" data-lamp="" />
       <div ref={frameRef} className={styles.frame} data-frame="">
         {/* …the existing plane, image, shade, glow and hotspots, unchanged… */}
       </div>
       <div className={styles.glint} aria-hidden="true" />
       <Colonnade variant="moulding" />
     </div>
   ```

- [ ] **Step 4: Moulding, shadow and lamp styles**

`src/gallery/ArtPlane.module.css`:
- Replace the `.frame` rule with:
  ```css
  .frame {
    position: relative;
    width: min(calc(100cqi - 2 * var(--moulding)), calc(var(--maxh) * var(--arn)));
    aspect-ratio: var(--arn);
    overflow: hidden;
    container-type: inline-size;
    background: #000;
  }
  ```
- Add, before `.plane`:
  ```css
  /* The moulding: the mount's padding ring around the canvas. No z-index, so the cast shadow and the
     lamp pool (z-index -1) paint behind it, on the wall, inside the art column's stacking context. */
  .mount {
    position: relative;
    padding: var(--moulding);
    background: linear-gradient(135deg, #2a1f15, #120d09);
  }

  /* The cast shadow: a pre-blurred block that only moves and fades (no per-frame paint). */
  .cast {
    position: absolute;
    inset: 0;
    z-index: -1;
    background: #000;
    filter: blur(2.5rem);
    opacity: var(--cast-o, 0.45);
    transform: translate(var(--cast-x, 1.5rem), var(--cast-y, 2.5rem));
    will-change: transform, opacity;
    pointer-events: none;
  }

  /* The lamp's pool of warm light on the wall, behind the mount. It falls on the wall only. Text sits
     above the art column and its plate hides the pool behind words. */
  .pool {
    position: absolute;
    inset: -12% -12% 35%;
    z-index: -1;
    background: radial-gradient(
      60% 70% at 50% 8%,
      rgb(255 204 140 / 0.55),
      rgb(255 190 120 / 0.18) 55%,
      transparent 80%
    );
    opacity: var(--lamp, 0);
    pointer-events: none;
  }

  /* The brass picture light: visible by day, lit at night. */
  .lamp {
    position: absolute;
    top: -0.9rem;
    left: 50%;
    width: clamp(4rem, 22%, 9rem);
    height: 0.55rem;
    translate: -50% 0;
    border-radius: 0.15rem 0.15rem 0.5rem 0.5rem;
    background: linear-gradient(#d9c08a, #7d6336);
    box-shadow: 0 0.15rem 0.35rem rgb(0 0 0 / 0.45);
    pointer-events: none;
  }

  /* Its glow reaches down to the canvas's top edge and stops there. */
  .lamp::after {
    content: '';
    position: absolute;
    inset: 100% -10% auto;
    height: calc(0.35rem + var(--moulding));
    background: radial-gradient(50% 100% at 50% 0, rgb(255 226 170 / 0.9), transparent);
    opacity: var(--lamp, 0);
  }

  /* Warm light on the moulding: an inset ring exactly the moulding's width, so the canvas is untouched. */
  .glint {
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 var(--moulding) rgb(255 200 130 / 0.35);
    opacity: var(--lamp, 0);
    pointer-events: none;
  }
  ```

`src/gallery/Scene.module.css`: in `.tomb`, replace `width: min(100cqi, calc(var(--maxh) * var(--arn)));` with
```css
  width: min(100cqi, calc(var(--maxh) * var(--arn) + 2 * var(--moulding)));
```
so the credit line spans the moulding.

- [ ] **Step 5: Run and confirm pass**

Run: `npx playwright test tests/e2e/art-light.spec.ts tests/e2e/gallery.spec.ts tests/e2e/tones.spec.ts`
Expected: all pass on all three projects. The gallery's hotspot and label-containment tests still measure `[data-frame]`, which is unchanged inside.

- [ ] **Step 6: Look at it**

In `npm run dev`:
- **Noon:** each painting has a dark moulding, and the stripes cross it but stop at the canvas edge. The shadow is short and falls down and slightly right.
- **Dusk (Room II):** the shadow stretches far to the side.
- **Night (Room III):** the brass lamp above *Thisbe* glows, a warm pool lights the wall above and around the frame, and the shadow drops straight down. The painting's colours look exactly as they do by day.
- The lamp pool never shows behind the text column.

- [ ] **Step 7: Typecheck, lint, all tests**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass.

- [ ] **Step 8: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: moulding, cast shadow and picture lamp`).

---

### Task 15: The day dial and the Roman hours

The nav names the journey. A small half-circle dial sits beside the OVIDIUS mark. Its dot moves from the top of the arc (noon) down to the horizon (night), and the arc it has travelled is drawn in the accent colour, so the dial also works as a progress bar. The dot is a sun that turns into a crescent moon as night falls. Beside the dial is the Roman hour: HORA SEXTA, HORA NONA, VESPER, PRIMA VIGILIA. On desktop an English gloss follows it ("HORA SEXTA · noon").

Both are decorative (`aria-hidden`): each room's heading already names its hour, and announcing every change would be noise. Neither takes focus.

**Files:**
- Create: `src/sections/DayDial.tsx`, `src/sections/DayDial.module.css`
- Create: `tests/e2e/dial.spec.ts`
- Modify: `src/sections/Nav.tsx`, `src/sections/Nav.module.css`, `src/gallery/useDaylight.ts`

**Interfaces:**
- Consumes: `hourAt` (Task 11); `--dial-x`, `--dial-y`, `--dial-p`, `--sun`, `--moon` (written by `useDaylight`, Task 13).
- Produces: `DayDial()`; `[data-dial]`, `[data-hour]`, `[data-hour-latin]`, `[data-hour-english]`.

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/dial.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';

async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

test('the hour follows the day', async ({ page }) => {
  await page.goto('/');
  const latin = page.locator('[data-hour-latin]');
  await expect(latin).toHaveText('HORA SEXTA');
  await centreOn(page, '#scene-apollo-daphne');
  await expect(latin).toHaveText('VESPER');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(latin).toHaveText('PRIMA VIGILIA');
  await expect(page.locator('[data-hour-english]')).toHaveText('first watch');
});

test('the dial is decorative and never takes focus', async ({ page }) => {
  await page.goto('/');
  const dial = page.locator('nav [data-dial]');
  await expect(dial).toHaveAttribute('aria-hidden', 'true');
  expect(await dial.locator('a, button, [tabindex]').count()).toBe(0);
});

test('on a very narrow phone the hour hides but the dial stays', async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 700 });
  await page.goto('/');
  await expect(page.locator('[data-dial] svg')).toBeVisible();
  await expect(page.locator('[data-hour]')).toBeHidden();
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/dial.spec.ts --project=chromium`
Expected: FAIL. There is no `[data-hour-latin]`.

- [ ] **Step 3: The dial**

`src/sections/DayDial.tsx`:
```tsx
import styles from './DayDial.module.css';

/**
 * The sun's path from noon (top of the arc) to night (the horizon), with the Roman hour beside it.
 * Decorative: each room's heading already names its hour. useDaylight moves it and sets the hour.
 */
export function DayDial() {
  return (
    <span className={styles.dial} aria-hidden="true" data-dial="">
      <svg className={styles.svg} viewBox="0 0 40 22" width="40" height="22">
        <line className={styles.horizon} x1="1" y1="20" x2="39" y2="20" />
        <path className={styles.track} d="M4 20 A16 16 0 0 1 36 20" />
        <path className={styles.travelled} d="M20 4 A16 16 0 0 1 36 20" pathLength={1} />
        <g className={styles.body}>
          <circle className={styles.sun} cx="20" cy="4" r="2.6" />
          <path className={styles.moon} d="M21.4 1.58 A2.8 2.8 0 1 0 21.4 6.42 A2.6 2.6 0 0 1 21.4 1.58 Z" />
        </g>
      </svg>
      <span className={styles.hour} data-hour="">
        <span lang="la" data-hour-latin="">
          HORA SEXTA
        </span>
        <span className={styles.gloss}>
          {' · '}
          <span data-hour-english="">noon</span>
        </span>
      </span>
    </span>
  );
}
```

`src/sections/DayDial.module.css`:
```css
.dial {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-right: auto;
}

.svg {
  display: block;
  overflow: visible;
}

.horizon,
.track {
  fill: none;
  stroke: currentColor;
  stroke-width: 1;
  opacity: 0.35;
}

.track {
  stroke-dasharray: 1.5 2;
}

/* pathLength=1, so --dial-p (0..1) is the share of the noon→night quarter already travelled. */
.travelled {
  fill: none;
  stroke: var(--accent);
  stroke-width: 1.5;
  stroke-dasharray: var(--dial-p, 0) 1;
}

/* The svg is drawn at 1 user unit = 1px, so --dial-x/--dial-y (user units) become px. */
.body {
  transform: translate(calc(var(--dial-x, 0) * 1px), calc(var(--dial-y, 0) * 1px));
}

.sun {
  fill: var(--accent);
  opacity: var(--sun, 1);
}

.moon {
  fill: currentColor;
  opacity: var(--moon, 0);
}

.hour {
  font: 500 0.72rem/1 var(--font-body);
  letter-spacing: 0.2em;
  white-space: nowrap;
}

.hour[data-changed] {
  animation: hour-in 0.4s var(--ease-out);
}

@keyframes hour-in {
  from {
    opacity: 0;
  }
}

.gloss {
  font-style: italic;
  letter-spacing: 0.04em;
  text-transform: none;
}

@media (max-width: 760px) {
  .gloss {
    display: none;
  }
}

@media (max-width: 360px) {
  .hour {
    display: none;
  }
}
```

- [ ] **Step 4: Put it in the nav**

`src/sections/Nav.tsx`: import it (`import { DayDial } from './DayDial.tsx';`) and render `<DayDial />` right after the OVIDIUS link.

`src/sections/Nav.module.css`: in `.brand`, delete `margin-right: auto;` (the dial now pushes the links to the right).

- [ ] **Step 5: Set the hour from the hook**

Replace the whole of `src/gallery/useDaylight.ts` with:
```ts
import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayAt, daylightVars, hourAt, navTone, wallAt, type DayRegion, type Tone } from '../lib/daylight.ts';

function measureRegions(): DayRegion[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-day]'), (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height, day: Number(el.dataset.day) };
  }).sort((a, b) => a.top - b.top);
}

/** Writes the hour into the dial, only when it changes, and replays its fade-in. */
function showHour(latin: string, english: string): void {
  const label = document.querySelector<HTMLElement>('[data-hour]');
  if (!label) return;
  label.querySelector('[data-hour-latin]')!.textContent = latin;
  label.querySelector('[data-hour-english]')!.textContent = english;
  delete label.dataset.changed;
  void label.offsetWidth; // restart the CSS animation
  label.dataset.changed = '';
}

/**
 * The day, from scroll: once per scroll frame, writes daylightVars to <html>, the nav's backdrop
 * and tone, and the dial's hour. No React state. Under reduced motion the colours and the lamp still
 * follow the day; daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const regions = useRef<DayRegion[]>([]);
  const navToneNow = useRef<Tone | null>(null);
  const hourNow = useRef<string | null>(null);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const vh = window.innerHeight;
      const day = dayAt(top + vh / 2, regions.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const nav = document.querySelector<HTMLElement>('[data-nav]');
      if (nav) {
        const { bg, tone } = navTone(wallAt(top + nav.offsetHeight / 2, regions.current, vh / 100));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (tone !== navToneNow.current) {
          navToneNow.current = tone;
          nav.dataset.tone = tone;
        }
      }

      const hour = hourAt(day);
      if (hour.latin !== hourNow.current) {
        hourNow.current = hour.latin;
        showHour(hour.latin, hour.english);
      }
    },
    [reduced],
  );

  useEffect(() => {
    const measure = () => {
      regions.current = measureRegions();
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    return () => observer.disconnect();
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
```

- [ ] **Step 6: Run and confirm pass**

Run: `npx playwright test tests/e2e/dial.spec.ts tests/e2e/daylight.spec.ts tests/e2e/shell.spec.ts`
Expected: all pass on all three projects.

- [ ] **Step 7: Look at it**

In `npm run dev`:
- At the top, the dial shows a small sun at the top of its arc, next to "HORA SEXTA · noon".
- Scrolling moves the sun down the arc and draws the travelled part.
- The hour changes to HORA NONA between Rooms I and II, VESPER in Room II, and PRIMA VIGILIA in Room III, fading in each time.
- In Room III the sun has become a crescent moon at the horizon.
- At 390px wide: OVIDIUS, the dial and "HORA SEXTA", then Menu. The gloss is hidden.
- At 340px wide: the dial only.

Check the crescent's shape at 400% zoom. If it reads as a lumpy circle rather than a crescent, adjust only the second arc's radius in the `moon` path (between 2.4 and 3.0) until it does.

- [ ] **Step 8: Typecheck, lint, all tests**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass.

- [ ] **Step 9: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: day dial and Roman hours`).

---

### Task 16: Bibliotheca, Fontes, colophon and skip link

**Files:**
- Create: `src/sections/Bibliotheca.tsx`, `src/sections/Fontes.tsx`, `src/sections/Colophon.tsx`, `src/sections/Paper.module.css`
- Create: `tests/e2e/archive.spec.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `works`, `sceneForWork`, `sources`, `Work`, `WorkCategory`, `SourceGroup` (Task 6); `Italics` (Task 9); `OpenWork` (Task 10); `useDaylight` (Tasks 13 and 15).
- Produces: `Bibliotheca({ onOpen })`, `Fontes()`, `Colophon()`. DOM anchors `#bibliotheca`, `#creative`, `#fontes`, and `#source-<id>` for each citation.

- [ ] **Step 1: Write the failing E2E tests**

`tests/e2e/archive.spec.ts`:
```ts
import { expect, test } from '@playwright/test';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TITLES = [
  'Context Essay', 'Literary Translation', 'Rhetorical Analysis Essay',
  'Dear Venus', 'Art Critique & Audio Guide', 'The Babylonian Chronicle',
  'Obituary', 'Advertisement',
];

test('Bibliotheca lists all eight works', async ({ page }) => {
  await page.goto('/#bibliotheca');
  const archive = page.locator('#bibliotheca');
  for (const title of TITLES) {
    await expect(archive.getByRole('button', { name: new RegExp(`^${escape(title)}`) })).toBeVisible();
  }
});

test('the recording and the investigation board have their own rows', async ({ page }) => {
  await page.goto('/#bibliotheca');
  const archive = page.locator('#bibliotheca');
  await expect(archive.getByRole('list', { name: 'Parts of Art Critique & Audio Guide' }).getByRole('button', { name: 'Audio guide' })).toBeVisible();
  await expect(archive.getByRole('list', { name: 'Parts of The Babylonian Chronicle' }).getByRole('button', { name: 'Investigation board' })).toBeVisible();
});

test('the audio-guide row opens the reader at the recording', async ({ page }) => {
  await page.goto('/#bibliotheca');
  await page.locator('#bibliotheca').getByRole('list', { name: 'Parts of Art Critique & Audio Guide' }).getByRole('button', { name: 'Audio guide' }).click();
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await expect(page).toHaveURL(/\?work=art-critique&part=audio(#.*)?$/);
  await expect(page.locator('#part-audio')).toBeInViewport();
});

test('creative additions have their own anchor', async ({ page }) => {
  await page.goto('/#creative');
  await expect(page.locator('#creative')).toBeInViewport();
});

test('Fontes holds the full citations and flags unverified ones', async ({ page }) => {
  await page.goto('/#fontes');
  await expect(page.locator('#source-princeton-mosaic')).toContainText('Princeton University Art Museum');
  await expect(page.locator('#source-waterhouse-thisbe')).toContainText('[needs-verification]');
});

test('the painting credit links to its citation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#scene-apollo-daphne').getByRole('link', { name: 'Credit' }).click();
  await expect(page.locator('#source-waterhouse-apollo-daphne')).toBeInViewport();
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/archive.spec.ts`
Expected: FAIL, because `#bibliotheca` does not exist.

- [ ] **Step 3: Paper styles**

`src/sections/Paper.module.css`:
```css
.paper {
  --focus: var(--ink-brass);
  position: relative;
  z-index: 6;
  padding: 12svh clamp(1rem, 8vw, 8rem) 8svh;
  background: var(--paper);
  color: var(--ink);
}

.rise {
  margin-top: 6svh;
  box-shadow: 0 -3rem 6rem rgb(0 0 0 / 0.45);
}

.flat {
  padding-top: 4svh;
}

.heading {
  margin: 0;
  font: 400 clamp(2.2rem, 5vw, 3.6rem)/1 var(--font-display);
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.kicker {
  margin: 0.6rem 0 2.6rem;
  color: var(--ink-brass);
  font: italic 400 1.3rem/1.3 var(--font-display);
}

.group {
  max-width: 52rem;
  margin-top: 2.2rem;
}

.groupHeading {
  margin: 0 0 0.6rem;
  color: var(--ink-brass);
  font: 500 0.8rem/1 var(--font-body);
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.rows,
.parts,
.citations {
  margin: 0;
  padding: 0;
  list-style: none;
}

.row {
  border-bottom: 1px solid rgb(37 35 30 / 0.15);
}

.rowMain {
  display: grid;
  grid-template-columns: 2.4rem 1fr auto;
  gap: 1rem;
  align-items: baseline;
  width: 100%;
  min-height: 44px;
  padding: 0.8rem 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}

.rowMain:hover,
.part:hover {
  background: rgb(37 35 30 / 0.05);
}

.numeral {
  color: var(--ink-brass);
  font: 500 1rem var(--font-display);
}

.rowTitle {
  font-size: 1.1rem;
}

.rowMeta {
  color: var(--ink-dim);
  font-size: 0.85rem;
  text-align: right;
}

.flag {
  color: var(--ink-brass);
  font-size: 0.8rem;
}

.parts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0 0 0.9rem 3.4rem;
}

.part {
  min-height: 44px;
  padding: 0.4rem 0.9rem;
  border: 1px solid rgb(37 35 30 / 0.25);
  background: none;
  font-size: 0.85rem;
  cursor: pointer;
}

.citation {
  padding: 0.5rem 0 0.5rem 2rem;
  line-height: 1.5;
  text-indent: -2rem;
  overflow-wrap: anywhere;
}

.colophon {
  padding-top: 3rem;
  padding-bottom: 4rem;
  border-top: 1px solid rgb(37 35 30 / 0.2);
  color: var(--ink-dim);
  font-size: 0.9rem;
}

.colophon p {
  max-width: 52rem;
  margin: 0 0 0.6rem;
}

@media (max-width: 760px) {
  .rowMain {
    grid-template-columns: 2rem 1fr;
  }

  .rowMeta {
    grid-column: 2;
    text-align: left;
  }

  .parts {
    padding-left: 3rem;
  }
}
```

- [ ] **Step 4: Sections**

`src/sections/Bibliotheca.tsx`:
```tsx
import { sceneForWork } from '../content/scenes.ts';
import type { Work, WorkCategory } from '../content/types.ts';
import { works } from '../content/works.ts';
import type { OpenWork } from '../gallery/open-work.ts';
import styles from './Paper.module.css';

const GROUPS: { category: WorkCategory; heading: string; id?: string }[] = [
  { category: 'academic', heading: 'New academic work' },
  { category: 'previous', heading: 'Previous projects' },
  { category: 'creative', heading: 'Creative additions', id: 'creative' },
];

export function Bibliotheca({ onOpen }: { onOpen: OpenWork }) {
  return (
    <section id="bibliotheca" className={`${styles.paper} ${styles.rise}`} aria-labelledby="bibliotheca-title">
      <h2 id="bibliotheca-title" className={styles.heading} lang="la">
        Bibliotheca
      </h2>
      <p className={styles.kicker}>The archive: every work in one place</p>
      {GROUPS.map((group) => (
        <div key={group.category} className={styles.group}>
          <h3 id={group.id} className={styles.groupHeading}>
            {group.heading}
          </h3>
          <ul className={styles.rows}>
            {works
              .filter((w) => w.category === group.category)
              .map((w) => (
                <WorkRow key={w.id} work={w} onOpen={onOpen} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function WorkRow({ work, onOpen }: { work: Work; onOpen: OpenWork }) {
  const numeral = sceneForWork(work.id)?.numeral ?? '✦';
  return (
    <li className={styles.row}>
      <button type="button" className={styles.rowMain} onClick={(event) => onOpen(work.id, event.currentTarget)}>
        <span className={styles.numeral} aria-hidden="true">
          {numeral}
        </span>
        <span className={styles.rowTitle}>
          {work.title}
          {work.status === 'placeholder' && <span className={styles.flag}> · placeholder</span>}
        </span>
        <span className={styles.rowMeta}>
          {work.text} · {work.kind}
        </span>
      </button>
      {work.parts.length > 0 && (
        <ul className={styles.parts} aria-label={`Parts of ${work.title}`}>
          {work.parts.map((part) => (
            <li key={part.id}>
              <button type="button" className={styles.part} onClick={(event) => onOpen(work.id, event.currentTarget, part.id)}>
                {part.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
```

`src/sections/Fontes.tsx`:
```tsx
import { Italics } from '../components/Italics.tsx';
import { sources } from '../content/sources.ts';
import type { SourceGroup } from '../content/types.ts';
import styles from './Paper.module.css';

const GROUPS: { group: SourceGroup; heading: string }[] = [
  { group: 'texts', heading: 'Primary texts' },
  { group: 'artworks', heading: 'Artworks & images' },
  { group: 'research', heading: 'Research' },
  { group: 'media', heading: 'Media' },
];

export function Fontes() {
  return (
    <section id="fontes" className={`${styles.paper} ${styles.flat}`} aria-labelledby="fontes-title">
      <h2 id="fontes-title" className={styles.heading} lang="la">
        Fontes
      </h2>
      <p className={styles.kicker}>Works cited (MLA)</p>
      {GROUPS.map(({ group, heading }) => {
        const list = sources.filter((s) => s.group === group);
        if (list.length === 0) return null;
        return (
          <div key={group} className={styles.group}>
            <h3 className={styles.groupHeading}>{heading}</h3>
            <ul className={styles.citations}>
              {list.map((source) => (
                <li key={source.id} id={`source-${source.id}`} className={styles.citation}>
                  <Italics text={source.mla} />
                  {source.status !== 'verified' && <span className={styles.flag}> [{source.status}]</span>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
```

`src/sections/Colophon.tsx`:
```tsx
import styles from './Paper.module.css';

export function Colophon() {
  return (
    <footer className={`${styles.paper} ${styles.colophon}`}>
      <p>
        <span lang="la">OVIDIUS · Amor et Metamorphosis</span>. A final project for Advanced Latin Literature,
        December 2026.
      </p>
      <p>
        The Antioch mosaic image is courtesy of the Princeton University Art Museum. Sources for every painting and
        image are listed in <a href="#fontes">Fontes</a>.
      </p>
      <p>Typefaces: Cormorant Garamond and EB Garamond (SIL Open Font License).</p>
      <p>
        <a href="#top">Back to top ↑</a>
      </p>
    </footer>
  );
}
```

- [ ] **Step 5: Final app composition**

`src/App.tsx`:
```tsx
import { useCallback, useRef } from 'react';
import { Gallery } from './gallery/Gallery.tsx';
import type { OpenWork } from './gallery/open-work.ts';
import { useDaylight } from './gallery/useDaylight.ts';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Bibliotheca } from './sections/Bibliotheca.tsx';
import { Colophon } from './sections/Colophon.tsx';
import { Fontes } from './sections/Fontes.tsx';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  const { work, part, open, close } = useWorkParam();
  const trigger = useRef<HTMLElement | null>(null);
  useDaylight();

  const openWork = useCallback<OpenWork>(
    (id, from, partId) => {
      trigger.current = from;
      open(id, partId);
    },
    [open],
  );

  const restoreFocus = useCallback((closedId: string | null) => {
    const legend = closedId === null ? null : document.querySelector<HTMLElement>(`[data-legend-work="${closedId}"]`);
    const target = trigger.current ?? legend ?? document.getElementById('top');
    trigger.current = null;
    target?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <a className="skip-link" href="#bibliotheca">
        Skip to the archive
      </a>
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Gallery onOpen={openWork} />
        <Bibliotheca onOpen={openWork} />
        <Fontes />
      </main>
      <Colophon />
      <ReaderDialog workId={work} part={part} onRequestClose={close} onClosed={restoreFocus} />
    </>
  );
}
```

- [ ] **Step 6: Run and confirm pass**

Run: `npx playwright test tests/e2e/archive.spec.ts tests/e2e/shell.spec.ts`
Expected: all pass.

- [ ] **Step 7: Look at it**

In `npm run dev`, scroll past *Thisbe*. Check:
- the paper Bibliotheca rises over the night with a soft shadow;
- the rows are aligned, and placeholder works are flagged;
- Fontes shows hanging-indent MLA entries, with italics for titles;
- the colophon closes the page.

- [ ] **Step 8: Typecheck, lint, unit tests**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

- [ ] **Step 9: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: Bibliotheca, Fontes and colophon`).

---

### Task 17: Accessibility and reduced-motion verification

**Files:**
- Create: `tests/e2e/a11y.spec.ts`
- Modify: only files that the tests prove faulty. Record each fix in the checkpoint report.

**Interfaces:**
- Consumes: the whole page.

- [ ] **Step 1: Write the tests**

`tests/e2e/a11y.spec.ts`:
```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

function seriousViolations(results: Awaited<ReturnType<AxeBuilder['analyze']>>): string[] {
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test('no serious or critical axe violations on the page', async ({ page }) => {
  // Contrast is judged on the composed state, not mid-fade: reduced motion shows every element at rest.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const results = await new AxeBuilder({ page }).exclude('[data-decorative]').analyze();
  expect(seriousViolations(results)).toEqual([]);
});

test('no serious or critical axe violations in the open reader', async ({ page }) => {
  await page.goto('/?work=art-critique');
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(seriousViolations(results)).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('every hotspot is visible and opens its work without scroll animation', async ({ page }) => {
    await page.goto('/');
    const hotspots = page.locator('[data-scene] button[data-work]');
    await expect(hotspots).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const hotspot = hotspots.nth(i);
      await hotspot.scrollIntoViewIfNeeded();
      await expect(hotspot).toHaveCSS('opacity', '1');
      await hotspot.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
  });

  test('paintings are at rest (no zoom)', async ({ page }) => {
    await page.goto('/');
    const plane = page.locator('#scene-pyramus-thisbe [data-frame] > div').first();
    await expect(plane).toHaveCSS('transform', /none|matrix\(1, 0, 0, 1, 0, 0\)/);
  });
});

test('keyboard: Tab reaches a hotspot, Enter opens it, Escape returns focus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard flow is a desktop check');
  await page.goto('/');
  await page.locator('#scene-apollo-daphne [data-frame]').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const hotspot = page.locator('#scene-apollo-daphne button[data-work="art-critique"]');
  await hotspot.focus();
  await expect(hotspot).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(hotspot).toBeFocused();
});
```

- [ ] **Step 2: Run them**

Run: `npx playwright test tests/e2e/a11y.spec.ts`
Expected: all pass. If axe reports a serious or critical violation, fix its cause in the named component, re-run, and record the fix in the checkpoint report. Do not weaken or exclude a test to make it pass, except for elements already marked `data-decorative`.

- [ ] **Step 3: Full suite**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass on chromium, webkit and iphone. The skips are the `nav anchors` and `keyboard` tests on iphone.

- [ ] **Step 4: Manual checklist (record the results in the checkpoint report)**

- [ ] A real phone (Safari): scroll the whole page, open one hotspot and one archive part, and use Back.
- [ ] A browser window 320px wide: no horizontal scrolling anywhere.
- [ ] 200% browser zoom on desktop: the text reflows and the reader is still usable.
- [ ] Keyboard only, from page load: skip link → archive → open a work → Esc → focus returns.
- [ ] Resize the window while a painting is settled: the hotspots stay on their objects.
- [ ] Temporarily rename `public/art/thisbe.jpg` and reload. The fallback panel shows "Thisbe" and the legend still works. **Restore the file name afterwards.**
- [ ] macOS "Reduce motion" turned on: nothing zooms or drifts, the colonnade stripes and cast shadows hold still, and the light's colour, the lamp and the hour still change with scroll.

- [ ] **Step 5: Checkpoint (no commit)**

Stop and report the results, including any fixes and the manual checklist outcomes. The owner commits (suggested: `test: accessibility and reduced-motion coverage`).

---

### Task 18: Final verification and the release report

**Files:**
- None created. Read-only verification.

- [ ] **Step 1: Clean install and full checks**

Run:
```bash
rm -rf node_modules dist
npm ci
npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e && npm run build
```
Expected: every command succeeds. Record the size of the JavaScript bundle (the `dist/assets/index-*.js` gzip figure printed by `vite build`). Budget: under 250 KiB gzip.

- [ ] **Step 2: Release readiness**

Run: `npm run check:release`
Expected **for now**: FAIL, listing only the student inputs from spec §11 (academic works, obituary, advertisement, scene intros, the Latin edition, the board image sources, painting verification). Paste the full output into the report. Anything else on the list is a bug: fix it.

- [ ] **Step 3: Preview smoke**

Run `npm run preview` and open the printed URL in a fresh private window. Check:
- `/?work=dear-venus` opens the reader directly;
- reloading keeps it open;
- Back from a work opened in the gallery closes it.

- [ ] **Step 4: Final checkpoint (no commit)**

Report to the owner:
- the test results and bundle size;
- the `check:release` output, which is the remaining student to-do list;
- the manual checklist results from Task 17.

The owner commits and chooses a host. Deployment is a separate short plan.


---

## Part 3: Continuous daylight and the lit picture lamp (Tasks 19–22)

Owner decisions, 2026-12-04 (spec §4.1–4.4, §5 and §9, all marked "revised 2026-12-04"):
- **The light never rests.** One wall colour for the whole screen, driven by scroll. Noon while the cover is on screen. After that, every scroll step moves the day on, until night at the end of Room III. The colonnade stripes stay, now as one fixed layer over the whole screen.
- **A brief readability dip is accepted.** While the wall passes the middle browns, text on screen drops below AA (to no less than 3.36:1). With any room's text centred, everything passes AA.
- **The picture lamp** is a slim brass bar standing on the frame's top rail. At night its light falls onto the painting: a warm wash with scalloped edges, a faint grainy haze, and the lower canvas in shadow.

Rulings made while planning. Each is stated so the owner can veto it:
- **Two steady rates, not one.** The day runs at one steady rate from noon (the cover has gone) to dusk (Room II centred), and at another from dusk to night (Room III's bottom edge at the viewport's bottom). Measured on the real page, a single rate put Room II at day 0.33–0.42: the room labelled VESPER on a wall that is not yet dusk, and on a tablet the hour read HORA NONA. With two rates, Room II is exactly dusk when centred on every screen. The rates differ by 1.4× (desktop) to 2× (tablet). *If wrong:* set `mid` to the straight line between `start` and `end`.
- **Plain text through the middle browns.** Between day 0.08 and 0.44, dim text and the brass accents take the full text colour. Without this, kickers and dim text would drop to 1.7:1 in the dip, not the 3.4:1 the owner saw in the sketch, which drew only full-colour text. *If wrong:* delete the `[data-plain]` rule; kickers keep their brass and dip to 1.7:1.
- **The text plates change colour per frame** (`--wall`), alongside the nav backdrop. They are small areas, and Task 22 measures the cost. The full-screen wall does not repaint: it crossfades three flat layers. *If wrong:* the plates move to three crossfaded layers each.

### Global Constraints for Tasks 19–22
These supersede the matching lines in Global Constraints above. Every other line still holds.
- **NEVER commit, push, stash or reset.** Each task ends with a checkpoint. The owner commits.
- **Motion, per frame:** only `transform` and `opacity` change, directly or through the custom properties that feed them, plus two colours: the nav backdrop (`--nav-bg`) and the text plates (`--wall`). The full-screen wall is three fixed flat layers that only crossfade. The lamp's light and haze are fixed layers that only fade, each with `will-change: opacity`. React state still changes only when `settled` flips.
- **Tones follow the day,** for every room at once (`toneFor`: day tone below 0.25, night tone from 0.25). `data-plain` is set between `PLAIN_FROM` (0.08) and `PLAIN_TO` (0.44), exclusive. The hero is always the day tone. `useDaylight` sets `data-tone` and `data-plain` on each `[data-scene]`; `Scene.tsx` no longer renders `data-tone`.
- **Paintings:** by day (while `--lamp` is 0) nothing draws over a canvas. At night only the lamp's light does (`[data-lamp-light]`).
- **Contrast:** AA for every text role at every day outside [0.2, 0.29); at least `TEXT_FLOOR` (3) everywhere. With any room centred, every text element passes AA (e2e).
- **Tokens:** add `--wall-dusk: #462616` (= `WALL.dusk`) to `src/styles/tokens.css`.

---

### Task 19: Continuous-day maths (pure, TDD)

This task adds the pure functions the continuous day needs, alongside the old ones. The page is not changed yet: Task 20 switches it over and removes the old functions.

**Files:**
- Modify: `src/lib/daylight.ts`, `src/styles/tokens.css`
- Test: `tests/unit/daylight.test.ts`

**Interfaces:**
- Consumes: `clamp`, `lerp`, `smoothstep` (`motion-math.ts`); `mixRgb`, `rgbChannels`, `alphaOver`, `contrastRatio` (`colour.ts`); `wallColor`, `toneFor`, `TONES`, `WALL`, `daylightVars` (existing).
- Produces, in `daylight.ts`:
  - `interface DaySpan { start: number; mid: number; end: number }`
  - `dayFromScroll(top: number, span: DaySpan): Day`
  - `PLAIN_FROM = 0.08`, `PLAIN_TO = 0.44`, `plainFor(day: Day): boolean`
  - `TEXT_FLOOR = 3`
  - `daylightVars` additionally returns `--wall-dusk-o`, `--wall-night-o` (opacities, "0"–"1") and `--wall` ("r g b").
- Produces, in CSS: the token `--wall-dusk`, and the rule `[data-plain] { --fg-dim: var(--fg); --accent: var(--fg); }`.

- [ ] **Step 0: Record the performance baseline**

Before changing anything, run the scroll recording from Task 22 Step 3 against the current page. Copy its output into your report as **"baseline"**. Task 22 compares against it.

- [ ] **Step 1: Write the failing tests**

In `tests/unit/daylight.test.ts`:
- Add `mixRgb` to the import from `colour.ts`.
- Add `PLAIN_FROM`, `PLAIN_TO`, `TEXT_FLOOR`, `dayFromScroll` and `plainFor` to the import from `daylight.ts`.
- Add these tests at the end of the file:

```ts
test('dayFromScroll: noon until start, dusk at mid, night from end', () => {
  const span = { start: 1000, mid: 2000, end: 4000 };
  assert.equal(dayFromScroll(0, span), 0);
  assert.equal(dayFromScroll(1000, span), 0);
  assert.equal(dayFromScroll(1500, span), 0.25);
  assert.equal(dayFromScroll(2000, span), 0.5);
  assert.equal(dayFromScroll(3000, span), 0.75);
  assert.equal(dayFromScroll(4000, span), 1);
  assert.equal(dayFromScroll(9000, span), 1);
});

test('dayFromScroll never rests between start and end: each half moves at one steady rate', () => {
  const span = { start: 900, mid: 1660, end: 2718 };
  const step = 20;
  for (const [from, to] of [
    [span.start, span.mid],
    [span.mid, span.end],
  ]) {
    const rate = dayFromScroll(from + step, span) - dayFromScroll(from, span);
    assert.ok(rate > 0, `no movement after ${from}`);
    for (let top = from; top + step <= to; top += step) {
      const delta = dayFromScroll(top + step, span) - dayFromScroll(top, span);
      assert.ok(Math.abs(delta - rate) < 1e-9, `at ${top}: ${delta} vs ${rate}`);
    }
  }
});

test('dayFromScroll on a page too short to scroll is a step, never NaN', () => {
  const span = { start: 100, mid: 100, end: 100 };
  assert.equal(dayFromScroll(99, span), 0);
  assert.equal(dayFromScroll(100, span), 0);
  assert.equal(dayFromScroll(101, span), 1);
});

test('plainFor covers the middle browns, PLAIN_FROM to PLAIN_TO exclusive', () => {
  assert.equal(plainFor(0), false);
  assert.equal(plainFor(PLAIN_FROM), false);
  assert.equal(plainFor(0.25), true);
  assert.equal(plainFor(PLAIN_TO), false);
  assert.equal(plainFor(0.5), false);
  assert.equal(plainFor(1), false);
});

/** Every text role as drawn at this point of the day, over the bare wall. */
function roleContrasts(day: number): Record<string, number> {
  const wall = wallColor(day);
  const tone = TONES[toneFor(day)];
  const plain = plainFor(day);
  const dim = plain ? tone.fg : alphaOver(tone.fg, tone.dim, wall);
  const accent = plain ? tone.fg : tone.accent;
  return { fg: contrastRatio(tone.fg, wall), dim: contrastRatio(dim, wall), accent: contrastRatio(accent, wall) };
}

test('every text role meets AA at every point of the day outside the dip [0.2, 0.29)', () => {
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    if (day >= 0.2 && day < 0.29) continue;
    for (const [role, ratio] of Object.entries(roleContrasts(day))) {
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('no text role ever drops below TEXT_FLOOR, even in the dip', () => {
  for (let i = 0; i <= 1000; i++) {
    for (const [role, ratio] of Object.entries(roleContrasts(i / 1000))) {
      assert.ok(ratio >= TEXT_FLOOR, `day ${i / 1000} ${role}: ${ratio.toFixed(2)} < ${TEXT_FLOOR}`);
    }
  }
});

test('the wall crossfade paints wallColor, and --wall names it', () => {
  for (let i = 0; i <= 100; i++) {
    const day = i / 100;
    const v = daylightVars(day, false);
    const painted = mixRgb(mixRgb(WALL.noon, WALL.dusk, Number(v['--wall-dusk-o'])), WALL.night, Number(v['--wall-night-o']));
    const want = wallColor(day);
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(painted[c] - want[c]) <= 1, `day ${day}: ${painted.join(' ')} vs ${want.join(' ')}`);
    assert.equal(v['--wall'], rgbChannels(want));
  }
  assert.equal(daylightVars(0.3, true)['--wall'], rgbChannels(wallColor(0.3)));
});

test('[data-plain] gives dim text and accents the full text colour, and wins over [data-tone=day]', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.equal(declared(css, '[data-plain]', 'fg-dim'), 'var(--fg)');
  assert.equal(declared(css, '[data-plain]', 'accent'), 'var(--fg)');
  assert.ok(css.indexOf('[data-plain] {') > css.indexOf("[data-tone='day'] {"), '[data-plain] must come after [data-tone=day]');
});
```

In the existing test `'the CSS tokens match the colours the contrast tests check'`, add this line after the `wall-noon` assertion:
```ts
  assert.deepEqual(token('wall-dusk'), WALL.dusk);
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test tests/unit/daylight.test.ts`
Expected: FAIL. `dayFromScroll` (and the other new names) are not exported.

- [ ] **Step 3: Implement**

In `src/lib/daylight.ts`:
- Change the motion-math import to `import { clamp, lerp, smoothstep } from './motion-math.ts';`.
- Add after `toneFor`:

```ts
/**
 * Where the day runs (spec §4.1), as the viewport's top edge in document px: noon at `start` (Room I's top
 * reaches the viewport's top: the cover has gone), dusk at `mid` (Room II centred), night at `end` (Room III's
 * bottom reaches the viewport's bottom).
 */
export interface DaySpan {
  start: number;
  mid: number;
  end: number;
}

/** The day for a scroll position: never resting between start and end, one steady rate in each half. */
export function dayFromScroll(top: number, { start, mid, end }: DaySpan): Day {
  if (top <= start) return 0;
  if (top >= end) return 1;
  if (top <= mid) return 0.5 * clamp((top - start) / (mid - start));
  return 0.5 + 0.5 * clamp((top - mid) / (end - mid));
}

/** Between these days the wall is a middle brown: dim text and accents take the full text colour (spec §4.2). */
export const PLAIN_FROM = 0.08;
export const PLAIN_TO = 0.44;
export const plainFor = (day: Day): boolean => day > PLAIN_FROM && day < PLAIN_TO;

/** The weakest text contrast allowed anywhere in the day: the dip the owner accepted (spec §4.4). AA holds outside it. */
export const TEXT_FLOOR = 3;
```

- In `daylightVars`, add to `vars` after `'--day'`:

```ts
    // The wall: noon under dusk (opacity s1) under night (opacity s2) paints exactly wallColor (DaylightWall).
    '--wall-dusk-o': fixed(s1(day)),
    '--wall-night-o': fixed(s2(day)),
    // The same colour as channels, for the text plates (Scene.module.css).
    '--wall': rgbChannels(wallColor(day)),
```

- Update the doc comment on `daylightVars` to read: *"Every per-frame CSS custom property the daylight drives, for one point in the day. Two colours change per frame: `--wall` (the text plates) and the nav backdrop, written by useDaylight. The wall itself and the colonnade crossfade fixed layers."*

In `src/styles/tokens.css`:
- Add under `--wall-noon-ch`:
```css
  --wall-dusk: #462616;
```
- Add right after the `[data-tone='day'] { … }` rule, before `[data-tone] { … }`:
```css
/* While the wall passes the middle browns (spec §4.2, daylight PLAIN_FROM–PLAIN_TO), dim text and accents take
   the full text colour, so no text is fainter than the main text. useDaylight sets data-plain on each scene. */
[data-plain] {
  --fg-dim: var(--fg);
  --accent: var(--fg);
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm run test:unit`
Expected: PASS, including every existing test. Nothing reads the new code yet.

- [ ] **Step 5: Typecheck and lint**

Run: `npm run typecheck && npm run lint`
Expected: both pass.

- [ ] **Step 6: Checkpoint (no commit)**

Stop and report, including the Step 0 baseline. The owner commits (suggested: `feat: continuous-day maths`).

---

### Task 20: One wall for the whole screen

This task switches the page to the continuous day:
- the rooms stop painting walls;
- one fixed wall with one colonnade sits behind everything;
- `useDaylight` drives the day from the scroll span and sets the text tone on every room;
- the old band functions go.

**Files:**
- Create: `src/gallery/DaylightWall.tsx`, `src/gallery/DaylightWall.module.css`
- Modify: `src/App.tsx`, `src/gallery/useDaylight.ts`, `src/gallery/Scene.tsx`, `src/gallery/Gallery.tsx`, `src/gallery/Scene.module.css`, `src/gallery/Colonnade.module.css`, `src/styles/global.css`, `src/lib/daylight.ts`
- Test: `tests/unit/daylight.test.ts`, `tests/e2e/helpers.ts`, `tests/e2e/daylight.spec.ts`, `tests/e2e/tones.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/art-light.spec.ts` (the credit tests only)

**Interfaces:**
- Consumes: Task 19's `DaySpan`, `dayFromScroll`, `plainFor`, `TEXT_FLOOR` and the `--wall*` vars; `Colonnade` (`variant="wall"`).
- Produces:
  - `<DaylightWall />`: `[data-daylight-wall]`, which is `position: fixed` and holds two child divs (dusk, then night) and the one `[data-colonnade="wall"]`;
  - each `[data-scene]` carries `data-tone` and, between `PLAIN_FROM` and `PLAIN_TO`, `data-plain` (set by `useDaylight`);
  - e2e helpers `parseColour`, `daySpan(page)`, `scrollToY(page, y)` and `scrollToEndOfDay(page)`.
- Removes: `BAND_START_SVH`, `BAND_END_SVH`, `wallBand`, `DayRegion`, `dayAt` and `wallAt` from `daylight.ts`; the `first` prop of `Scene`; `--room-wall`.

- [ ] **Step 1: Add the e2e helpers**

In `tests/e2e/helpers.ts`, add `type Rgb` to the imports:
```ts
import type { Rgb } from '../../src/lib/colour.ts';
```

Then append:
```ts
/** Scrolls so the viewport's top edge sits at document y. */
export async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
}

/** The day's span exactly as useDaylight measures it (spec §4.1). */
export function daySpan(page: Page): Promise<{ start: number; mid: number; end: number }> {
  return page.evaluate(() => {
    const rooms = document.querySelectorAll<HTMLElement>('[data-scene]');
    const box = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, height: r.height };
    };
    const vh = window.innerHeight;
    const first = box(rooms[0]);
    const middle = box(rooms[Math.floor(rooms.length / 2)]);
    const last = box(rooms[rooms.length - 1]);
    return { start: first.top, mid: middle.top + middle.height / 2 - vh / 2, end: last.top + last.height - vh };
  });
}

/** Scrolls to the end of the day: Room III's bottom edge at the viewport's bottom (day 1). */
export async function scrollToEndOfDay(page: Page) {
  await scrollToY(page, (await daySpan(page)).end);
}

/** Reads "rgb(r, g, b)", "rgba(r, g, b, a)" or "color(srgb r g b / a)" (what color-mix computes to) as channels and alpha. */
export function parseColour(css: string): { rgb: Rgb; alpha: number } {
  const srgb = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/.exec(css);
  if (srgb) {
    const [r, g, b] = [srgb[1], srgb[2], srgb[3]].map((v) => Number(v) * 255);
    return { rgb: [r, g, b], alpha: srgb[4] === undefined ? 1 : Number(srgb[4]) };
  }
  const legacy = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(css);
  if (!legacy) throw new Error(`Unreadable colour: ${css}`);
  return { rgb: [Number(legacy[1]), Number(legacy[2]), Number(legacy[3])], alpha: legacy[4] === undefined ? 1 : Number(legacy[4]) };
}
```

In `tests/e2e/tones.spec.ts`, delete the local `parseColour` and import it from `./helpers.ts`.

- [ ] **Step 2: Rewrite the daylight E2E tests (failing)**

Replace `tests/e2e/daylight.spec.ts` with:

```ts
import { expect, test } from '@playwright/test';
import { centreOn, cssVar, daySpan, scrollToEndOfDay, scrollToY } from './helpers.ts';

test('the day follows scroll: noon over the cover, dusk with Room II centred, night at the end of Room III', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 2);
  await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.4);
  await scrollToEndOfDay(page);
  await expect.poll(() => cssVar(page, '--day')).toBe('1');
});

test('the day never rests after the cover: every scroll step moves it on', async ({ page }) => {
  await page.goto('/');
  const { start, end } = await daySpan(page);
  await scrollToY(page, Math.max(0, start - 200));
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  const step = Math.ceil((end - start) / 24);
  let previous = 0;
  for (let y = start + step; y < end; y += step) {
    await scrollToY(page, y);
    await expect.poll(async () => Number(await cssVar(page, '--day')), `day at y=${y}`).toBeGreaterThan(previous);
    previous = Number(await cssVar(page, '--day'));
  }
});

test('one fixed wall and one colonnade cover the screen; the rooms paint no wall', async ({ page }) => {
  await page.goto('/');
  const wall = page.locator('[data-daylight-wall]');
  await expect(wall).toHaveCount(1);
  await expect(wall).toHaveCSS('position', 'fixed');
  await expect(wall).toHaveCSS('pointer-events', 'none');
  await expect(wall).toHaveAttribute('aria-hidden', 'true');
  const colonnade = page.locator('[data-colonnade="wall"]');
  await expect(colonnade).toHaveCount(1);
  await expect(wall.locator('[data-colonnade="wall"]')).toHaveCount(1);
  // The blend sits on the wrapper, where it is composited against the wall layers; on the stripes (inside that
  // isolated group) it would blend against nothing.
  await expect(colonnade).toHaveCSS('mix-blend-mode', 'screen');
  await expect(colonnade.locator('> div').first()).toHaveCSS('mix-blend-mode', 'normal');
  for (const scene of await page.locator('[data-scene]').all()) {
    await expect(scene).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(scene).toHaveCSS('background-image', 'none');
  }
});

test('the wall crossfades with the day', async ({ page }) => {
  await page.goto('/');
  const opacity = (n: number) => page.locator('[data-daylight-wall] > div').nth(n).evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity(0)).toBe(0);
  expect(await opacity(1)).toBe(0);
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(() => opacity(0)).toBeGreaterThan(0.99);
  expect(await opacity(1)).toBeLessThan(0.01);
  await scrollToEndOfDay(page);
  await expect.poll(() => opacity(1)).toBe(1);
});

test('the nav takes the tone of the wall', async ({ page }) => {
  const nav = page.locator('nav[data-nav]');
  await page.goto('/');
  await expect(nav).toHaveAttribute('data-tone', 'day');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('200 186 158');
  await scrollToEndOfDay(page);
  await expect(nav).toHaveAttribute('data-tone', 'night');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  await expect(nav.getByRole('link', { name: 'OVIDIUS' })).toHaveCSS('color', 'rgb(233, 223, 201)');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the light changes colour but the stripes hold still', async ({ page }) => {
    await page.goto('/');
    await centreOn(page, '#scene-apollo-daphne');
    await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.4);
    expect(await cssVar(page, '--col-skew')).toBe('16deg');
    expect(await cssVar(page, '--col-y')).toBe('20%');
  });
});
```

- [ ] **Step 3: Rewrite the tone E2E tests (failing)**

In `tests/e2e/tones.spec.ts`:
- Import `cssVar`, `daySpan`, `parseColour` and `scrollToY` from `./helpers.ts` (alongside `centreOn`), and `TEXT_FLOOR` from `../../src/lib/daylight.ts`.
- Make three changes:

(a) Replace `ROOMS` with:
```ts
const ROOMS = [
  { id: 'ars-amatoria', tone: 'day', title: 'rgb(37, 35, 30)' },
  { id: 'apollo-daphne', tone: 'night', title: 'rgb(233, 223, 201)' },
  { id: 'pyramus-thisbe', tone: 'night', title: 'rgb(233, 223, 201)' },
] as const;

/** The wall behind everything right now (useDaylight's --wall). */
async function currentWall(page: Page): Promise<Rgb> {
  const channels = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--wall').trim());
  return channels.split(' ').map(Number) as unknown as Rgb;
}
```

(b) In the hero test, the body is now transparent. The fixed wall sits behind the page, and an opaque body would cover it. Change the body assertion and its comment to:
```ts
  // The canvas (html) is noon for overscroll; the hero paints noon itself; the body is transparent over the fixed wall.
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
```

(c) Replace the per-room test and the `'contrast in every room'` describe block with the following. Keep the `'plates stay out of the way'` block as it is.

```ts
for (const room of ROOMS) {
  test(`room ${room.id} takes the day's tone at its reading position, and has text plates`, async ({ page }) => {
    await page.goto('/');
    await centreOn(page, `#scene-${room.id}`);
    const scene = page.locator(`#scene-${room.id}`);
    await expect(scene).toHaveAttribute('data-tone', room.tone);
    expect(await scene.getAttribute('data-plain')).toBeNull();
    await expect(scene.locator('h2')).toHaveCSS('color', room.title);
    const textPlate = await scene.locator('h2').evaluate((el) => getComputedStyle(el.parentElement!, '::before').content);
    expect(textPlate).not.toBe('none');
    const tombPlate = await scene.locator('p[class*="tomb"]').evaluate((el) => getComputedStyle(el, '::before').content);
    expect(tombPlate).not.toBe('none');
  });
}

test('the text tone flips once, between Room I and Room II, and every room flips together', async ({ page }) => {
  await page.goto('/');
  const { start, mid } = await daySpan(page);
  const tones = () => page.locator('[data-scene]').evaluateAll((els) => els.map((el) => el.getAttribute('data-tone')));
  const seen: string[] = [];
  for (let i = 0; i <= 20; i++) {
    await scrollToY(page, start + ((mid - start) * i) / 20);
    await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5 * (i / 20), 2);
    const now = await tones();
    expect(new Set(now).size, `rooms disagree at step ${i}: ${now.join(', ')}`).toBe(1);
    if (seen.at(-1) !== now[0]) seen.push(now[0]!);
  }
  expect(seen).toEqual(['day', 'night']);
});

test.describe('contrast', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const room of ROOMS) {
    test(`every text element in ${room.id} clears AA over the wall with the room centred`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const scene = `#scene-${room.id}`;
      const wall = await currentWall(page);
      const elements = await textElements(page, scene);
      // kicker, title, tagline, lede, credit line (b, i, a and the text around them), legend numerals and works
      expect(elements.length).toBeGreaterThanOrEqual(8);
      const failures: string[] = [];
      for (const { label, color, opacity } of elements) {
        const { rgb, alpha } = parseColour(color);
        const ratio = contrastRatio(alphaOver(rgb, alpha * opacity, wall), wall);
        if (ratio < AA) failures.push(`${label}: ${ratio.toFixed(2)} < ${AA}`);
      }
      expect(failures).toEqual([]);
    });

    test(`no axe contrast violations with ${room.id} centred`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).exclude('[data-decorative]').analyze();
      expect(results.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))).toEqual([]);
    });
  }

  test('through the middle browns, text in Rooms I and II never drops below the 3:1 floor', async ({ page }) => {
    await page.goto('/');
    const { start, mid } = await daySpan(page);
    for (let i = 0; i <= 16; i++) {
      await scrollToY(page, start + ((mid - start) * i) / 16);
      await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5 * (i / 16), 2);
      const wall = await currentWall(page);
      for (const room of ['ars-amatoria', 'apollo-daphne']) {
        for (const { label, color, opacity } of await textElements(page, `#scene-${room}`)) {
          const { rgb, alpha } = parseColour(color);
          const ratio = contrastRatio(alphaOver(rgb, alpha * opacity, wall), wall);
          expect(ratio, `${room} ${label} at day ${await cssVar(page, '--day')}`).toBeGreaterThanOrEqual(TEXT_FLOOR);
        }
      }
    }
  });
});
```

`textElements` stays as it is. It multiplies each element's opacity up the tree, so text that is still fading in counts at its faded strength. Reduced motion holds all scene text at full opacity, so the floor test measures colour only. That is deliberate: a fade-in is not a contrast failure.

- [ ] **Step 4: Update the other E2E files that read the old model**

Room III centred is now about day 0.9 (0.95 on desktop), not exactly 1. The lamp there is on, but not always above 0.9 on a short phone viewport. Exact-night checks therefore move to the end of the day.

`tests/e2e/a11y.spec.ts`, test `'the light still follows scroll: colour, lamp, nav tone and hour'`:
- Import `scrollToEndOfDay` from `./helpers.ts`.
- Replace its body after `expect(Number(await cssVar(page, '--lamp'))).toBe(0);` with:
```ts
    await centreOn(page, '#scene-pyramus-thisbe');
    await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.5);
    await expect(page.locator('nav[data-nav]')).toHaveAttribute('data-tone', 'night');
    await expect(page.locator('[data-hour-latin]')).toHaveText('PRIMA VIGILIA');
    await scrollToEndOfDay(page);
    await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
```

`tests/e2e/art-light.spec.ts`, lamp and shadow tests. Task 21 rewrites the first two; until then they must pass on the new day:
- `'nothing tints the canvas'`: in the Room III branch, change the `--lamp` poll from `toBeGreaterThan(0.9)` to `toBeGreaterThan(0.5)`.
- `'the lamp is off by day and on at night'`: replace `await centreOn(page, '#scene-pyramus-thisbe');` with `await scrollToEndOfDay(page);` (import it from `./helpers.ts`).
- `'the cast shadow swings with the light'`: Room I centred is day 0 on desktop but about 0.04 on a phone. Replace `await expect.poll(() => cssVar(page, '--cast-x')).toBe('1.5rem');` with:
```ts
  await expect.poll(async () => parseFloat(await cssVar(page, '--cast-x'))).toBeLessThan(2);
```

`tests/e2e/art-light.spec.ts`, credit tests:
- Each room now reaches its cast-shadow value only approximately (Room I centred is about day 0, not exactly 0), so stop waiting on an exact `--cast-y`.
- Change `pixelsBehindCredit(page, scene, castY?: string)` to `pixelsBehindCredit(page, scene, settle: boolean)`, and replace its `if (castY) { … }` block with:
```ts
  if (settle) {
    await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
    // The scroll-driven properties have been written for this position.
    const day = await cssVar(page, '--day');
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await cssVar(page, '--day')).toBe(day);
  }
```
- In `CREDIT_ROOMS`, drop the `castY` fields.
- In the loop, call `pixelsBehindCredit(page, scene, !reduced)`.
- Replace the test `'the first credit line keeps AA while the light moves on towards dusk'` with the one below (import `TEXT_FLOOR` from `daylight.ts`):

```ts
test('the first credit line stays above the 3:1 floor while the light moves on towards dusk', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('#scene-ars-amatoria');
  const tomb = scene.locator('p[class*="tomb"]');
  await centreOn(page, '#scene-ars-amatoria');
  await tomb.evaluate((el) => {
    el.style.color = 'transparent';
    for (const child of el.querySelectorAll<HTMLElement>('*')) child.style.color = 'transparent';
  });
  for (const viewportFraction of [0.6, 0.4, 0.2]) {
    await tomb.evaluate((el, f) => {
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * f, behavior: 'instant' });
    }, viewportFraction);
    await expect.poll(async () => (await tomb.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height * (viewportFraction + 0.05));
    const pixels = await readPixels(page, tomb);
    const { tone, plain } = await scene.evaluate((el) => ({ tone: el.getAttribute('data-tone') as 'day' | 'night', plain: el.hasAttribute('data-plain') }));
    const { fg, dim } = TONES[tone];
    const worst = Math.min(...pixels.map((px) => contrastRatio(plain ? fg : alphaOver(fg, dim, px), px)));
    expect(worst, `credit at ${viewportFraction} of the viewport, day ${await cssVar(page, '--day')}`).toBeGreaterThanOrEqual(TEXT_FLOOR);
  }
});
```

- [ ] **Step 5: Remove the old band maths and its unit tests**

In `tests/unit/daylight.test.ts`, delete:
- the imports `BAND_END_SVH`, `BAND_START_SVH`, `dayAt`, `wallAt`, `wallBand` and `type DayRegion`;
- the tests `'wallBand fades the room colour in between 6svh and 16svh'`, `'dayAt holds noon until the first room centre and night after the last'`, `'dayAt eases between the centres that bracket y'`, `'wallAt mirrors the CSS bands: constant inside a room, eased across each band'` and `'the colonnade wall mask uses the same band as wallBand'`;
- the `regions` constant;
- `ROOM_DAYS` and `'every text role meets AA on its own room wall'`, which Task 19's whole-day test replaces.

In `src/lib/daylight.ts`, delete `BAND_START_SVH`, `BAND_END_SVH`, `wallBand`, `interface DayRegion`, `dayAt` and `wallAt`.

- [ ] **Step 6: Run the tests to verify they fail**

Run: `npm run typecheck`
Expected: FAIL in `Scene.tsx` and `useDaylight.ts` (they import the removed names).

Run: `npx playwright test tests/e2e/daylight.spec.ts --project=chromium`
Expected: FAIL. There is no `[data-daylight-wall]`, and the day does not reach 0.5 exactly in Room II.

- [ ] **Step 7: The fixed wall**

`src/gallery/DaylightWall.tsx`:
```tsx
import { Colonnade } from './Colonnade.tsx';
import styles from './DaylightWall.module.css';

/**
 * The gallery's wall (spec §4.2): one fixed layer behind the page, coloured by the day. Noon underneath, dusk
 * and night over it, which only crossfade (--wall-dusk-o, --wall-night-o from useDaylight), so the wall never
 * repaints. The colonnade light falls on it.
 */
export function DaylightWall() {
  return (
    <div className={styles.wall} aria-hidden="true" data-decorative="" data-daylight-wall="">
      <div className={styles.dusk} />
      <div className={styles.night} />
      <Colonnade variant="wall" />
    </div>
  );
}
```

`src/gallery/DaylightWall.module.css`:
```css
/* Behind the page: z-index -1 paints it under the in-flow hero (which paints noon itself) and the transparent
   rooms. The body is transparent, or it would cover this layer. Its z-index makes it a stacking context, so the
   colonnade's screen blend composites against these wall layers. */
.wall {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: var(--wall-noon);
  pointer-events: none;
}

.dusk,
.night {
  position: absolute;
  inset: 0;
  will-change: opacity;
}

.dusk {
  background: var(--wall-dusk);
  opacity: var(--wall-dusk-o, 0);
}

.night {
  background: var(--wall-night);
  opacity: var(--wall-night-o, 0);
}
```

In `src/App.tsx`:
- import `DaylightWall` from `./gallery/DaylightWall.tsx`;
- render `<DaylightWall />` as the first child of the returned fragment, before the skip link.

In `src/gallery/Colonnade.module.css`, delete the `.wall { mask-image: … }` rule and the comment above it ("Fades in with the room's wall band…"). The wall colonnade now covers the whole screen.

In `src/styles/global.css`, in `body`, delete `background: var(--wall-night);`, and replace its comment with:
```css
  /* Transparent: the wall is the fixed DaylightWall layer behind the page (z-index -1), which an opaque body
     would cover. The canvas (html, above) is noon, for overscroll above the hero. */
```

- [ ] **Step 8: Transparent rooms, plates in the current wall colour**

`src/gallery/Scene.tsx`:
- Remove the imports of `rgbChannels`, `toneFor`, `wallBand`, `wallColor` and `Colonnade`.
- Remove the `first` prop and its doc comment from the props and the destructuring.
- Replace the `wall` / `room` / `roomStyle` block with:
```tsx
  const roomStyle = { zIndex: layer } as CSSProperties;
```
- Remove `data-tone={toneFor(scene.day)}` from the `<section>`. useDaylight owns that attribute now. React does not manage it, so a re-render when `settled` flips leaves it alone.
- Remove `<Colonnade variant="wall" />`.

`src/gallery/Gallery.tsx`: remove the `first={index === 0}` prop.

`src/gallery/Scene.module.css`:
- In the plate rule (`.text::before, .tomb::before`), change `background: rgb(var(--room-wall));` to:
```css
  background: rgb(var(--wall, var(--wall-noon-ch)));
```
- In the comment above it, replace "a patch of this room's own wall behind each text block" with "a patch of the current wall (`--wall`, written per frame by useDaylight) behind each text block". Replace "The wall is flat inside a room, so a plate is invisible on its own" with "The wall is one flat colour, so a plate is invisible on its own".
- Change the comment on `.scene + .scene` to "Sections overlap by 16svh (layout only; the wall is the fixed DaylightWall)".

- [ ] **Step 9: Drive the day from the span**

Replace `src/gallery/useDaylight.ts` with:
```ts
import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayFromScroll, daylightVars, hourAt, navTone, plainFor, toneFor, wallColor, type DaySpan, type Tone } from '../lib/daylight.ts';

/** Where the day runs (spec §4.1): Room I's top at the viewport's top, Room II centred, Room III's bottom at the viewport's bottom. */
function measureSpan(rooms: readonly HTMLElement[]): DaySpan {
  if (rooms.length === 0) return { start: 0, mid: 0, end: 0 };
  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  };
  const vh = window.innerHeight;
  const first = box(rooms[0]);
  const middle = box(rooms[Math.floor(rooms.length / 2)]);
  const last = box(rooms[rooms.length - 1]);
  return { start: first.top, mid: middle.top + middle.height / 2 - vh / 2, end: last.top + last.height - vh };
}

/** Writes the hour into the dial, only when it changes, and replays its fade-in (no reflow: see DayDial.module.css). */
function showHour(latin: string, english: string): void {
  const label = document.querySelector<HTMLElement>('[data-hour]');
  if (!label) return;
  label.querySelector('[data-hour-latin]')!.textContent = latin;
  label.querySelector('[data-hour-english]')!.textContent = english;
  label.dataset.changed = label.dataset.changed === 'a' ? 'b' : 'a';
}

/**
 * The day, from scroll (spec §4.1): once per scroll frame, writes daylightVars to <html>, the rooms' text tone,
 * the nav's backdrop and tone, and the dial's hour. No React state. Under reduced motion the colours, the tone and
 * the lamp still follow the day; daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  // Measured in measure() (on resize), so paint never reads layout.
  const span = useRef<DaySpan>({ start: 0, mid: 0, end: 0 });
  const rooms = useRef<HTMLElement[]>([]);
  const navEl = useRef<HTMLElement | null>(null);
  const textTone = useRef<Tone | null>(null);
  const textPlain = useRef<boolean | null>(null);
  const navToneNow = useRef<Tone | null>(null);
  const hourNow = useRef<string | null>(null);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const day = dayFromScroll(top, span.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const tone = toneFor(day);
      const plain = plainFor(day);
      if (tone !== textTone.current || plain !== textPlain.current) {
        textTone.current = tone;
        textPlain.current = plain;
        for (const room of rooms.current) {
          room.dataset.tone = tone;
          room.toggleAttribute('data-plain', plain);
        }
      }

      const nav = navEl.current;
      if (nav) {
        const { bg, tone: backdropTone } = navTone(wallColor(day));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (backdropTone !== navToneNow.current) {
          navToneNow.current = backdropTone;
          nav.dataset.tone = backdropTone;
        }
      }

      const hour = hourAt(day);
      if (hour.latin !== hourNow.current) {
        hourNow.current = hour.latin;
        showHour(hour.latin, hour.english);
      }
    },
    [reduced],
  );

  useEffect(() => {
    const measure = () => {
      rooms.current = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
      span.current = measureSpan(rooms.current);
      navEl.current = document.querySelector<HTMLElement>('[data-nav]');
      // Re-apply the tone to the (possibly new) room elements.
      textTone.current = null;
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    // The span depends on the viewport height too (the mobile URL bar), which does not resize the body.
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
```

- [ ] **Step 10: Run everything**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

Run: `npm run test:e2e`
Expected: all pass on chromium, webkit and iphone, apart from the known skips (the iphone nav-anchors test, and the webkit/iphone real-Tab tests).

If a test outside the files above fails because it assumed per-room walls or region-centre days, fix the test:
- read `--wall` instead of `--room-wall`;
- use `scrollToEndOfDay` where it needs exact night;
- record each such change in your report.

Never loosen an AA assertion at a room's reading position. If one fails, stop and report it.

- [ ] **Step 11: Look at it**

Run `npm run dev`. Scroll slowly from the cover to the end of Room III at 1440×900 and at 390×844. Then save screenshots to `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t20-*.png` at day ≈ 0, 0.25, 0.5, 0.75 and 1. Check:
- there are no bands or seams between rooms;
- the stripes cover the whole screen and move continuously;
- the plates never show as boxes (if one does, report it with the screenshot);
- the nav backdrop matches the wall.

- [ ] **Step 12: Checkpoint (no commit)**

Stop and report, with the screenshots' paths. The owner commits (suggested: `feat: one continuous wall for the whole day`).

---

### Task 21: The slim picture lamp that lights the painting

**Files:**
- Modify: `src/gallery/ArtPlane.tsx`, `src/gallery/ArtPlane.module.css`
- Test: `tests/e2e/art-light.spec.ts`

**Interfaces:**
- Consumes: `--lamp` (unchanged curve, from `daylightVars`); `--brass`, `--moulding` and `--lamp-warm` (on `.mount`); `scrollToEndOfDay`, `centreOn` and `cssVar` (helpers).
- Produces:
  - `[data-lamp]`, now the slim tube: its `::before` is the mounting block and its `::after` the lit slot;
  - four `[data-lamp-light]` layers inside each painting's plane, before the hotspots: dim, wash, scallops and haze.

- [ ] **Step 1: Write the failing E2E tests**

In `tests/e2e/art-light.spec.ts`:

(a) Add a helper below `maxChannelDifference`:
```ts
/** Mean luma (0-255, Rec. 709 weights on the encoded values) of a PNG screenshot. */
async function meanLuma(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4);
  }, png.toString('base64'));
}
```

(b) Replace the test `'nothing tints the canvas'`:
- rename it `'by day and at dusk nothing tints the canvas'`;
- loop over `['ars-amatoria', 'apollo-daphne']` only;
- delete the `if (scene === 'pyramus-thisbe') { … }` block;
- add `[data-lamp-light]` to the hidden selector list:
```ts
      content: '[data-colonnade], [data-pool], [data-glint], [data-cast], [data-lamp], [data-lamp-light] { visibility: hidden !important; }',
```
Also add, before the screenshots:
```ts
    await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
```

(c) Replace `'the lamp is off by day and on at night'` with:
```ts
test('the lamp is off by day and on at night: its light layers and its lit slot', async ({ page }) => {
  await page.goto('/');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
  for (const layer of await page.locator('#scene-ars-amatoria [data-lamp-light]').all()) {
    await expect(layer).toHaveCSS('opacity', '0');
  }
  await scrollToEndOfDay(page);
  await expect.poll(() => cssVar(page, '--lamp')).toBe('1');
  const layers = page.locator('#scene-pyramus-thisbe [data-lamp-light]');
  await expect(layers).toHaveCount(4);
  for (const layer of await layers.all()) {
    await expect(layer).toHaveCSS('opacity', '1');
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await expect(layer).toHaveCSS('pointer-events', 'none');
  }
  const slot = await page.locator('#scene-pyramus-thisbe [data-lamp]').evaluate((el) => Number(getComputedStyle(el, '::after').opacity));
  expect(slot).toBe(1);
});
```

(d) Add:
```ts
test('the lamp is a slim brass bar standing on the top rail, about half the frame wide', async ({ page }) => {
  await page.goto('/');
  for (const mount of await page.locator('[data-mount]').all()) {
    const m = (await mount.boundingBox())!;
    const lamp = mount.locator('[data-lamp]');
    const tube = (await lamp.boundingBox())!;
    expect(tube.width / m.width).toBeGreaterThan(0.5);
    expect(tube.width / m.width).toBeLessThan(0.62);
    expect(Math.abs(tube.x + tube.width / 2 - (m.x + m.width / 2))).toBeLessThanOrEqual(1);
    expect(tube.height).toBeLessThanOrEqual(12);
    expect(tube.y + tube.height).toBeLessThanOrEqual(m.y);
    // The block reaches down from the tube onto the top rail (inside the 8px moulding), so the lamp is attached.
    const block = await lamp.evaluate((el) => {
      const s = getComputedStyle(el, '::before');
      return { top: parseFloat(s.top), height: parseFloat(s.height) };
    });
    const blockBottom = tube.y + block.top + block.height;
    expect(blockBottom).toBeGreaterThan(m.y);
    expect(blockBottom).toBeLessThanOrEqual(m.y + 8);
  }
});

test('at night the lamp lights the canvas: brighter under the bar, darker at its foot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const frame = page.locator('#scene-pyramus-thisbe [data-frame]');
  await centreOn(page, '#scene-pyramus-thisbe [data-frame]');
  await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.5);
  // Full power for the measurement, with the canvas framed on screen. (The day's own path to --lamp 1 is checked
  // above.) Nothing scrolls after this, so useDaylight does not overwrite it.
  await page.evaluate(() => document.documentElement.style.setProperty('--lamp', '1'));
  await frame.locator('img').evaluate((el) => (el as HTMLImageElement).decode());
  const box = (await frame.boundingBox())!;
  const navBottom = (await page.locator('[data-nav]').boundingBox())!.height + 4;
  const band = (from: number) => {
    const y = Math.max(box.y + box.height * from, navBottom);
    return { x: box.x + box.width * 0.3, y, width: box.width * 0.4, height: box.height * 0.1 };
  };
  const raf = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await raf();
  const litTop = await meanLuma(page, await page.screenshot({ clip: band(0.03) }));
  const litFoot = await meanLuma(page, await page.screenshot({ clip: band(0.86) }));
  const hide = await page.addStyleTag({ content: '[data-lamp-light] { visibility: hidden !important; }' });
  await raf();
  const bareTop = await meanLuma(page, await page.screenshot({ clip: band(0.03) }));
  const bareFoot = await meanLuma(page, await page.screenshot({ clip: band(0.86) }));
  await hide.evaluate((el) => (el as Element).remove());
  expect(litTop, 'the light under the bar brightens the canvas').toBeGreaterThan(bareTop + 8);
  expect(litFoot, 'the canvas foot sinks into the night').toBeLessThan(bareFoot - 8);
});
```
Import `scrollToEndOfDay` from `./helpers.ts`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx playwright test tests/e2e/art-light.spec.ts --project=chromium`
Expected: FAIL. There are no `[data-lamp-light]` layers, and the old lamp is 22% wide.

- [ ] **Step 3: The tube and its light**

`src/gallery/ArtPlane.tsx`: inside the `motion.div` plane, right after the `glow` `motion.div` and before the hotspots, add:
```tsx
          <div className={styles.lampDim} aria-hidden="true" data-lamp-light="" />
          <div className={styles.lampWash} aria-hidden="true" data-lamp-light="" />
          <div className={styles.lampScallops} aria-hidden="true" data-lamp-light="" />
          <div className={styles.lampHaze} aria-hidden="true" data-lamp-light="" />
```
Leave `<span className={styles.lamp} aria-hidden="true" data-lamp="" />` where it is.

`src/gallery/ArtPlane.module.css`:
- Replace the `.lamp` rule, the `.lamp::after` rule and the comments above each with the following.
- Keep `.pool` and `.glint`: they are the wall pool and the warm top rail.

```css
/* The picture light (spec §4.3): a slim brass tube on one short block that stands on the frame's top rail.
   Plain brass by day; from late evening (--lamp) the slot along its underside glows. */
.lamp {
  position: absolute;
  top: -1.15rem;
  left: 50%;
  z-index: 1;
  width: 56%;
  height: 0.6rem;
  translate: -50% 0;
  border-radius: 0.3rem;
  background: linear-gradient(
    color-mix(in srgb, var(--brass) 45%, white),
    var(--brass) 50%,
    color-mix(in srgb, var(--brass) 45%, black)
  );
  box-shadow: 0 0.12rem 0.3rem color-mix(in srgb, black 45%, transparent);
  pointer-events: none;
}

/* The mounting block: from the tube's underside down onto the top rail (half the moulding deep). */
.lamp::before {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  width: 1.4rem;
  height: calc(0.55rem + var(--moulding) / 2);
  translate: -50% 0;
  border-radius: 0 0 0.1rem 0.1rem;
  background: color-mix(in srgb, var(--brass) 35%, black);
}

/* The lit slot along the tube's underside. */
.lamp::after {
  content: '';
  position: absolute;
  inset: auto 6% 0.08rem;
  height: 0.16rem;
  border-radius: 0.1rem;
  background: color-mix(in srgb, var(--lamp-warm) 40%, white);
  box-shadow: 0 0.15rem 0.5rem color-mix(in srgb, var(--lamp-warm) 80%, transparent);
  opacity: var(--lamp, 0);
}

/* The lamp's light on the canvas (spec §4.3), only while it is on. Fixed layers that only fade, each promoted,
   so nothing repaints per frame. Each blends with the painting itself, so each carries the opacity: one wrapper
   with opacity would isolate the blends. They sit below the hotspots. The bar spans 22%–78% of the frame. */
.lampDim,
.lampWash,
.lampScallops,
.lampHaze {
  position: absolute;
  inset: 0;
  opacity: var(--lamp, 0);
  will-change: opacity;
  pointer-events: none;
}

/* Away from the lamp the canvas sinks into the night. */
.lampDim {
  background: radial-gradient(80% 95% at 50% -10%, transparent 30%, rgb(10 6 4 / 0.55) 75%, rgb(10 6 4 / 0.78));
}

/* The warm light itself: brightest just under the bar, falling off down the canvas. */
.lampWash {
  background: radial-gradient(75% 85% at 50% -8%, rgb(255 226 170), rgb(255 226 170 / 0.4) 45%, transparent 75%);
  mix-blend-mode: soft-light;
}

/* One cone per bulb, so the light's lower edge is scalloped. */
.lampScallops {
  background:
    radial-gradient(15% 62% at 23% -4%, rgb(255 214 140 / 0.62), rgb(255 214 140 / 0.22) 55%, transparent 80%),
    radial-gradient(15% 72% at 41% -4%, rgb(255 214 140 / 0.62), rgb(255 214 140 / 0.22) 55%, transparent 80%),
    radial-gradient(15% 72% at 59% -4%, rgb(255 214 140 / 0.62), rgb(255 214 140 / 0.22) 55%, transparent 80%),
    radial-gradient(15% 62% at 77% -4%, rgb(255 214 140 / 0.62), rgb(255 214 140 / 0.22) 55%, transparent 80%);
  mix-blend-mode: screen;
}

/* A faint grainy haze in the air under the bar: a noise texture (drawn once) in a cone that widens downward. */
.lampHaze {
  inset: 0 15% auto;
  height: min(40%, 5rem);
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 .88 0 0 0 0 .62 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E"),
    linear-gradient(rgb(255 228 175 / 0.16), rgb(255 228 175 / 0.16));
  clip-path: polygon(10% 0, 90% 0, 100% 100%, 0 100%);
  mask-image: linear-gradient(#000, transparent);
  mix-blend-mode: screen;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx playwright test tests/e2e/art-light.spec.ts`
Expected: PASS on all three projects.

If `'at night the lamp lights the canvas'` fails by a small margin:
- raise the scallop alpha (0.62) or the dim's darkest stop (0.78), in steps of 0.05;
- never lower the test's margin of 8;
- report what you changed.

- [ ] **Step 5: Run everything**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all pass, apart from the known skips.

- [ ] **Step 6: Look at it**

Run `npm run dev`. Save screenshots to `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t21-*.png`:
- Room I at noon (the plain bar);
- Room III at the end of the day (lit), at 1440×900 and 390×844;
- the hotspots over the lit Thisbe.

Compare them with the approved sketch, `.superpowers/brainstorm/19204-1796401750/content/lamp-v5.html`, option 2. Check:
- the bar sits on the rail;
- the light falls onto the painting with a scalloped edge;
- the haze is faint;
- the hotspot rings and labels stay readable.

- [ ] **Step 7: Checkpoint (no commit)**

Stop and report, with the screenshots' paths. The owner commits (suggested: `feat: slim picture lamp that lights the painting`).

---

### Task 22: Verification and the owner's look

**Files:**
- Create (git-ignored, not part of the site): `.superpowers/sdd/2026-12-03-ovidius-exhibition/perf-scroll.mjs`

- [ ] **Step 1: Clean install and full checks**

Run:
```bash
rm -rf node_modules dist
npm ci
npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e && npm run build
```
Expected:
- every command succeeds, apart from the known e2e skips;
- the JS bundle (gzip, as printed by `vite build`) is under 250 KiB.

- [ ] **Step 2: Release check**

Run: `npm run check:release`
Expected: FAIL, listing only the 19 student inputs that were already open. Anything new on the list is a bug.

- [ ] **Step 3: Scroll performance**

`.superpowers/sdd/2026-12-03-ovidius-exhibition/perf-scroll.mjs`:
```js
// Scrolls the built site top to bottom in Chromium at 4x CPU throttle and reports long tasks and frame times.
// Usage: npm run build && npx vite preview --port 4174 & node .superpowers/sdd/2026-12-03-ovidius-exhibition/perf-scroll.mjs
import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await page.context().newCDPSession(page);
await page.goto('http://localhost:4174/');
await page.waitForLoadState('networkidle');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.evaluate(() => {
  window.__long = [];
  new PerformanceObserver((list) => window.__long.push(...list.getEntries().map((e) => e.duration))).observe({ type: 'longtask', buffered: false });
  window.__frames = [];
  let last = performance.now();
  const tick = (now) => {
    window.__frames.push(now - last);
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const height = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < height; y += 120) {
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(16);
}
const { long, frames } = await page.evaluate(() => ({ long: window.__long, frames: window.__frames.slice(5) }));
frames.sort((a, b) => a - b);
const p = (q) => frames[Math.floor(frames.length * q)].toFixed(1);
console.log(JSON.stringify({ longTasks: long.length, longestTask: Math.max(0, ...long).toFixed(1), frames: frames.length, p50: p(0.5), p95: p(0.95), over33ms: frames.filter((f) => f > 33.4).length }));
await browser.close();
```

Run it:
```bash
npm run build && (npx vite preview --port 4174 --strictPort &) && sleep 2 && node .superpowers/sdd/2026-12-03-ovidius-exhibition/perf-scroll.mjs; pkill -f "vite preview --port 4174"
```

Expected:
- `longTasks` is 0;
- `p95` and `over33ms` are no worse than the Task 19 Step 0 baseline by more than 20%.

If they are worse:
1. Record a Chromium performance trace of the same scroll.
2. Report the paint and composite cost of the plates (`--wall`) and the lamp layers.
3. Do not change the design. Report to the owner with the numbers.

- [ ] **Step 4: Screenshots for the owner**

Save these to `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/final-*.png`, at 1440×900 and 390×844:
- the scroll at day ≈ 0, 0.15, 0.25, 0.35, 0.5, 0.75 and 1;
- Room III lit at the end of the day.

Read the screenshots yourself before reporting.

- [ ] **Step 5: Final checkpoint (no commit)**

Report to the owner:
- the test results and the bundle size;
- the performance numbers against the baseline;
- the screenshot paths;
- the owner-taste items:
  - the pace (two steady rates meeting at Room II);
  - the plain-text stretch, where kickers lose their brass between day 0.08 and 0.44;
  - the strength of the haze;
- the manual checks: a real iPhone in Safari (the fixed wall while the URL bar collapses), VoiceOver, and macOS Reduce Motion (the colours still change, the stripes hold still).

The owner commits.

---

## Part 4: Clean seams, bronze placards and the scroll guide (Tasks 23–27)

> ⛔ **NEVER commit (or push). Always wait for the owner.** Every task ends with a checkpoint: stop, list the changed files, and let the owner commit. Never run `git commit`, `git push`, `git stash`, `git reset` or `git checkout`.

The owner's decisions, 2026-12-04. The spec's revised sections are marked "revised 2026-12-04, Part 4": §4.1, §4.2, §4.3, §4.4, §4.5, §5, §7, §8 and §9.
- **The cover** is static while you scroll. It neither lifts nor fades, and scrolls away as one solid page. Its bottom edge is the only line between it and Room I.
- **Bronze placards** replace the soft text plates. Each is a physical slab with straight edges, a lit bevel, a few pixels of thickness, an engraved double line, and a shadow that follows the day. The slab is sunlit bronze by day and darkens into night bronze (the owner chose option B, "sunlit by day", over a placard that stays dark all day).
- **The nav** is a solid bar with a straight bottom edge and a brass hairline. It has no fade (option 2).
- **The scroll guide** replaces the day dial in the nav (option C). It is a line down the right edge with named, clickable stops. Its marker moves at one steady speed with the scroll, and the Roman hour sits beside it.

Rulings made while planning. Each is stated so the owner can veto it:
- **Stripes cover the whole wall at every hour.** At noon the stripes began halfway down the screen, behind a soft fade (the "roof shade"). That fade is what showed under the cover. With the stripes filling the screen, the cover's edge is the only seam. The cost: the noon roof shade and the stripes' vertical "climb" toward dusk are no longer visible (they still lean, widen and recolour). *If wrong:* restore the roof shade with a straight top edge instead of a fade.
- **Placard text is plain ink by day.** The approved sunlit bronze is too dark for dim ink (3.5:1) or the day-tone brass kicker (3.0:1) to pass AA. In the rooms and the guide, "plain" now runs from noon to day 0.44, so every role takes the full text colour, as the mockup showed. The hero keeps its brass. *If wrong:* the placard's noon bronze has to be much paler (about `#c8b080`, close to the wall).
- **The placard darkens over day 0.2 to 0.32.** I measured several curves. This one keeps the readability dip short (AA misses only between day 0.231 and 0.26) and above 3.29:1. A gentler curve lengthens the dip, and a steeper one makes the change abrupt.
- **The placard's shadow moves at 0.2× the painting's reach, with a 0.4rem blur.** Any further and, at 800px, the text placard's dusk shadow would reach the canvas of the flipped Room II. A test checks this.
- **The credit placard sits above the painting's cast shadow** (`.tomb { z-index: 0 }`). The credit's contrast then depends only on the placard.
- **The guide's links take no tab stop and the guide is `aria-hidden`.** The nav already offers the same links to keyboard and screen-reader users. *If wrong:* make the guide a second labelled `<nav>` with tabbable links.
- **The guide's right lane is 12rem above 1000px** (the spec first said 11rem). Measured with the real fonts at 1280px, the longest label ("BIBLIOTHECA") reaches 137px from the screen's right edge, and the longest hour ("PRIMA VIGILIA") reaches 150px. A text placard reaches up to 1.75rem past its text. 12rem leaves at least 14px between them, and 11rem would overlap. On screens wider than the 1440px stage, the margin beside the stage counts toward the lane. *If wrong:* the labels can shrink and the lane narrow.
- **The hero keeps its centring and its padding.** Padding it 12rem on both sides would squeeze its title at 1001px (it is 660px wide there), and padding one side would push the cover off centre. Centring alone keeps the title clear: at 1001px its letters end about 20px left of the nearest label. A test checks this at 1001, 1280 and 1920.
- **All of the guide's text is in the full text colour** (no dim role). Measured over the wall and its stripes, at 1280px with each room centred, full colour gives at least 5.6:1. Dim marble over the brightest dusk stripe would come close to the AA line.
- **At 1000px and below the guide shows only the line and the marker.** Labels would collide with content there (the nav collapses at the same breakpoint).

### Global Constraints for Tasks 23–27
These supersede the matching lines in the earlier Global Constraints. Every other line still holds.
- **NEVER commit, push, stash, reset or check out.** Each task ends with a checkpoint. The owner commits.
- **Motion, per frame:** only `transform` and `opacity` change, directly or through the custom properties that feed them, plus two colours: the nav backdrop (`--nav-bg`) and the placard faces (`--placard`). `--wall` is no longer written: nothing read it, so the Part 4 final fix wave dropped it. The guide's progress (`--guide-p`) is written on the guide element only, and feeds transforms only.
- **Tones:** `plainFor(day)` is `day < PLAIN_TO` (0.44). `useDaylight` sets `data-tone` and `data-plain` on each `[data-scene]` and on `[data-guide]`.
- **Contrast** (unit-tested at every 0.001 of the day):
  - on the placard, every text role meets AA outside [0.23, 0.26], and is at least 3.29 everywhere;
  - on the bare wall (the guide's labels), every role meets AA outside [0.2, 0.29), and is at least `TEXT_FLOOR` everywhere;
  - focus rings are at least 3:1 on both.
- **Tokens (exact):**

  | Token / constant | Value |
  |---|---|
  | `--bronze-noon` / `BRONZE.noon` | `#b49868` (180 152 104) |
  | `--bronze-noon-ch` | `180 152 104` |
  | `--bronze-dusk` / `BRONZE.dusk` | `#422614` (66 38 20) |
  | `--bronze-night` / `BRONZE.night` | `#2a170c` (42 23 12) |
  | `PLACARD_DIM_FROM` / `PLACARD_DIM_TO` | `0.2` / `0.32` |
  | `--guide-lane` | `12rem` above 1000px, `0px` at 1000px and below |
  | `NEAR_PX` | `22` |
- **Paintings:** unchanged. By day nothing draws over a canvas, and that now includes the placards' shadows.
- **Breakpoints:** 1000px (the nav collapses to its Menu, and the guide drops its labels, hour and clicks); 760px (the stage stacks).

---

### Task 23: Clean seams: a static cover, stripes to the top, a straight nav edge

**Files:**
- Modify: `src/sections/Hero.tsx`
- Modify: `src/lib/motion-math.ts` (remove `heroFrame`)
- Modify: `tests/unit/motion-math.test.ts` (remove the `heroFrame` test and its import)
- Modify: `src/gallery/Colonnade.module.css` (append one rule)
- Modify: `src/sections/Nav.module.css` (`.nav::before`)
- Modify: `src/styles/global.css` (one comment)
- Modify: `tests/e2e/helpers.ts` (add `twoFrames` and `pngPixels`)
- Test: `tests/e2e/shell.spec.ts`, `tests/e2e/daylight.spec.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: `twoFrames(page): Promise<unknown>` and `pngPixels(page, png: Buffer): Promise<{ width: number; height: number; data: number[] }>` in `tests/e2e/helpers.ts`, which Tasks 25 and 26 use. `heroFrame` no longer exists.

- [ ] **Step 1: Add the two test helpers**

Append to `tests/e2e/helpers.ts`:
```ts
/** Waits two animation frames, so scroll-driven custom properties and transforms have been painted. */
export const twoFrames = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

/** Decodes a PNG screenshot in the page: RGBA bytes, row by row. */
export function pngPixels(page: Page, png: Buffer): Promise<{ width: number; height: number; data: number[] }> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return { width: img.width, height: img.height, data: Array.from(ctx.getImageData(0, 0, img.width, img.height).data) };
  }, png.toString('base64'));
}
```

- [ ] **Step 2: Write the failing tests**

Append to `tests/e2e/shell.spec.ts` (and add `twoFrames` to its imports from `./helpers.ts`; add the import line if the file has none):
```ts
test('the cover scrolls away as one solid page: it neither lifts nor fades', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  const inner = page.locator('header h1').locator('..');
  // The load entrance (a CSS animation on each child) has finished.
  await expect
    .poll(() => header.evaluate((h) => h.getAnimations({ subtree: true }).every((a) => a.playState === 'finished')))
    .toBe(true);
  const look = () => inner.evaluate((el) => ({ transform: getComputedStyle(el).transform, opacity: getComputedStyle(el).opacity }));
  const before = await look();
  expect(before).toEqual({ transform: 'none', opacity: '1' });
  const vh = page.viewportSize()!.height;
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(vh * 0.6));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(vh * 0.5);
  await twoFrames(page);
  expect(await look()).toEqual(before);
  // The cover moved with the page, no more and no less.
  expect(await header.evaluate((h) => h.getBoundingClientRect().top + window.scrollY)).toBe(0);
});
```

Append to `tests/e2e/daylight.spec.ts` (and add `pngPixels` and `twoFrames` to its helper imports):
```ts
test('right under the cover the stripes already show: nothing fades in between the cover and Room I', async ({ page }) => {
  await page.goto('/');
  const vp = page.viewportSize()!;
  const coverBottom = await page.locator('header').evaluate((h) => h.getBoundingClientRect().bottom + window.scrollY);
  // The cover's bottom edge at the middle of the screen: still noon.
  await scrollToY(page, Math.round(coverBottom - vp.height / 2));
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  await twoFrames(page);
  // A 12px strip of bare wall just under the cover's edge (Room I's empty top padding).
  const png = await page.screenshot({ clip: { x: 0, y: Math.round(vp.height / 2) + 4, width: vp.width, height: 12 } });
  const { width, height, data } = await pngPixels(page, png);
  const columns: number[] = [];
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * 4;
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    }
    columns.push(sum / height);
  }
  // The noon stripes (white, screened at 0.4) lift the wall by about 28 luma. A plain wall varies by at most the far
  // word's 6% ink (about 11). Before Part 4 the noon stripes began halfway down the screen, behind a soft fade.
  expect(Math.max(...columns) - Math.min(...columns)).toBeGreaterThan(16);
});

test('the nav ends in a straight edge: solid to its bottom, the paper untouched right under it', async ({ page }) => {
  await page.goto('/');
  const navBottom = await page.locator('nav[data-nav]').evaluate((n) => n.getBoundingClientRect().bottom);
  const paperTop = await page.locator('#bibliotheca').evaluate((s) => s.getBoundingClientRect().top + window.scrollY);
  // The archive's top edge at the top of the screen: its empty top padding lies under and just below the nav.
  await scrollToY(page, Math.round(paperTop));
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  await twoFrames(page);
  // The left half only: on phones the Menu button's border sits near the bar's bottom on the right.
  const width = Math.round(page.viewportSize()!.width * 0.5);
  const strip = async (y: number) => {
    const { data } = await pngPixels(page, await page.screenshot({ clip: { x: 0, y, width, height: 4 } }));
    const out: number[][] = [];
    for (let i = 0; i < data.length; i += 4) out.push([data[i], data[i + 1], data[i + 2]]);
    return out;
  };
  const near = (px: number[], want: number[]) => px.every((v, c) => Math.abs(v - want[c]) <= 3);
  // The bar's last rows are its backdrop, the night wall (no fade into the page)...
  expect((await strip(Math.floor(navBottom) - 6)).every((px) => near(px, [15, 10, 14]))).toBe(true);
  // ...and the paper just under its edge is untouched (the brass hairline is the 1px row between them).
  expect((await strip(Math.ceil(navBottom) + 2)).every((px) => near(px, [240, 233, 217]))).toBe(true);
});
```

- [ ] **Step 3: Run them to verify they fail**

Run: `npx playwright test tests/e2e/shell.spec.ts tests/e2e/daylight.spec.ts --project=chromium -g "solid page|already show|straight edge"`
Expected: all three FAIL:
- the cover's opacity and transform change when scrolled;
- the strip under the cover is flat, with a column range of about 0–11;
- the nav's last rows are part-transparent, mixing night and paper.

- [ ] **Step 4: Make the cover static**

Replace `src/sections/Hero.tsx` with:
```tsx
import styles from './Hero.module.css';

/** The cover (spec §5): static while scrolling. It scrolls away as one solid noon page; only the load entrance moves it. */
export function Hero() {
  return (
    <header className={styles.hero} data-day="0" data-tone="day">
      <div className={styles.inner}>
        <h1 className={styles.title}>OVIDIUS</h1>
        <div className={styles.rule} aria-hidden="true" />
        <p className={styles.subtitle} lang="la">
          Amor et Metamorphosis
        </p>
        <p className={styles.desc}>
          An exhibition in three rooms: love as an art, love as a force, love as a tragedy. Select the numbered
          objects in each painting to read the works.
        </p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#ars-amatoria">
            Enter the exhibition
          </a>
          <a className={styles.secondary} href="#bibliotheca">
            Go to the archive
          </a>
        </div>
      </div>
    </header>
  );
}
```

In `src/lib/motion-math.ts`, delete `heroFrame` and its doc comment (the block starting `/** progress = scrollY / viewport height. */`). In `tests/unit/motion-math.test.ts`, delete the test `'heroFrame lifts and fades the hero as the first viewport scrolls away'` and remove `heroFrame` from the import list. Confirm nothing else uses it: `grep -rn heroFrame src tests` prints nothing.

In `src/styles/global.css`, the `overflow-anchor` comment reads "scroll-linked parallax transforms (hero lift, scene drift)". Change it to "(scene drift)".

- [ ] **Step 5: Let the wall's stripes fill the screen**

Append to `src/gallery/Colonnade.module.css`:
```css
/* The wall's stripes cover the whole screen at every hour (spec §4.3, Part 4). The box reaches 110% of the screen
   above it, so --col-y (at most 52% of the box's height, at noon) never uncovers the top edge; with no mask, nothing
   fades in: under the cover, Room I's wall is already striped. The moulding keeps its band and fades. */
.wall > .stripes {
  inset: -110% -40% 0;
  mask-image: none;
}
```
Check the geometry once by hand. The box is 2.1 screens tall. At noon (`--col-y` 52%) its top sits at −1.1 + 1.092 = −0.008 screens. At dusk (4%) its bottom sits at 1.084 screens. So the screen stays covered at every hour, and under the reduced-motion rest geometry (20%).

- [ ] **Step 6: Give the nav a straight edge**

In `src/sections/Nav.module.css`, replace the comment and the rule `.nav::before { … }` with:
```css
/* A solid bar to its bottom edge, finished with a 1px brass hairline (spec §7, Part 4): no gradient into the page.
   Only its colour (--nav-bg, the wall under it, "r g b") changes per frame. Opaque, so the links' contrast depends
   only on --nav-bg (daylight navTone). */
.nav::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background-color: rgb(var(--nav-bg, var(--wall-noon-ch)));
  box-shadow: 0 1px 0 color-mix(in srgb, var(--brass) 55%, transparent);
  pointer-events: none;
}
```

- [ ] **Step 7: Run the new tests, then re-measure the night-pixel test**

Run: `npx playwright test tests/e2e/shell.spec.ts tests/e2e/daylight.spec.ts`
Expected: the three new tests PASS on chromium, webkit and iphone.

`'the wall paints real night pixels at the end of the day'` relied on "the colonnade mask has faded the stripes out" at the bottom of the screen, and the stripes now reach it.
- If it fails, log the measured mean and brightest pixel per channel for each project.
- Reset its bounds from those numbers: the mean within (measured + 4) of the night wall, and the brightest pixel within (measured + 8).
- Rewrite its comment to say the night stripes are part of the strip.
- Confirm it still fails for the noon canvas (200, 186, 158) and for the dusk wall (70, 38, 22). Temporarily set `[data-daylight-wall] { display: none }` through `page.addStyleTag` in a scratch copy, run, see FAIL, and remove the scratch copy.

- [ ] **Step 8: Run the affected suites and the checks**

Run: `npm run typecheck && npm run lint && npm run test:unit && npx playwright test tests/e2e/daylight.spec.ts tests/e2e/shell.spec.ts tests/e2e/a11y.spec.ts tests/e2e/art-light.spec.ts tests/e2e/gallery.spec.ts`
Expected: all PASS, apart from the known skips.

`a11y.spec`'s `'the hero does not move or fade with scroll'` (reduced motion) still passes, because the cover is now static in every mode.

In `art-light.spec`'s `'by day and at dusk nothing tints the canvas'`, the clip is computed below "the nav and its fading backdrop". The +60 margin stays, and the comment changes to "below the nav".

- [ ] **Step 9: Look at it**

Take screenshots at 1440×900 and 390×844:
- the cover's bottom edge at mid-screen;
- the archive's top under the nav.

Save them to `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t23-*.png` and look at them. Expect a straight cover edge with the stripes right under it, and a solid nav ending in a thin brass line over the paper.

- [ ] **Step 10: Checkpoint (no commit)**

List the changed files and stop. The owner commits.

### Task 24: Placard maths (pure, TDD) and plain text from noon

This task adds the placard's colour to the day and widens "plain" to start at noon. The page's look changes only slightly here: kickers and dim text in the rooms turn full ink at noon. Task 25 draws the placards.

**Files:**
- Modify: `src/lib/daylight.ts`
- Modify: `src/styles/tokens.css`
- Test: `tests/unit/daylight.test.ts`, `tests/e2e/tones.spec.ts`

**Interfaces:**
- Consumes: `mixRgb`, `rgbChannels`, `relativeLuminance` (colour.ts); `smoothstep` (motion-math.ts).
- Produces, from `src/lib/daylight.ts`:
  - `BRONZE: { noon: Rgb; dusk: Rgb; night: Rgb }`;
  - `PLACARD_DIM_FROM = 0.2` and `PLACARD_DIM_TO = 0.32`;
  - `placardColor(day: Day): Rgb`;
  - `plainFor(day) = day < PLAIN_TO` (`PLAIN_FROM` is removed);
  - `daylightVars(...)['--placard']`, the placard's face as `"r g b"`.
- Produces, from `src/styles/tokens.css`: `--bronze-noon`, `--bronze-noon-ch`, `--bronze-dusk` and `--bronze-night`.

- [ ] **Step 1: Write the failing unit tests**

In `tests/unit/daylight.test.ts`:
- Remove `PLAIN_FROM` from the import list.
- Add `BRONZE`, `PLACARD_DIM_FROM`, `PLACARD_DIM_TO` and `placardColor` to it.
- Add `relativeLuminance` and `type Rgb` to the `colour.ts` import.

Replace the test `'plainFor covers the middle browns, PLAIN_FROM to PLAIN_TO exclusive'` with:
```ts
test('plainFor: plain from noon until PLAIN_TO (exclusive)', () => {
  assert.equal(plainFor(0), true);
  assert.equal(plainFor(0.25), true);
  assert.equal(plainFor(0.4399), true);
  assert.equal(plainFor(PLAIN_TO), false);
  assert.equal(plainFor(0.5), false);
  assert.equal(plainFor(1), false);
});
```

Replace `roleContrasts` and the two tests that use it (`'every text role meets AA at every point of the day outside the dip [0.2, 0.29)'` and `'no text role ever drops below TEXT_FLOOR, even in the dip'`) with:
```ts
/** Every text role as drawn at this point of the day, on a background: the placard's face, or the bare wall. */
function roleContrasts(day: number, bg: Rgb): Record<string, number> {
  const tone = TONES[toneFor(day)];
  const plain = plainFor(day);
  const dim = plain ? tone.fg : alphaOver(tone.fg, tone.dim, bg);
  const accent = plain ? tone.fg : tone.accent;
  return { fg: contrastRatio(tone.fg, bg), dim: contrastRatio(dim, bg), accent: contrastRatio(accent, bg) };
}

test('on the placard, every text role meets AA at every point of the day outside its dip [0.23, 0.26]', () => {
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    if (day >= 0.23 && day <= 0.26) continue;
    for (const [role, ratio] of Object.entries(roleContrasts(day, placardColor(day)))) {
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('on the placard, no text role ever drops below 3.29, even in the dip', () => {
  let min = Infinity;
  for (let i = 0; i <= 1000; i++) {
    for (const ratio of Object.values(roleContrasts(i / 1000, placardColor(i / 1000)))) min = Math.min(min, ratio);
  }
  assert.ok(min >= TEXT_FLOOR, `minimum ${min.toFixed(3)}`);
  // Measured while planning: 3.294, at day 0.249, where the day tone gives way to the night tone.
  assert.ok(min >= 3.29, `minimum ${min.toFixed(3)}`);
});

test('on the bare wall (the scroll guide labels), every text role meets AA outside the dip [0.2, 0.29)', () => {
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    if (day >= 0.2 && day < 0.29) continue;
    for (const [role, ratio] of Object.entries(roleContrasts(day, wallColor(day)))) {
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('on the bare wall, no text role ever drops below TEXT_FLOOR, even in the dip', () => {
  for (let i = 0; i <= 1000; i++) {
    for (const [role, ratio] of Object.entries(roleContrasts(i / 1000, wallColor(i / 1000)))) {
      assert.ok(ratio >= TEXT_FLOOR, `day ${i / 1000} ${role}: ${ratio.toFixed(2)} < ${TEXT_FLOOR}`);
    }
  }
});
```

After `'the focus ring stays above 3:1 against the wall at every point of the day (WCAG 2.2 non-text)'`, add:
```ts
test('the focus ring stays above 3:1 on the placard at every point of the day (the legend buttons sit on it)', () => {
  let min = Infinity;
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    const ratio = contrastRatio(focusColour(day), placardColor(day));
    min = Math.min(min, ratio);
    assert.ok(ratio >= 3, `day ${day}: focus ring ${ratio.toFixed(2)} < 3`);
  }
  assert.ok(min >= 3.29, `minimum ${min.toFixed(3)}`);
});
```

Add the placard's own tests:
```ts
test('placardColor: sunlit bronze until the light leaves, dusk bronze from PLACARD_DIM_TO, night bronze at night', () => {
  assert.deepEqual(placardColor(0), BRONZE.noon);
  assert.deepEqual(placardColor(PLACARD_DIM_FROM), BRONZE.noon);
  assert.deepEqual(placardColor(PLACARD_DIM_TO), BRONZE.dusk);
  assert.deepEqual(placardColor(0.5), BRONZE.dusk);
  assert.deepEqual(placardColor(1), BRONZE.night);
  assert.equal(PLACARD_DIM_FROM, 0.2);
  assert.equal(PLACARD_DIM_TO, 0.32);
});

test('placardColor only ever darkens as the day goes on', () => {
  let last = Infinity;
  for (let i = 0; i <= 1000; i++) {
    const l = relativeLuminance(placardColor(i / 1000));
    assert.ok(l <= last + 1e-12, `day ${i / 1000}: ${l} > ${last}`);
    last = l;
  }
});

test('daylightVars writes the placard face as --placard, with or without reduced motion', () => {
  for (let i = 0; i <= 100; i++) {
    const day = i / 100;
    assert.equal(daylightVars(day, false)['--placard'], rgbChannels(placardColor(day)));
    assert.equal(daylightVars(day, true)['--placard'], rgbChannels(placardColor(day)));
  }
});

test('the bronze tokens match BRONZE, and --bronze-noon-ch is the noon face as channels', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-noon') as Hex), BRONZE.noon);
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-dusk') as Hex), BRONZE.dusk);
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-night') as Hex), BRONZE.night);
  assert.equal(declared(css, ':root', 'bronze-noon-ch').replace(/\s*\/\*.*$/, ''), rgbChannels(BRONZE.noon));
  assert.deepEqual(BRONZE, { noon: [180, 152, 104], dusk: [66, 38, 20], night: [42, 23, 12] });
});
```
Place them after the helper definitions (`readSrc`, `declared`), so those are in scope.

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run test:unit`
Expected: FAIL, with errors that `BRONZE`, `placardColor`, `PLACARD_DIM_FROM` and `PLACARD_DIM_TO` are not exported, and `plainFor(0)` is false.

- [ ] **Step 3: Implement**

In `src/lib/daylight.ts`, replace the plain block:
```ts
/** Between these days the wall is a middle brown: dim text and accents take the full text colour (spec §4.2). */
export const PLAIN_FROM = 0.08;
export const PLAIN_TO = 0.44;
export const plainFor = (day: Day): boolean => day > PLAIN_FROM && day < PLAIN_TO;
```
with:
```ts
/**
 * Below this day, in the rooms and the scroll guide, dim text and accents take the full text colour (spec §4.2):
 * sunlit bronze is too dark for dim ink or the day-tone brass to pass AA, and the light then passes through the
 * middle browns. The hero is not a room: it keeps its brass.
 */
export const PLAIN_TO = 0.44;
export const plainFor = (day: Day): boolean => day < PLAIN_TO;
```

After `wallColor`, add:
```ts
/** The bronze placards' faces (spec §4.4, §4.5). */
export const BRONZE = {
  noon: [180, 152, 104], // #b49868, sunlit
  dusk: [66, 38, 20], // #422614
  night: [42, 23, 12], // #2a170c
} as const satisfies Record<string, Rgb>;

/** The light leaves the placards between these days (spec §4.4): short, so their text's dip below AA is short. */
export const PLACARD_DIM_FROM = 0.2;
export const PLACARD_DIM_TO = 0.32;

/** A placard's face at any point in the day: sunlit bronze, dusk bronze once the light has left, then night bronze on the wall's own night curve. */
export function placardColor(day: Day): Rgb {
  if (day < 0.5) {
    return mixRgb(BRONZE.noon, BRONZE.dusk, smoothstep((day - PLACARD_DIM_FROM) / (PLACARD_DIM_TO - PLACARD_DIM_FROM)));
  }
  return mixRgb(BRONZE.dusk, BRONZE.night, s2(day));
}
```

In `daylightVars`:
- add `'--placard': rgbChannels(placardColor(day)),` straight after the `'--wall'` entry;
- change the comment above `'--wall'` to `// The same colour as channels: a test hook (the e2e specs read it); no CSS reads it.`;
- change the function's doc comment to: "Two colours change per frame: `--placard` (the placard faces) and the nav backdrop, written by useDaylight. The wall itself and the colonnade crossfade fixed layers."

In `src/styles/tokens.css`, add after `--wall-night`:
```css
  --bronze-noon: #b49868;
  --bronze-noon-ch: 180 152 104; /* the noon face as channels, for rgb(var(--placard, …)) before scripts run; checked in daylight.test.ts */
  --bronze-dusk: #422614;
  --bronze-night: #2a170c;
```
Then change the `[data-plain]` comment's first line to: "Below daylight PLAIN_TO (spec §4.2), in the rooms and the scroll guide, dim text, accents and focus rings take the full text colour, so nothing is fainter than the main text."

- [ ] **Step 4: Run the unit tests**

Run: `npm run test:unit`
Expected: PASS. Use the numbers checked while planning to sanity-check the output:
- placard minimum 3.294 at day 0.249, with AA missed only between 0.231 and 0.26;
- wall minimum 3.36;
- focus ring on the placard at least 3.294.

- [ ] **Step 5: Update the e2e expectation that changed**

In `tests/e2e/tones.spec.ts`, Room I is now plain at its reading position.
- Add a `plain` field to `ROOMS`: `true` for `ars-amatoria`, `false` for the other two.
- In `'room ${room.id} takes the day's tone at its reading position, and has text plates'`, replace `expect(await scene.getAttribute('data-plain')).toBeNull();` with:
```ts
    expect(await scene.getAttribute('data-plain')).toBe(room.plain ? '' : null);
```

- [ ] **Step 6: Run the checks**

Run: `npm run typecheck && npm run lint && npx playwright test tests/e2e/tones.spec.ts tests/e2e/art-light.spec.ts tests/e2e/daylight.spec.ts tests/e2e/a11y.spec.ts`
Expected: PASS, apart from the known skips. The text still sits on the old soft plates, so the wall-based contrast tests still apply and only grow stronger: plain text is darker.

- [ ] **Step 7: Checkpoint (no commit)**

List the changed files and stop. The owner commits.

---

### Task 25: The bronze placards

**Files:**
- Modify: `src/gallery/Scene.tsx` (add `data-placard` to the text block and the credit line)
- Modify: `src/gallery/Scene.module.css` (the placards replace the plates; `.tomb` gets `z-index: 0`; `--plate-top` becomes `--placard-top`)
- Test: `tests/e2e/tones.spec.ts`, `tests/e2e/art-light.spec.ts`

**Interfaces:**
- Consumes: `--placard` (Task 24, written by `useDaylight`); `--bronze-noon-ch` (Task 24); `--cast-x`, `--cast-y` and `--cast-o` (existing daylightVars); `twoFrames` (Task 23).
- Produces: `[data-placard]` on `.text` and `.tomb`. The placard face is drawn by `[data-placard]::before`, its shadow by `[data-placard]::after`.

- [ ] **Step 1: Write the failing tests**

In `tests/e2e/tones.spec.ts`, replace `currentWall` with:
```ts
/** The placards' face right now (useDaylight's --placard). */
async function currentPlacard(page: Page): Promise<Rgb> {
  const channels = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--placard').trim());
  return channels.split(' ').map(Number) as unknown as Rgb;
}

/** How a placard is drawn: its face colour, mask, bevel and shadow. */
function placardLook(el: Element) {
  const face = getComputedStyle(el, '::before');
  const shadow = getComputedStyle(el, '::after');
  return {
    content: face.content,
    face: face.backgroundColor,
    mask: face.getPropertyValue('mask-image') || face.getPropertyValue('-webkit-mask-image'),
    bevel: face.boxShadow,
    shadow: shadow.content,
  };
}
```

Replace `'room ${room.id} takes the day's tone at its reading position, and has text plates'` with:
```ts
  test(`room ${room.id} takes the day's tone at its reading position, and its text sits on bronze placards`, async ({ page }) => {
    await page.goto('/');
    await centreOn(page, `#scene-${room.id}`);
    const scene = page.locator(`#scene-${room.id}`);
    await expect(scene).toHaveAttribute('data-tone', room.tone);
    expect(await scene.getAttribute('data-plain')).toBe(room.plain ? '' : null);
    await expect(scene.locator('h2')).toHaveCSS('color', room.title);
    const placards = scene.locator('[data-placard]');
    await expect(placards).toHaveCount(2);
    const face = `rgb(${(await currentPlacard(page)).join(', ')})`;
    for (const placard of await placards.all()) {
      const look = await placard.evaluate(placardLook);
      expect(look.content).not.toBe('none');
      expect(look.face).toBe(face);
      expect(look.mask).toBe('none');
      expect(look.bevel).not.toBe('none');
      expect(look.shadow).not.toBe('none');
    }
  });
```

In `describe('contrast')`:
- In `'every text element in ${room.id} clears AA over the wall with the room centred'`, rename it to `'every text element in ${room.id} clears AA on its placard with the room centred'` and replace `const wall = await currentWall(page);` with `const wall = await currentPlacard(page);`.
- In `'through the middle browns, text in Rooms I and II never drops below the 3:1 floor'`, rename it to `'through the middle browns, text in Rooms I and II never drops below the 3:1 floor on its placard'`, make the same replacement, and increase the steps from 16 to 32 (the placard's dip is short).

Rename `describe('plates stay out of the way')` to `describe('placards stay out of the way')`. In its two tests, rename "text plate" to "text placard" and select the text block as `scene.querySelector<HTMLElement>('[data-placard]:not(p)')!`, not `h2`'s parent. Then add, in the same describe:
```ts
  test('the credit placard sits above the painting\'s cast shadow', async ({ page }) => {
    await page.goto('/');
    for (const room of ROOMS) await expect(page.locator(`#scene-${room.id} p[data-placard]`)).toHaveCSS('z-index', '0');
  });
```

Add to `tests/e2e/art-light.spec.ts` (and add `twoFrames` to its helper imports):
```ts
test('a placard\'s shadow moves with the light', async ({ page }) => {
  await page.goto('/');
  const shadowOf = (scene: string) =>
    page.locator(`#scene-${scene} p[data-placard]`).evaluate((el) => getComputedStyle(el, '::after').transform);
  await centreOn(page, '#scene-ars-amatoria');
  await twoFrames(page);
  const early = await shadowOf('ars-amatoria');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 2);
  await twoFrames(page);
  expect(await shadowOf('ars-amatoria')).not.toBe(early);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 800, height: 700 },
]) {
  test(`the placards' shadows never fall on a painting at ${size.width}px, by day or at dusk`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    for (const scene of ['ars-amatoria', 'apollo-daphne']) {
      await centreOn(page, `#scene-${scene}`);
      await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
      const img = page.locator(`#scene-${scene} [data-frame] img`);
      await img.evaluate((el) => (el as HTMLImageElement).decode());
      const frame = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!;
      const top = Math.max(frame.y + 2, (await page.locator('[data-nav]').boundingBox())!.height + 60);
      const clip = { x: frame.x + 2, y: top, width: frame.width - 4, height: Math.min(frame.y + frame.height - 2, size.height) - top };
      await twoFrames(page);
      const lit = await page.screenshot({ clip });
      const hide = await page.addStyleTag({ content: '[data-placard]::after { visibility: hidden !important; }' });
      await twoFrames(page);
      const bare = await page.screenshot({ clip });
      await hide.evaluate((el) => (el as Element).remove());
      if (Buffer.compare(lit, bare) !== 0) {
        expect(await maxChannelDifference(page, lit, bare), `${scene}: a placard's shadow reaches the canvas`).toBeLessThanOrEqual(RESAMPLING_NOISE);
      }
    }
  });
}
```

In the credit-line test `'the credit line keeps AA on the wall and shadow behind it …'`:
- rename it `'the credit line keeps AA on its placard …'`;
- replace `worstContrast` so it honours plain text (Room I is plain now);
- read each room's tone and plain at measuring time.

```ts
const worstContrast = (tone: 'day' | 'night', plain: boolean, pixels: Rgb[]) => {
  const { fg, dim } = TONES[tone];
  return Math.min(...pixels.map((px) => contrastRatio(plain ? fg : alphaOver(fg, dim, px), px)));
};
```
The loop body becomes:
```ts
      for (const { scene } of CREDIT_ROOMS) {
        const pixels = await pixelsBehindCredit(page, scene, !reduced);
        const { tone, plain } = await page
          .locator(`#scene-${scene}`)
          .evaluate((el) => ({ tone: el.getAttribute('data-tone') as 'day' | 'night', plain: el.hasAttribute('data-plain') }));
        expect(pixels.length).toBeGreaterThan(50);
        expect(worstContrast(tone, plain, pixels), `${scene} credit contrast`).toBeGreaterThanOrEqual(AA);
      }
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx playwright test tests/e2e/tones.spec.ts tests/e2e/art-light.spec.ts --project=chromium -g "placard"`
Expected: FAIL. `[data-placard]` is not found yet, and the shadow tests time out on the missing elements.

- [ ] **Step 3: Mark the placards**

In `src/gallery/Scene.tsx`, add `data-placard=""`:
- to `<p className={styles.tomb}>`, which becomes `<p className={styles.tomb} data-placard="">`;
- to `<motion.div className={styles.text} style={textStyle}>`, which becomes `<motion.div className={styles.text} style={textStyle} data-placard="">`.

- [ ] **Step 4: Draw them**

In `src/gallery/Scene.module.css`, replace the whole block from the comment `/* Text plates: a patch of the current wall …` through the rule `.tomb::before { z-index: -2; }` with:
```css
/* Bronze placards (spec §4.4, Part 4): each text block sits on a real object fixed to the wall.
   - The face is one flat colour, --placard (written per frame by useDaylight from placardColor), so the text's
     contrast depends on it alone; tests/unit/daylight.test.ts checks every text role on it at every point of the day.
   - The 3D is all edge: a lit bevel top and left (the light comes from the upper left), a dark bevel bottom and
     right, three pixels of thickness, and an engraved double line 6px inside the edge. Nothing fades.
   - The sides reach at most half the column gap less 0.25rem (0.75rem at least), so a placard never reaches a
     painting; stacked, the text placard starts half the row gap above its text (--placard-top). */
.text,
.tomb {
  --pad-x: max(0.75rem, min(1.75rem, calc(var(--gap) / 2 - 0.25rem)));
  --pad-y: var(--placard-top, 1.5rem);
  --pad-b: 1.5rem;
}

.text::before,
.tomb::before {
  content: '';
  position: absolute;
  inset: calc(-1 * var(--pad-y)) calc(-1 * var(--pad-x)) calc(-1 * var(--pad-b));
  z-index: -1;
  border-radius: 2px;
  background: rgb(var(--placard, var(--bronze-noon-ch)));
  box-shadow:
    inset 1px 1px 0 rgb(255 236 196 / 0.38),
    inset -1px -1px 0 rgb(0 0 0 / 0.5),
    inset 0 0 0 6px rgb(var(--placard, var(--bronze-noon-ch))),
    inset 0 0 0 7px rgb(0 0 0 / 0.32),
    inset 0 0 0 8px rgb(255 236 196 / 0.16),
    1px 1px 0 rgb(0 0 0 / 0.55),
    2px 2px 0 rgb(0 0 0 / 0.5),
    3px 3px 0 rgb(0 0 0 / 0.45);
  pointer-events: none;
}

/* The placard's shadow on the wall: a pre-blurred block that only moves and fades with the day, like the painting's
   (ArtPlane .cast), at a fifth of its reach (a placard stands close to the wall). Short enough that a text placard's
   dusk shadow never reaches the canvas beside it (tests/e2e/art-light.spec.ts, at 800px and 1440px). */
.text::after,
.tomb::after {
  content: '';
  position: absolute;
  inset: calc(-1 * var(--pad-y)) calc(-1 * var(--pad-x)) calc(-1 * var(--pad-b));
  z-index: -2;
  background: #000;
  filter: blur(0.4rem);
  opacity: calc(var(--cast-o, 0.35) * 0.8);
  transform: translate(calc(var(--cast-x, 1.5rem) * 0.2), calc(var(--cast-y, 1.25rem) * 0.2));
  will-change: transform, opacity;
  pointer-events: none;
}

/* The credit placard sits just under the frame. z-index 0 makes the credit line a stacking context above the
   painting's cast shadow and the lamp pool (z-index -1 in the art column), so its contrast depends only on its face;
   its own face and shadow (z-index -1 and -2) stay behind its text. */
.tomb {
  --placard-top: 0.6rem;
  z-index: 0;
}
```

In the `@media (max-width: 760px)` block, change the rule `.text { --plate-top: calc(var(--gap) / 2); }` to `.text { --placard-top: calc(var(--gap) / 2); }`, and its comment to "Stacked, the text placard must not rise over the credit line above it."

In the `.tomb` rule near the top of the file, the comment says the margin keeps the credit "just clear of the painting's cast shadow … ink text on shadowed wall would miss AA". Replace it with: "Clear of the frame and its cast shadow: the credit placard (below) sits above the shadow either way."

Confirm no `--plate-top` is left: `grep -rn 'plate-top' src` prints nothing.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test tests/e2e/tones.spec.ts tests/e2e/art-light.spec.ts tests/e2e/gallery.spec.ts tests/e2e/a11y.spec.ts`
Expected: PASS on all three projects, apart from the known skips.

If the shadow test fails at 800px, lower the `0.2` reach factor in `.text::after` / `.tomb::after` to `0.15`. Update the comment and report it; do not change the blur.

If a credit AA test fails, read which room and which pixels:
- Do not darken or lighten the face (the unit tests own its colour).
- Check that `.tomb` resolves `z-index: 0`, and that nothing else (the lamp pool, the cast shadow) draws over the credit placard.

- [ ] **Step 6: Run the checks**

Run: `npm run typecheck && npm run lint && npm run test:unit && npm run test:e2e`
Expected: all PASS, apart from the known skips.

- [ ] **Step 7: Look at them**

Take screenshots at 1440×900 and 390×844, saved as `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t25-*.png`:
- Room I at noon;
- Room II at dusk;
- Room III at night;
- day 0.25, the darkening.

Look at them against the approved mockup, `.superpowers/brainstorm/*/content/placard-3d-v3.html` (option 1) and `placard-noon-v2.html` (option B). Report honestly what does and doesn't read as a 3D object.

- [ ] **Step 8: Checkpoint (no commit)**

List the changed files and stop. The owner commits.

---

### Task 26: The scroll guide replaces the day dial

> **Amendments (2026-12-04, from execution; see the SDD ledger):**
> - **Per-element paper switch.** Each stop, the hour and the line take `data-paper` from their own centre against the Bibliotheca's top edge.
> - **Phones.** The line and marker sit in the gutter, right of every placard face.
> - **Soft glow behind each label and the hour (owner's choice; replaces the backing box).** It is wide and very soft, with no visible corners, in the wall colour (paper colour over the paper). It crossfades fixed-colour noon/dusk/night/paper layers with `--wall-dusk-o`/`--wall-night-o` under elliptical masks, so no filter repaints per frame. Its near-solid core covers the text, and the AA test (4.5, unchanged) passes. A label the paper edge crosses splits at the edge: wall glow and marble text above, paper glow and ink below.


**Files:**
- Create: `src/lib/guide.ts` (pure maths)
- Create: `tests/unit/guide.test.ts`
- Create: `src/sections/ScrollGuide.tsx`, `src/sections/ScrollGuide.module.css`, `src/sections/useScrollGuide.ts`
- Create: `tests/e2e/guide.spec.ts`
- Modify: `src/App.tsx` (render `<ScrollGuide />`)
- Modify: `src/gallery/useDaylight.ts` (tone the guide too; comments)
- Modify: `src/lib/daylight.ts` (remove `--dial-*`), `tests/unit/daylight.test.ts`
- Modify: `src/sections/Nav.tsx`, `src/sections/Nav.module.css` (the dial leaves the nav)
- Modify: `src/styles/tokens.css` (`--guide-lane`)
- Modify: `src/gallery/Scene.module.css` (`.stage` right padding), `src/sections/Paper.module.css` (`.paper` right padding)
- Modify: `tests/e2e/shell.spec.ts` (the nav tests move here), `tests/e2e/a11y.spec.ts` (one comment)
- Delete: `src/sections/DayDial.tsx`, `src/sections/DayDial.module.css`, `tests/e2e/dial.spec.ts`

**Interfaces:**
- Consumes:
  - `hourAt` and `showHour`'s `[data-hour]`, `[data-hour-latin]` and `[data-hour-english]` contract (useDaylight writes the hour into whichever element carries them);
  - `--sun` and `--moon` (daylightVars);
  - `[data-tone]` and `[data-plain]` tokens (tokens.css);
  - `pngPixels` and `twoFrames` (Task 23 helpers);
  - `scrollToY` and `centreOn` (helpers).
- Produces, from `src/lib/guide.ts`:
  - `NEAR_PX = 22`;
  - `scrollProgress(top: number, maxScroll: number): number`, in 0..1;
  - `stopFraction(targetTop: number, marginTop: number, maxScroll: number): number`, in 0..1;
  - `nearStop(progress: number, stop: number, trackPx: number): boolean`.
- Produces in the DOM:
  - `[data-guide]` (aria-hidden, `data-tone`, `data-plain`, `data-paper`, `--guide-p`);
  - `[data-stop="<href>"]` (with `--stop` and `data-near`), each holding one `a[tabindex="-1"]`;
  - `[data-runner]`, `[data-marker]` and `[data-hour]`.
- Produces from `tokens.css`: `--guide-lane`, which is `0px`, or `12rem` when the viewport is wider than 1000px.

- [ ] **Step 1: Write the failing unit tests**

Create `tests/unit/guide.test.ts`:
```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEAR_PX, nearStop, scrollProgress, stopFraction } from '../../src/lib/guide.ts';

test('scrollProgress is the share of the page scrolled, clamped to 0..1', () => {
  assert.equal(scrollProgress(0, 1000), 0);
  assert.equal(scrollProgress(500, 1000), 0.5);
  assert.equal(scrollProgress(1000, 1000), 1);
  assert.equal(scrollProgress(1200, 1000), 1); // iOS rubber-banding past the end
  assert.equal(scrollProgress(-40, 1000), 0); // and past the top
  assert.equal(scrollProgress(50, 0), 0); // a page that does not scroll
});

test('scrollProgress moves at one steady speed: equal scroll steps make equal marker steps', () => {
  const max = 18_437;
  const steps = Array.from({ length: 50 }, (_, i) => scrollProgress((i + 1) * 300, max) - scrollProgress(i * 300, max));
  for (const step of steps) assert.ok(Math.abs(step - 300 / max) < 1e-12, `step ${step}`);
});

test('stopFraction: where the marker will be once the anchor lands under the nav', () => {
  assert.equal(stopFraction(5060, 60, 10_000), 0.5);
  assert.equal(stopFraction(30, 60, 10_000), 0); // an anchor nearer the top than its margin
  assert.equal(stopFraction(12_000, 60, 10_000), 1); // an anchor the page cannot scroll to the top
});

test('nearStop: true while the marker is within NEAR_PX of a stop, on either side', () => {
  assert.equal(NEAR_PX, 22);
  assert.equal(nearStop(0.25, 0.25, 1000), true);
  assert.equal(nearStop(0.25 + 0.021, 0.25, 1000), true);
  assert.equal(nearStop(0.25 - 0.021, 0.25, 1000), true);
  assert.equal(nearStop(0.25 + 0.023, 0.25, 1000), false);
  assert.equal(nearStop(0.25 - 0.023, 0.25, 1000), false);
  assert.equal(nearStop(0.5, 0.25, 0), false); // a track with no height yet
});
```

In `tests/unit/daylight.test.ts`:
- Rename `'daylightVars at noon: noon colonnade only, lamp off, sun at the top of the dial'` to `'daylightVars at noon: noon colonnade only, lamp off, the sun showing'`, and delete its two `--dial-x`/`--dial-y` asserts.
- Rename `'daylightVars at night: moonlight, lamp on, crescent moon at the horizon'` to `'daylightVars at night: moonlight, lamp on, the moon showing'`, and delete its two `--dial-*` asserts.
- Add:
```ts
test('daylightVars no longer writes the old dial (the scroll guide replaced it)', () => {
  for (const day of [0, 0.5, 1]) {
    for (const key of Object.keys(daylightVars(day, false))) assert.ok(!key.startsWith('--dial'), key);
  }
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run test:unit`
Expected: FAIL, with the error that `src/lib/guide.ts` cannot be found, and `--dial-x` still written.

- [ ] **Step 3: Implement the maths**

Create `src/lib/guide.ts`:
```ts
/**
 * The scroll guide's maths (spec §7, Part 4). The guide is a scroll position indicator: its marker moves at one
 * steady speed with the page, cover to colophon, independent of the day (which runs over the rooms only).
 */

/** A stop's label hides while the marker is closer than this, in px along the track, so the hour beside the marker never overlaps it. */
export const NEAR_PX = 22;

const unit = (v: number) => Math.min(1, Math.max(0, v));

/** The share of the page scrolled, 0 at the top and 1 at the bottom. */
export function scrollProgress(top: number, maxScroll: number): number {
  return maxScroll <= 0 ? 0 : unit(top / maxScroll);
}

/** Where the marker will be once an anchor at document y `targetTop`, with scroll-margin-top `marginTop`, has landed. */
export function stopFraction(targetTop: number, marginTop: number, maxScroll: number): number {
  return scrollProgress(targetTop - marginTop, maxScroll);
}

/** Whether the marker, at `progress`, is within NEAR_PX of the stop at `stop`, on a track `trackPx` tall. */
export function nearStop(progress: number, stop: number, trackPx: number): boolean {
  return Math.abs(progress - stop) * trackPx < NEAR_PX;
}
```

In `src/lib/daylight.ts`, in `daylightVars`:
- delete `const angle = (day * Math.PI) / 2;`;
- delete the three entries `'--dial-x'`, `'--dial-y'` and `'--dial-p'`;
- change the comment above `'--day'` to `// A test hook: the e2e specs read it, and no CSS does.`;
- keep `'--sun'` and `'--moon'`, which the scroll guide's marker reads.

Run: `npm run test:unit`
Expected: PASS.

- [ ] **Step 4: Write the failing e2e tests**

Create `tests/e2e/guide.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';
import { contrastRatio, type Rgb } from '../../src/lib/colour.ts';
import { AA } from '../../src/lib/daylight.ts';
import { centreOn, parseColour, pngPixels, scrollToY, twoFrames } from './helpers.ts';

const STOPS = [
  { href: '#ars-amatoria', label: 'I' },
  { href: '#apollo-daphne', label: 'II' },
  { href: '#pyramus-thisbe', label: 'III' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#fontes', label: 'Fontes' },
] as const;

const maxScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

/** Where the marker is drawn, as a share of the guide's height (0 at its top, 1 at its bottom). */
const drawnProgress = (page: Page) =>
  page.evaluate(() => {
    const guide = document.querySelector('[data-guide]')!.getBoundingClientRect();
    const marker = document.querySelector('[data-guide] [data-marker]')!.getBoundingClientRect();
    return (marker.top + marker.height / 2 - guide.top) / guide.height;
  });

/** A stop's tick centre against the marker's centre, in px. */
const markerToStop = (page: Page, href: string) =>
  page.evaluate((h) => {
    const stop = document.querySelector(`[data-guide] [data-stop="${h}"]`)!.getBoundingClientRect();
    const marker = document.querySelector('[data-guide] [data-marker]')!.getBoundingClientRect();
    return Math.abs(stop.top + stop.height / 2 - (marker.top + marker.height / 2));
  }, href);

test('the marker moves at one steady speed with the scroll, from the top of the page to the bottom', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i <= 10; i++) {
    await scrollToY(page, Math.round(((await maxScroll(page)) * i) / 10));
    // Within 0.005 of the guide's height: about 3.5px on an 800px screen.
    await expect.poll(() => drawnProgress(page), `at ${i * 10}% of the page`).toBeCloseTo(i / 10, 2);
  }
});

test('the guide is decorative: hidden from assistive tech, with no tab stops', async ({ page }) => {
  await page.goto('/');
  const guide = page.locator('[data-guide]');
  await expect(guide).toHaveAttribute('aria-hidden', 'true');
  await expect(guide.locator('a')).toHaveCount(STOPS.length);
  for (const link of await guide.locator('a').all()) await expect(link).toHaveAttribute('tabindex', '-1');
  await expect(guide.locator('[tabindex]:not([tabindex="-1"]), button, input')).toHaveCount(0);
});

test('the hour follows the day', async ({ page }) => {
  await page.goto('/');
  const latin = page.locator('[data-guide] [data-hour-latin]');
  await expect(latin).toHaveText('HORA SEXTA');
  await centreOn(page, '#scene-apollo-daphne');
  await expect(latin).toHaveText('VESPER');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(latin).toHaveText('PRIMA VIGILIA');
  await expect(page.locator('[data-guide] [data-hour-english]')).toHaveText('first watch');
});

test('the guide takes the rooms\' tone, then ink once the Bibliotheca reaches mid-screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels are hidden on phones; the tone itself is the same');
  await page.goto('/');
  const guide = page.locator('[data-guide]');
  const label = guide.locator('[data-stop="#fontes"] a');
  await expect(guide).toHaveAttribute('data-tone', 'day');
  await expect(guide).toHaveAttribute('data-plain', '');
  await expect(label).toHaveCSS('color', 'rgb(37, 35, 30)');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(guide).toHaveAttribute('data-tone', 'night');
  expect(await guide.getAttribute('data-plain')).toBeNull();
  expect(await guide.getAttribute('data-paper')).toBeNull();
  await expect(label).toHaveCSS('color', 'rgb(233, 223, 201)');
  await page.locator('#bibliotheca').evaluate((el) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2 + 20, behavior: 'instant' });
  });
  await expect(guide).toHaveAttribute('data-paper', '');
  await expect(label).toHaveCSS('color', 'rgb(37, 35, 30)');
});

test('the guide\'s text keeps AA over the wall and its stripes, with each room centred', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels and the hour are hidden on phones');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const scene of ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe']) {
    await centreOn(page, `#scene-${scene}`);
    await twoFrames(page);
    const texts = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-guide] [data-stop]:not([data-near]) a, [data-guide] [data-hour] > span'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { colour: getComputedStyle(el).color, box: { x: r.x, y: r.y, width: r.width, height: r.height } };
        })
        .filter((t) => t.box.width > 0 && t.box.y > 0 && t.box.y + t.box.height < window.innerHeight),
    );
    expect(texts.length, `${scene}: labels and hour found`).toBeGreaterThanOrEqual(4);
    const hide = await page.addStyleTag({ content: '[data-guide] a, [data-guide] [data-hour] { visibility: hidden !important; }' });
    await twoFrames(page);
    for (const { colour, box } of texts) {
      const { width, height, data } = await pngPixels(page, await page.screenshot({ clip: box }));
      const fg = parseColour(colour).rgb;
      let worst = Infinity;
      for (let i = 0; i < width * height * 4; i += 4) worst = Math.min(worst, contrastRatio(fg, [data[i], data[i + 1], data[i + 2]] as Rgb));
      expect(worst, `${scene}: guide text ${colour} at y=${Math.round(box.y)}`).toBeGreaterThanOrEqual(AA);
    }
    await hide.evaluate((el) => (el as Element).remove());
  }
});

test.describe('stops', () => {
  test.use({ reducedMotion: 'reduce' }); // instant anchor jumps, so the landing can be read at once

  for (const stop of STOPS) {
    test(`clicking ${stop.label} lands on its place, with the marker on its tick`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the guide shows only its line and marker on phones');
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await page.locator(`[data-guide] [data-stop="${stop.href}"] a`).click();
      await expect.poll(() => page.evaluate(() => location.hash)).toBe(stop.href);
      const missedBy = () =>
        page.evaluate((href) => {
          const target = document.querySelector<HTMLElement>(href)!;
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const landing = target.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(target).scrollMarginTop);
          return Math.abs(window.scrollY - Math.min(max, Math.max(0, landing)));
        }, stop.href);
      await expect.poll(missedBy).toBeLessThanOrEqual(1);
      await expect.poll(() => markerToStop(page, stop.href)).toBeLessThanOrEqual(2);
      await expect(page.locator(`[data-guide] [data-stop="${stop.href}"]`)).toHaveAttribute('data-near', '');
      // A click does not leave focus inside the aria-hidden guide.
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-guide]'))).toBe(false);
    });
  }

  test('a label hides while the marker passes it, and shows again once it has gone by', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the guide shows only its line and marker on phones');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const stop = page.locator('[data-guide] [data-stop="#apollo-daphne"]');
    const { at, track } = await stop.evaluate((el) => ({
      at: Number(el.style.getPropertyValue('--stop')),
      track: document.querySelector('[data-guide]')!.getBoundingClientRect().height,
    }));
    const max = await maxScroll(page);
    const markerAt = (px: number) => scrollToY(page, Math.round((at + px / track) * max));
    await markerAt(10);
    await expect(stop).toHaveAttribute('data-near', '');
    await expect(stop.locator('a')).toHaveCSS('opacity', '0');
    await markerAt(40);
    await expect.poll(() => stop.getAttribute('data-near')).toBeNull();
    await expect(stop.locator('a')).toHaveCSS('opacity', '1');
    await markerAt(-40);
    await expect.poll(() => stop.getAttribute('data-near')).toBeNull();
  });
});

test.describe('room for the guide', () => {
  test.use({ reducedMotion: 'reduce' }); // the parallax rests, so every box is where the layout puts it

  for (const width of [1001, 1280, 1920]) {
    test(`at ${width}px the guide's labels and hour stay clear of the content`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the guide shows only its line and marker on phones');
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const places = [null, '#scene-ars-amatoria', '#scene-apollo-daphne', '#scene-pyramus-thisbe', '#bibliotheca', '#fontes'];
      for (const place of places) {
        if (place?.startsWith('#scene-')) await centreOn(page, place);
        else if (place) await page.locator(place).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
        await twoFrames(page);
        const { guideLeft, contentRight, what } = await page.evaluate(() => {
          const shown = Array.from(document.querySelectorAll<HTMLElement>('[data-guide] [data-stop]:not([data-near]) a, [data-guide] [data-hour] > span'));
          const guideLeft = Math.min(...shown.map((el) => el.getBoundingClientRect().left));
          const inView = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
          let contentRight = -Infinity;
          let what = '';
          const reach = (el: Element, right: number) => {
            if (right > contentRight) {
              contentRight = right;
              what = `${el.tagName.toLowerCase()}.${el.className}`;
            }
          };
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          for (const el of document.querySelectorAll('[data-frame]')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right);
          }
          // A placard reaches up to 1.75rem past its text (Scene.module.css --pad-x).
          for (const el of document.querySelectorAll('[data-placard]')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right + 1.75 * rem);
          }
          for (const el of document.querySelectorAll('#bibliotheca > *, #fontes > *, footer > *')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right);
          }
          // The cover: its title's box ends with one letter-spacing of empty space (its negative right margin
          // re-centres the letters), so the last letter ends that much earlier.
          for (const el of document.querySelectorAll('header > div > *')) {
            const r = el.getBoundingClientRect();
            const trailing = el.tagName === 'H1' ? parseFloat(getComputedStyle(el).letterSpacing) : 0;
            if (inView(r)) reach(el, r.right - trailing);
          }
          return { guideLeft, contentRight, what };
        });
        expect(guideLeft, `${place ?? 'the cover'}: guide text vs ${what}`).toBeGreaterThanOrEqual(contentRight);
      }
    });
  }

  test('at 1000px and below the guide is only its line and marker, and the page keeps its old width', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.goto('/');
    const guide = page.locator('[data-guide]');
    await expect(guide.locator('[data-marker]')).toBeVisible();
    await expect(guide.locator('ol')).toBeHidden();
    await expect(guide.locator('[data-hour]')).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--guide-lane').trim())).toBe('0px');
    await page.setViewportSize({ width: 1001, height: 800 });
    await expect(guide.locator('ol')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    const box = (await guide.locator('[data-marker]').boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
```

Append the nav tests to `tests/e2e/shell.spec.ts`, which were in `dial.spec.ts` before. They change in two ways: the hour has left the nav, so the "Room III" case and the dial checks go; and the brand must stay clear of what follows it.
```ts
test('the links collapse into the Menu at 1000px and below', async ({ page }) => {
  await page.setViewportSize({ width: 1001, height: 800 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Exhibition' });
  await expect(nav.getByRole('link', { name: 'Fontes', exact: true })).toBeVisible();
  await expect(nav.getByRole('button', { name: 'Menu' })).toBeHidden();
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect(nav.getByRole('button', { name: 'Menu' })).toBeVisible();
});

// 1001 is the tightest width above the link-collapse breakpoint.
for (const width of [361, 390, 768, 1001, 1024, 1280]) {
  test(`the nav does not overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const nav = page.locator('nav[data-nav]');
    const { scroll, client } = await nav.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(scroll).toBeLessThanOrEqual(client);
    // The Menu button, or the row of links, whichever is shown, sits fully inside the viewport, right of the brand.
    const menu = nav.getByRole('button', { name: 'Menu' });
    const collapsed = await menu.isVisible();
    const first = collapsed ? menu : nav.getByRole('link', { name: 'I · Ars' });
    const last = collapsed ? menu : nav.getByRole('link', { name: 'Fontes', exact: true });
    const end = (await last.boundingBox())!;
    expect(end.x + end.width).toBeLessThanOrEqual(width);
    const brand = (await nav.getByRole('link', { name: 'OVIDIUS' }).boundingBox())!;
    expect(brand.x + brand.width).toBeLessThanOrEqual((await first.boundingBox())!.x);
  });
}

test('the nav no longer holds the day dial', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('nav [data-dial], nav [data-hour]')).toHaveCount(0);
});
```
If `shell.spec.ts` lacks `twoFrames`/helpers imports from Task 23, leave its imports as they are: these tests need none.

Delete `tests/e2e/dial.spec.ts`. In `tests/e2e/a11y.spec.ts`, change "nav overflow (dial.spec)" in the opening comment to "nav overflow (shell.spec), the scroll guide (guide.spec)".

- [ ] **Step 5: Run them to verify they fail**

Run: `npx playwright test tests/e2e/guide.spec.ts tests/e2e/shell.spec.ts --project=chromium`
Expected: the guide tests FAIL (`[data-guide]` is not found), and so does `'the nav no longer holds the day dial'`. The other nav tests pass.

- [ ] **Step 6: Build the guide**

Create `src/sections/useScrollGuide.ts`:
```ts
import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { nearStop, scrollProgress, stopFraction } from '../lib/guide.ts';

interface Stop {
  el: HTMLElement;
  at: number;
  near: boolean;
}

/**
 * Moves the scroll guide (spec §7): once per scroll frame, writes its progress (--guide-p, which feeds transforms only),
 * hides the label the marker is passing (data-near) and turns the guide to ink over the paper sections (data-paper).
 * Everything it measures (the page's length, the track, where each stop lands) is read on resize, never per frame.
 */
export function useScrollGuide() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const maxScroll = useRef(0);
  const trackPx = useRef(0);
  const paperFrom = useRef(Infinity);
  const stops = useRef<Stop[]>([]);
  const paperNow = useRef<boolean | null>(null);

  const paint = useCallback((top: number) => {
    const guide = ref.current;
    if (!guide) return;
    const progress = scrollProgress(top, maxScroll.current);
    guide.style.setProperty('--guide-p', progress.toFixed(5));
    for (const stop of stops.current) {
      const near = nearStop(progress, stop.at, trackPx.current);
      if (near !== stop.near) {
        stop.near = near;
        stop.el.toggleAttribute('data-near', near);
      }
    }
    const paper = top > paperFrom.current;
    if (paper !== paperNow.current) {
      paperNow.current = paper;
      guide.toggleAttribute('data-paper', paper);
    }
  }, []);

  useEffect(() => {
    const measure = () => {
      const guide = ref.current;
      if (!guide) return;
      maxScroll.current = document.documentElement.scrollHeight - window.innerHeight;
      trackPx.current = guide.getBoundingClientRect().height;
      // Ink on paper once the Bibliotheca's top is above the middle of the screen.
      const archive = document.getElementById('bibliotheca');
      paperFrom.current = archive ? archive.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2 : Infinity;
      stops.current = Array.from(guide.querySelectorAll<HTMLElement>('[data-stop]')).map((el) => {
        const target = document.querySelector<HTMLElement>(el.dataset.stop!);
        const at = target
          ? stopFraction(
              target.getBoundingClientRect().top + window.scrollY,
              parseFloat(getComputedStyle(target).scrollMarginTop) || 0,
              maxScroll.current,
            )
          : 0;
        el.style.setProperty('--stop', at.toFixed(5));
        return { el, at, near: el.hasAttribute('data-near') };
      });
      paperNow.current = null;
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    // The page's scrollable length depends on the viewport height too (the mobile URL bar).
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
  return ref;
}
```

Create `src/sections/ScrollGuide.tsx`:
```tsx
import type { MouseEvent } from 'react';
import styles from './ScrollGuide.module.css';
import { useScrollGuide } from './useScrollGuide.ts';

const STOPS = [
  { href: '#ars-amatoria', label: 'I' },
  { href: '#apollo-daphne', label: 'II' },
  { href: '#pyramus-thisbe', label: 'III' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#fontes', label: 'Fontes' },
] as const;

/** A click jumps without focusing the link, so focus never lands inside the aria-hidden guide. */
function keepFocus(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
}

/**
 * The scroll guide (spec §7, Part 4): a line down the right edge, the marker (sun, or moon at night) moving with
 * the scroll, the Roman hour beside it, and a named stop for each place. Decorative: the nav carries the same links.
 * useScrollGuide moves it; useDaylight sets its tone and writes the hour.
 *
 * The two hour spans hold stable initial text (the noon hour). useDaylight's showHour() writes their textContent
 * directly, so React must never own or re-render that text: keep these literals static and never feed them props.
 */
export function ScrollGuide() {
  const ref = useScrollGuide();
  return (
    <div ref={ref} className={styles.guide} aria-hidden="true" data-guide="" data-decorative="" data-tone="day" data-plain="">
      <span className={styles.track} />
      <span className={styles.travelled} />
      <ol className={styles.stops}>
        {STOPS.map((stop) => (
          <li key={stop.href} className={styles.stop} data-stop={stop.href}>
            <a href={stop.href} tabIndex={-1} onMouseDown={keepFocus}>
              {stop.label}
            </a>
          </li>
        ))}
      </ol>
      <div className={styles.runner} data-runner="">
        <svg className={styles.marker} data-marker="" viewBox="-5 -5 10 10" width="10" height="10">
          <circle className={styles.sun} r="3.2" />
          <path className={styles.moon} d="M1.7 -2.9 A3.4 3.4 0 1 0 1.7 2.9 A3.1 3.1 0 0 1 1.7 -2.9 Z" />
        </svg>
        <span className={styles.hour} data-hour="">
          <span lang="la" data-hour-latin="">
            HORA SEXTA
          </span>
          <span className={styles.gloss} data-hour-english="">
            noon
          </span>
        </span>
      </div>
    </div>
  );
}
```

Create `src/sections/ScrollGuide.module.css`:
```css
/* The scroll guide (spec §7, Part 4). One px wide: everything else hangs off it. Per frame only transforms move
   (--guide-p feeds .travelled and .runner); data-near, data-paper and the tone change only at thresholds.
   All of its text is the full text colour (--fg): over the wall and its stripes, that keeps AA
   (tests/e2e/guide.spec.ts). */
.guide {
  position: fixed;
  top: calc(var(--nav-h) + 1.5rem);
  bottom: 1.5rem;
  right: 1.75rem;
  z-index: 15;
  width: 1px;
  font: 500 0.68rem/1 var(--font-body);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  pointer-events: none;
}

/* Over the Bibliotheca and below: ink on paper. */
.guide[data-paper] {
  --fg: var(--ink);
  --accent: var(--ink-brass);
}

.track {
  position: absolute;
  inset: 0;
  background: currentColor;
  opacity: 0.35;
}

.travelled {
  position: absolute;
  inset: 0 auto 0 -0.5px;
  width: 2px;
  background: var(--accent);
  transform: scaleY(var(--guide-p, 0));
  transform-origin: top;
  will-change: transform;
}

.stops {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Each stop: its label, then a tick across the line. --stop (0..1) is set by useScrollGuide on resize. */
.stop {
  position: absolute;
  top: calc(var(--stop, 0) * 100%);
  right: -4px;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transform: translateY(-50%);
}

.stop::after {
  content: '';
  width: 9px;
  height: 1px;
  background: currentColor;
  opacity: 0.6;
}

.stop a {
  padding: 0.45rem 0;
  color: var(--fg);
  text-decoration: none;
  white-space: nowrap;
  pointer-events: auto;
  transition: opacity 0.2s var(--ease-out);
}

/* The marker is passing: the hour sits here now. */
.stop[data-near] a {
  opacity: 0;
  pointer-events: none;
}

/* The runner is as tall as the track and moves down by --guide-p of its own height, so its top edge (where the
   marker and the hour hang) runs from the track's top to its bottom. */
.runner {
  position: absolute;
  inset: 0;
  transform: translateY(calc(var(--guide-p, 0) * 100%));
  will-change: transform;
}

.marker {
  position: absolute;
  top: 0;
  left: 0.5px;
  overflow: visible;
  transform: translate(-50%, -50%);
}

.sun {
  fill: var(--accent);
  opacity: var(--sun, 1);
}

.moon {
  fill: var(--fg);
  opacity: var(--moon, 0);
}

.hour {
  position: absolute;
  top: 0;
  right: 1.1rem;
  color: var(--fg);
  text-align: right;
  white-space: nowrap;
  transform: translateY(-50%);
}

.gloss {
  display: block;
  margin-top: 0.3rem;
  font-style: italic;
  letter-spacing: 0.04em;
  text-transform: none;
}

/* useDaylight alternates data-changed between a and b on each new hour: swapping the animation name restarts
   the fade without reading layout. The two keyframes are identical. */
.hour[data-changed='a'] {
  animation: hour-in-a 0.4s var(--ease-out);
}

.hour[data-changed='b'] {
  animation: hour-in-b 0.4s var(--ease-out);
}

@keyframes hour-in-a {
  from {
    opacity: 0;
  }
}

@keyframes hour-in-b {
  from {
    opacity: 0;
  }
}

/* At 1000px and below (where the nav collapses too): the line and the marker only. */
@media (max-width: 1000px) {
  .guide {
    right: 0.5rem;
  }

  .stops,
  .hour {
    display: none;
  }
}
```

- [ ] **Step 7: Wire it in and retire the dial**

In `src/App.tsx`:
- import `{ ScrollGuide } from './sections/ScrollGuide.tsx'` (in the sections import group, alphabetically after `Nav`);
- render `<ScrollGuide />` directly after `<Nav />`.

In `src/sections/Nav.tsx`:
- remove the `DayDial` import and `<DayDial />`.

In `src/sections/Nav.module.css`:
- add `margin-right: auto;` to `.brand`, so the links keep to the right;
- change the comment above `@media (max-width: 1180px)` to `/* Just above the collapse point the full link row is tight, so its gaps close up. */`.

Delete `src/sections/DayDial.tsx` and `src/sections/DayDial.module.css`.

In `src/gallery/useDaylight.ts`:
- Add `const toned = useRef<HTMLElement[]>([]);` beside `rooms`.
- In `paint`, loop over `toned.current` instead of `rooms.current` when setting `data-tone` and `data-plain`.
- In `measure`, after the rooms are found, add:
  `toned.current = [...rooms.current, ...document.querySelectorAll<HTMLElement>('[data-guide]')];`
  Keep `rooms.current` for `measureSpan`: the guide is not a room.
- Change `showHour`'s comment to: "Writes the hour beside the scroll guide's marker, only when it changes, and replays its fade-in (no reflow: see ScrollGuide.module.css)."
- In the hook's comment, change "the rooms' text tone, the nav's backdrop and tone, and the dial's hour" to "the text tone of the rooms and the scroll guide, the nav's backdrop and tone, and the guide's hour".

In `src/styles/tokens.css`, add to `:root`, after `--gutter`:
```css
  /* The scroll guide's lane (spec §7): above 1000px the stages and paper sections keep this much clear on the right. */
  --guide-lane: 0px;
```
and after the `:root` block:
```css
@media (width > 1000px) {
  :root {
    --guide-lane: 12rem;
  }
}
```
Then update the `[data-plain]` comment's last sentence to: "useDaylight sets data-plain on each scene and on the scroll guide."

In `src/gallery/Scene.module.css`, in `.stage`, replace `padding: 0 var(--gutter);` with:
```css
  /* The right side keeps the scroll guide's lane clear (spec §7), less the margin a wide screen leaves beside the stage. */
  padding: 0 max(var(--gutter), calc(var(--guide-lane) - max(0px, (100vw - 1440px) / 2))) 0 var(--gutter);
```

In `src/sections/Paper.module.css`, in `.paper`, replace `padding: 12svh clamp(1rem, 8vw, 8rem) 8svh;` with:
```css
  /* The right side keeps the scroll guide's lane clear (spec §7). */
  padding: 12svh max(clamp(1rem, 8vw, 8rem), var(--guide-lane)) 8svh clamp(1rem, 8vw, 8rem);
```

The hero keeps its padding: centring alone keeps it clear (see the ruling). Confirm that nothing refers to the dial any more:
```bash
grep -rn "DayDial\|data-dial\|--dial-" src tests
```
Expected: no output.

- [ ] **Step 8: Run the tests**

Run: `npm run typecheck && npm run lint && npm run test:unit && npx playwright test tests/e2e/guide.spec.ts tests/e2e/shell.spec.ts tests/e2e/daylight.spec.ts tests/e2e/a11y.spec.ts`
Expected: PASS on all three projects, apart from the skips the tests declare.

If a test fails:
- **Clearance test at 1001px names the cover's `h1`:** report the numbers. Do not change the hero; the owner decides between a smaller title and an off-centre cover.
- **Clearance test names a placard or a frame:** check that `.stage`'s padding resolves to at least 192px at that width (`getComputedStyle(stage).paddingRight`) before changing anything. If it does, report the numbers. The lane width is the owner's ruling, so do not widen it on your own.
- **Contrast test:** it names the room and the colour. Do not add a backing behind the guide (that is a design change); report it.

- [ ] **Step 9: Run everything**

Run: `npm run test:unit && npm run test:e2e`
Expected: all PASS, apart from the known skips. The stages are 128px narrower at 1280px now, so the paintings are smaller. Tests that measure the painting's size against the screen (gallery.spec's anchor landing, art-light's lamp) must still pass. If one fails, report which. Do not loosen it.

- [ ] **Step 10: Look at it**

Take screenshots at 1440×900, 1280×800, 1001×800 and 390×844, saved as `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t26-*.png`:
- the cover;
- each room centred;
- the Bibliotheca's top at mid-screen;
- Fontes.

Compare them with the approved mockup (`.superpowers/brainstorm/*/content/side-dial.html`, option C). Check that:
- the labels and the hour never touch the content;
- the marker's hour never overlaps a label;
- the guide reads as ink over the paper.

- [ ] **Step 11: Checkpoint (no commit)**

List the changed, created and deleted files and stop. The owner commits.

---

### Task 28: The wall holds still, and the rooms stand apart (owner, 2026-12-04; runs before Task 27)

> NEVER commit: the owner commits. Leave every change uncommitted.

The owner reviewed the running page and asked for two changes:
- **"The side captions are moving as you scroll; they should not."** Everything hung on the wall now scrolls at the page's speed: the paintings, frames, lamps, the text placard and the credit line. Only the huge faint background word keeps its slow drift. The painting's detail-to-whole zoom stays, because it happens inside a frame that does not move. The placard text keeps its fade-in but loses its 22px rise.
- **"More spacing; it's like overlapping when you change from one time to another."** The rooms no longer overlap (they had a 16svh overlap). About half a screen of bare wall separates them.

**Files:**
- Modify: `src/lib/motion-math.ts`. Remove `nearVh` and `driftVh` from `SceneFrame`, `REST_FRAME` and `sceneFrame`.
- Modify: `tests/unit/motion-math.test.ts`.
- Modify: `src/gallery/useSceneMotion.ts`. Remove `near` and `drift` from `SceneMotion` and from the hook.
- Modify: `src/gallery/Scene.tsx`:
  - `artStyle` loses `y`, so the art column becomes a plain `div` with the same CSS vars;
  - `textStyle` keeps only `'--t'`, so it stays a `motion.div`.
- Modify: `src/gallery/Scene.module.css`:
  - `.scene + .scene { margin-top: 24svh }`;
  - `.text > *` loses its `transform`;
  - the overlap comments are rewritten.
- Test: `tests/e2e/gallery.spec.ts` (or the spec that owns room layout), plus any test that reads the overlap, `nearVh`, `driftVh` or the text's rise.

**Interfaces:**
- Produces `SceneFrame = { scale, light, textT, farVh, settled }`.
- Produces `REST_FRAME = { scale: 1, light: 1, textT: 1, farVh: 0, settled: true }`.
- Produces `SceneMotion` without `near` and `drift`.

- [ ] **Step 1: Write the failing tests**

In `tests/unit/motion-math.test.ts`:
- Replace the parallax test with `'sceneFrame: only the far word moves; the wall holds still'`. At v = 0, assert `farVh === -40`, and assert that `'nearVh' in f` and `'driftVh' in f` are both false.
- Update the rest test to `assert.deepEqual(REST_FRAME, { scale: 1, light: 1, textT: 1, farVh: 0, settled: true })`.
- Remove the `nearVh` and `driftVh` asserts in the other tests.

Add two e2e tests to the spec that owns room layout:

1. `'everything on the wall scrolls with the page; only the background word drifts'`. This test is skipped on reduced motion, where nothing drifts anyway.
   - For each room, read the document position (`getBoundingClientRect().top + scrollY`) of the frame, the text placard (`.text`), the credit line (`.tomb`) and the far word.
   - Do this at three scroll positions while the room crosses the screen: its top at 90%, 50% and 10% of the viewport. Use `twoFrames` after each scroll.
   - The frame, text and credit positions must each stay within 1px across the three.
   - The far word's position must change by more than 20px.
2. `'the rooms stand apart: half a screen of bare wall between one room and the next'`.
   - For each pair of consecutive rooms, read the earlier room's lowest placard face bottom: the greater of the `.text` and `.tomb` bottoms plus their `--pad-b`.
   - Read the next room's lamp top: the top of `[data-lamp]`, or whatever element draws the room's lamp bar.
   - The gap must be at least 0.45 × the viewport height, and the next section's top must be at or below the earlier section's bottom.
   - Run it in all three projects.

- [ ] **Step 2: Run them and watch them fail**

Run `npm run test:unit` and `npx playwright test <that spec>`.

Expected failures:
- `nearVh` and `driftVh` are still present.
- The text placard moves by about 10vh, and the painting by about 5vh.
- The gap is about 12svh (the overlap is −16svh, and each room has 14svh padding).

- [ ] **Step 3: Implement**

`src/lib/motion-math.ts`:
- Delete the `nearVh` and `driftVh` fields from `SceneFrame` and `REST_FRAME`, and their lines in `sceneFrame`.
- Keep `farVh: (v - 0.5) * 80`.

`src/gallery/useSceneMotion.ts`: delete `near` and `drift`.

`src/gallery/Scene.tsx`:
```tsx
  const artStyle = {
    '--arn': painting.width / painting.height,
    '--maxh': portrait ? '86svh' : '74svh',
  } as CSSProperties;
  const textStyle = { '--t': m.textT } as MotionStyle;
```
- The art column becomes `<div className={styles.artcol} style={artStyle}>`.
- The text block stays a `motion.div`, because `--t` is a MotionValue.

`src/gallery/Scene.module.css`:
```css
.scene {
  position: relative;
  padding: 14svh 0;
  overflow-x: clip;
  /* Clicks fall through the room's empty box to the wall; its contents take them back. */
  pointer-events: none;
}

/* The rooms stand apart (owner, Part 4): with each room's 14svh padding, about half a screen of bare wall lies
   between one room's last placard and the next room's lamp. */
.scene + .scene {
  margin-top: 24svh;
}
```
Also:
- In `.text > *`, delete the `transform: translateY(...)` line, keeping `--k` and `opacity`.
- In the comment above `.text > *`, say the lines fade in on the placard without sliding.

- [ ] **Step 4: Fix the tests that assumed the old layout**

Run the full e2e suite. Tests that measured the overlap, the rise or the drift must be updated to the new geometry. Do not loosen tests that guard other behaviour.

- Daylight tests compute their spans from the DOM, so they should hold. Re-check `'Room II centred is 0.5'` and the day-span tests. If any day constant assumed the overlap, report it rather than changing the day model.
- The scroll guide's stop positions come from layout, so they move with it. Re-run `guide.spec.ts`.

- [ ] **Step 5: Look at it**

Take Playwright screenshots at 1280×800 (chromium), saved in the SDD workspace's `shots/`:
- a room crossing the screen at its top 90%, 50% and 10%;
- the gap between Room I and Room II;
- the same on iphone.

Confirm that nothing on the wall slides against the wall, and that the bare wall between rooms reads as a pause.

- [ ] **Step 6: Run everything**

Run `npm run typecheck`, `npm run lint`, `npm run test:unit` and `npx playwright test`. All must be green, apart from the known load flakes, each re-run alone.

### Task 27: Verification

**Files:** none changed, unless a check fails, in which case fix it in the task that owns the file.

- [ ] **Step 1: Clean install and all checks**

Run: `rm -rf node_modules dist && npm ci && npm run typecheck && npm run lint && npm run test:unit && npm run build && npm run test:e2e`
Expected: all PASS, apart from the known skips.

Then run: `npm run check:release`
Expected: the same 19 items as at the end of Part 3. Part 4 adds no placeholder and removes none.

Then check the bundle: `du -k dist/assets/*.js | sort -n | tail -3`. Expected: the main bundle is still under 250 KiB.

- [ ] **Step 2: Performance**

Run the Part 3 performance script (Task 22, Step 2) three times and take the median. Compare against Part 3's numbers: p50 16.7 ms, p95 33.3 ms, 1 frame over 33 ms. Expected: no worse. Part 4 adds per frame:
- one colour (`--placard`), which repaints the placards' faces;
- one transform pair on the guide.

It removes the dial's `stroke-dasharray`. If p95 is worse by more than one frame (16.7 ms), report it with the numbers. Do not change the design to win it back.

- [ ] **Step 3: Final screenshots**

Take screenshots with a short Playwright script against `npm run preview` (as in Task 22; stop the server afterwards), saved to `.superpowers/sdd/2026-12-03-ovidius-exhibition/shots/t27-*.png`:
- days 0, 0.15, 0.25, 0.35, 0.5, 0.75 and 1, at 1440×900 and 390×844;
- the cover's bottom edge at mid-screen (the seam);
- the Bibliotheca under the nav (the nav's edge);
- the guide at 1280×800 with the marker on a stop.

Read every screenshot yourself before reporting.

- [ ] **Step 4: Final checkpoint (no commit)**

Report to the owner:
- the test results and the bundle size;
- the performance numbers against Part 3;
- the screenshot paths;
- the owner-taste items:
  - the placard's 3D (bevel, thickness, engraved line, shadow) against the approved mockup;
  - the sunlit bronze by day;
  - the 12rem lane, which makes the paintings smaller at 1001–1440px;
  - the guide's labels in full ink;
  - the noon roof shade, which is gone;
- the manual checks: a real iPhone in Safari (the guide's line beside the collapsing URL bar), VoiceOver (the guide is silent; the nav carries the links), and macOS Reduce Motion (the marker still follows the scroll).

The owner commits.
