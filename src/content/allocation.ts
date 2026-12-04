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
