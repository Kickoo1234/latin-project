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
    id: 'scholtz-ovid-study-guide',
    group: 'research',
    status: 'needs-verification',
    url: 'https://bingweb.binghamton.edu/~ascholtz/clas382a/study_guides/ovid.htm',
    mla: 'Scholtz, Andrew. “Ovid’s Art of Love.” Binghamton University, 27 Aug. 2013, bingweb.binghamton.edu/~ascholtz/clas382a/study_guides/ovid.htm.',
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
