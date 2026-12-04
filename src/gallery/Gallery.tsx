import { scenes } from '../content/scenes.ts';
import type { OpenWork } from './open-work.ts';
import { Scene } from './Scene.tsx';

export function Gallery({ onOpen }: { onOpen: OpenWork }) {
  return (
    <>
      {scenes.map((scene, index) => (
        <Scene key={scene.id} scene={scene} layer={index + 1} first={index === 0} onOpen={onOpen} />
      ))}
    </>
  );
}
