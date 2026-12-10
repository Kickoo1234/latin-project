import { sceneForAcademic, sceneTextFor } from './allocation.ts';
import type { AcademicKind, Work } from './types.ts';

const ACADEMIC: Record<AcademicKind, { title: string; kind: string; verse: boolean }> = {
  'context-essay': { title: 'Context Essay', kind: 'Context essay', verse: false },
  'literary-translation': { title: 'Literary Translation', kind: 'Literary translation', verse: true },
  'rhetorical-analysis': { title: 'Rhetorical Analysis Essay', kind: 'Rhetorical analysis', verse: false },
};

function academicWork(id: AcademicKind, status: Work['status'], sourceIds: string[] = []): Work {
  const meta = ACADEMIC[id];
  return {
    id,
    title: meta.title,
    category: 'academic',
    kind: meta.kind,
    text: sceneTextFor(sceneForAcademic(id)),
    status,
    blocks: [{ type: 'markdown', body: id, verse: meta.verse }],
    sourceIds,
    parts: [],
  };
}

export const works: Work[] = [
  academicWork('context-essay', 'ready', ['scholtz-ovid-study-guide']),
  academicWork('literary-translation', 'ready'),
  academicWork('rhetorical-analysis', 'ready'),
  {
    id: 'dear-venus',
    title: 'Dear Venus',
    category: 'previous',
    kind: 'Advice column · The Roman Daily',
    text: 'Ars Amatoria',
    status: 'ready',
    blocks: [{ type: 'markdown', body: 'dear-venus' }],
    sourceIds: [],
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
        width: 2000,
        height: 678,
        alt: 'A long Roman floor mosaic: two panels of zigzag patterns flank a central square in which Daphne, with plants sprouting at her feet, flees from a haloed Apollo who reaches toward her.',
        caption: 'Roman, *Mosaic pavement depicting Apollo trying to assault Daphne*, late 3rd century CE. Stone, 190 × 592 cm. From the House of the Menander, Daphne (Antioch). Princeton University Art Museum, y1965-219. Image courtesy of the Princeton University Art Museum.',
        sourceIds: ['princeton-mosaic'],
      },
      {
        type: 'figure',
        src: 'art/mosaic-panel.jpg',
        width: 460,
        height: 495,
        alt: 'Detail of the central panel: Daphne turns away in fear with laurel shoots rising around her legs, while Apollo, crowned and haloed, reaches out his hand.',
        caption: 'Detail of the figured panel (107 × 105 cm). Image courtesy of the Princeton University Art Museum.',
        sourceIds: ['princeton-mosaic'],
      },
      { type: 'markdown', body: 'art-critique-article', partId: 'article' },
      { type: 'audio', src: 'media/audio-guide.m4a', title: 'Audio guide', duration: '2:34', partId: 'audio' },
      { type: 'markdown', body: 'art-critique-audio-script' },
    ],
    sourceIds: ['princeton-mosaic'],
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
        width: 2000,
        height: 1125,
        alt: 'Investigation board titled "Investigation Board: Pyramus & Thisbe in Babylon, Ninus’ Tomb", with panels for the timeline, physical evidence, witness statements, possible theories and a final conclusion. The full text follows.',
        caption: 'Investigation board (previous project). Its text is transcribed below.',
        sourceIds: [],
        partId: 'board',
      },
      { type: 'markdown', body: 'investigation-board-text' },
      { type: 'download', href: 'media/babylonian-chronicle-and-board.pdf', label: 'Download the original article and board (PDF)' },
    ],
    sourceIds: [],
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
    text: 'Metamorphoses IV',
    status: 'ready',
    blocks: [{ type: 'markdown', body: 'obituary' }],
    sourceIds: [],
    parts: [],
  },
  {
    id: 'advertisement',
    title: 'Advertisement',
    category: 'creative',
    kind: 'Creative addition · advertisement',
    text: 'Metamorphoses I',
    status: 'ready',
    blocks: [
      {
        type: 'figure',
        src: 'art/advertisement.jpg',
        width: 1080,
        height: 1080,
        alt: 'Advertisement for Peneus’s Leaves, “Create your ideal outdoors”. Headline: “Want to get turned into a tree?” Beneath it: “Beautiful, low-water, time-smart. We design around your body and time. Doesn’t matter if you’re running away from a god.” Green panels over a photograph of a park with trees, bronze tree sculptures and a fountain.',
        caption: 'Advertisement for Peneus’s Leaves, a garden-design business named after Daphne’s father.',
        sourceIds: [],
      },
    ],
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
