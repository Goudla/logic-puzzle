/**
 * Makes the shipped boards: npm run boards.
 * The daily list may only ever grow at the end. An entry must never change after release.
 */
import { writeFileSync } from 'node:fs';
import { pack } from '../src/content/pack';
import { PHONE_SIZE, type PlayBoard, type Wanted, findBoard, wantedFor } from '../src/engine/level-path';
import { shapeKey } from '../src/engine/same-board';

const LEVELS = 400;
const DAYS = 800;
const used = new Set<string>();
const recent: string[] = [];
const refuse = (b: PlayBoard) => used.has(shapeKey(b.size, b.regions)) || (b.size > 5 && recent.slice(-20).includes(b.solution.join()));
const keep = (b: PlayBoard) => { used.add(shapeKey(b.size, b.regions)); recent.push(b.solution.join()); return pack(b); };

const path: string[] = [];
const small: Record<number, string> = {};
for (let n = 1; n <= LEVELS; n++) {
  const wanted = wantedFor(n);
  path.push(keep(findBoard(wanted, n * 100_003, refuse)));
  if (wanted.size > PHONE_SIZE) small[n] = keep(findBoard({ ...wanted, size: PHONE_SIZE }, n * 100_003, refuse));
}

/** Monday to Sunday: bigger and harder towards the weekend, always small enough for a phone. */
const WEEK: Wanted[] = [[6, 2], [7, 2], [7, 3], [6, 3], [8, 3], [8, 4], [7, 4]].map(([size, level]) => ({ size, levels: [level as Wanted['levels'][number]], alone: Infinity }));
const daily: string[] = [];
for (let day = 0; day < DAYS; day++) daily.push(keep(findBoard(WEEK[day % 7], 500_000_003 + day * 1009, refuse)));

const file = (name: string, text: string) => writeFileSync(new URL(`../src/content/${name}`, import.meta.url), text);
file('path.json', JSON.stringify({ path, small }, null, 0) + '\n');
file('daily.json', JSON.stringify(daily) + '\n');
console.log(`${path.length} levels, ${Object.keys(small).length} phone twins, ${daily.length} days`);
