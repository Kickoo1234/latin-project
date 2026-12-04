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
