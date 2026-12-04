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
  | { type: 'figure'; src: string; width: number; height: number; alt: string; caption: string; sourceIds: string[]; partId?: string }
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
  /** Time of day for the room: 0 noon, 0.5 dusk, 1 night (spec §4). */
  day: 0 | 0.5 | 1;
  text: string;
  intro: string;
  epigraph: string | null;
  painting: Painting;
  zoom: number;
  origin: { x: number; y: number };
  flip: boolean;
  hotspots: [Hotspot, Hotspot];
}
