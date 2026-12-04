import { useRef, type CSSProperties } from 'react';
import { motion, type MotionStyle } from 'motion/react';
import type { Scene as SceneData } from '../content/types.ts';
import { rgbChannels } from '../lib/colour.ts';
import { toneFor, wallBand, wallColor } from '../lib/daylight.ts';
import { ArtPlane } from './ArtPlane.tsx';
import { Colonnade } from './Colonnade.tsx';
import { Legend } from './Legend.tsx';
import type { OpenWork } from './open-work.ts';
import styles from './Scene.module.css';
import { useSceneMotion } from './useSceneMotion.ts';

export function Scene({
  scene,
  layer,
  first,
  onOpen,
}: {
  scene: SceneData;
  layer: number;
  /** The room right after the hero, which is already this wall's colour: no band to fade in. */
  first: boolean;
  onOpen: OpenWork;
}) {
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

  const wall = wallColor(scene.day);
  const room: Record<string, string | number> = {
    zIndex: layer,
    '--room-wall': rgbChannels(wall),
    ...(first ? { backgroundColor: `rgb(${rgbChannels(wall)})` } : { backgroundImage: wallBand(wall) }),
  };
  const roomStyle = room as CSSProperties;

  return (
    <section
      id={`scene-${scene.id}`}
      className={styles.scene}
      style={roomStyle}
      aria-labelledby={`${scene.id}-title`}
      data-scene=""
      data-day={scene.day}
      data-tone={toneFor(scene.day)}
      data-settled={m.settled ? '' : undefined}
      data-flip={scene.flip ? '' : undefined}
      data-portrait={portrait ? '' : undefined}
    >
      <Colonnade variant="wall" />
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
