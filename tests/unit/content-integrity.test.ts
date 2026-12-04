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
