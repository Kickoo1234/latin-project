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
