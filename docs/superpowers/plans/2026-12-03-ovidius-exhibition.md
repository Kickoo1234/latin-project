# OVIDIUS Exhibition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> ## ⛔ Standing rules for every agent
> - **NEVER commit (or push). Always wait for the owner.** Each task ends with a **Checkpoint**: stop, list the changed files, and let the owner commit. Never run `git commit`, `git push`, `git stash` or `git reset`.
> - **Do not start this plan until the owner has approved it.**
> - **Never write the student's graded work** (essays, translation, obituary, advertisement, scene intros, epigraphs). Leave the `[PLACEHOLDER]` files as they are.

**Goal:** Build the single-page OVIDIUS exhibition. It has three paintings in a continuous cinematic scroll, numbered hotspots that open works in a native-dialog "codex" reader addressable by `?work=`, a Bibliotheca archive, Fontes works cited, and a colophon.

**Architecture:**
- **Pure logic** (motion maths, wall colour, URL helpers, typed content registry) lives in DOM-free `.ts` modules tested with Node's built-in runner.
- **React components** read the registry. Motion's `useScroll`/`useTransform` drive transforms, opacity and one CSS variable, with no per-frame React renders.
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
- **Motion:** no scroll pinning, scroll hijacking or snapping. Animate only `transform`, `opacity` and the `--wall` background variable. React state may change only when `settled` flips.
- **Reduced motion** (`prefers-reduced-motion: reduce`): all scene values at rest (`REST_FRAME`), the hero static, and CSS animations and transitions off. The wall colour still follows scroll.
- **Latin spelled with U, never V:** OVIDIUS, FUGA. Kickers: MERIDIES, VESPER, NOX. Far words: AMOR, FUGA, RIMA.
- **Tokens (exact):**

  | Token | Value |
  |---|---|
  | `--wall-hero` | `#2f281e` |
  | `--wall-ars` | `#3a3024` |
  | `--wall-daphne` | `#1b261e` |
  | `--wall-thisbe` | `#140d12` |
  | `--marble` | `#e9dfc9` |
  | `--brass` | `#b69a64` |
  | `--paper` | `#f0e9d9` |
  | `--ink` | `#25231e` |
  | `--ink-brass` | `#7a6236` |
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

---

No AI tools were used in the completion of this project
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

No AI tools were used in the completion of this project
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

---

No AI tools were used in the completion of this project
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

### Task 11: Ambient wall (noon → dusk → night)

**Files:**
- Create: `src/gallery/useAmbientWall.ts`
- Create: `tests/e2e/wall.spec.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `wallAt`, `WallStop`, `Hex` (Task 3); the `data-wall` attributes on the hero (Task 8) and the scenes (Task 10).
- Produces: `useAmbientWall(): void`, which sets `--wall` on `document.documentElement`.

- [ ] **Step 1: Write the failing E2E test**

`tests/e2e/wall.spec.ts`:
```ts
import { expect, test, type Page } from '@playwright/test';

async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

async function bodyRgb(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const match = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    return (match ?? []).slice(0, 3).map(Number);
  });
}

function expectNear(actual: number[], expected: number[]) {
  actual.forEach((v, i) => expect(Math.abs(v - expected[i])).toBeLessThanOrEqual(3));
}

test('the wall is warm at noon and turns to night at the third painting', async ({ page }) => {
  await page.goto('/');
  await centreOn(page, '#scene-ars-amatoria');
  await page.waitForTimeout(200);
  expectNear(await bodyRgb(page), [58, 48, 36]);
  await centreOn(page, '#scene-pyramus-thisbe');
  await page.waitForTimeout(200);
  expectNear(await bodyRgb(page), [20, 13, 18]);
});
```

- [ ] **Step 2: Run and confirm failure**

Run: `npx playwright test tests/e2e/wall.spec.ts`
Expected: FAIL. The body keeps the hero colour `rgb(47, 40, 30)`.

- [ ] **Step 3: Implement the hook**

`src/gallery/useAmbientWall.ts`:
```ts
import { useEffect, useRef } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { wallAt, type Hex, type WallStop } from '../lib/wall.ts';

function measureStops(): WallStop[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-wall]'), (el) => {
    const r = el.getBoundingClientRect();
    return { y: r.top + window.scrollY + r.height / 2, color: el.dataset.wall as Hex };
  }).sort((a, b) => a.y - b.y);
}

function paint(stops: readonly WallStop[], scrollTop: number): void {
  if (stops.length === 0) return;
  document.documentElement.style.setProperty('--wall', wallAt(scrollTop + window.innerHeight / 2, stops));
}

/** Drives --wall from the stops on [data-wall] elements. Colour, not movement: runs under reduced motion too. */
export function useAmbientWall(): void {
  const { scrollY } = useScroll();
  const stops = useRef<WallStop[]>([]);

  useEffect(() => {
    const measure = () => {
      stops.current = measureStops();
      paint(stops.current, window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(scrollY, 'change', (y) => paint(stops.current, y));
}
```

- [ ] **Step 4: Call it from the app**

In `src/App.tsx`, add the import and call the hook. Replace the whole file with:
```tsx
import { useCallback, useRef } from 'react';
import { Gallery } from './gallery/Gallery.tsx';
import type { OpenWork } from './gallery/open-work.ts';
import { useAmbientWall } from './gallery/useAmbientWall.ts';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  const { work, part, open, close } = useWorkParam();
  const trigger = useRef<HTMLElement | null>(null);
  useAmbientWall();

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

- [ ] **Step 5: Run and confirm pass**

Run: `npx playwright test tests/e2e/wall.spec.ts tests/e2e/gallery.spec.ts`
Expected: all pass.

- [ ] **Step 6: Look at it**

Scroll the page in `npm run dev`. The wall should drift continuously from warm umber to laurel-black to mulberry-black, with no visible bands or jumps, and the nav gradient should follow the wall.

- [ ] **Step 7: Typecheck, lint, unit tests**

Run: `npm run typecheck && npm run lint && npm run test:unit`
Expected: all pass.

- [ ] **Step 8: Checkpoint (no commit)**

Stop and report. The owner commits (suggested: `feat: ambient wall from noon to night`).

---

### Task 12: Bibliotheca, Fontes, colophon and skip link

**Files:**
- Create: `src/sections/Bibliotheca.tsx`, `src/sections/Fontes.tsx`, `src/sections/Colophon.tsx`, `src/sections/Paper.module.css`
- Create: `tests/e2e/archive.spec.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `works`, `sceneForWork`, `sources`, `Work`, `WorkCategory`, `SourceGroup` (Task 6); `Italics` (Task 9); `OpenWork` (Task 10).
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
import { useAmbientWall } from './gallery/useAmbientWall.ts';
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
  useAmbientWall();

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

### Task 13: Accessibility and reduced-motion verification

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
- [ ] macOS "Reduce motion" turned on: nothing zooms or drifts, and the wall colour still changes.

- [ ] **Step 5: Checkpoint (no commit)**

Stop and report the results, including any fixes and the manual checklist outcomes. The owner commits (suggested: `test: accessibility and reduced-motion coverage`).

---

### Task 14: Final verification and the release report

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
- the manual checklist results from Task 13.

The owner commits and chooses a host. Deployment is a separate short plan.
