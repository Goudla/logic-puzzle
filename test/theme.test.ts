import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { closest, contrast } from './colour';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const outside = files('src').filter((f) => /\.tsx?$/.test(f) && !f.startsWith(join('src', 'theme')));

test('nothing outside the theme names a character or a colour', () => {
  for (const f of outside) {
    const text = readFileSync(f, 'utf8');
    expect(text, f).not.toMatch(/dragon/i);
    expect(text, f).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  }
});

// A theme holds React Native parts that need a phone or a browser, so its colours are read from the text.
test('the ten lands of the map stay apart too, where a border and a drawing help, and every one has its drawing', () => {
  const text = readFileSync(join('src', 'theme', 'map', 'index.tsx'), 'utf8');
  const ink = /INK, PAPER\] = \['(#\w{6})'/.exec(text)![1];
  const sea = /SEA = '(#\w{6})'/.exec(text)![1];
  const lands = [...text.matchAll(/name: '(\w+)', fill: '(#\w{6})'/g)].map(([, name, fill]) => ({ name, fill }));
  const drawn = Object.keys(JSON.parse(readFileSync(join('src', 'theme', 'map', 'drawings.json'), 'utf8')).lands);
  expect(lands.map((l) => l.name).sort()).toEqual(drawn.sort());
  for (const { name, fill } of lands) {
    expect(contrast(fill, ink), name).toBeGreaterThan(3);
    expect(closest([fill, sea]), `${name} and the sea`).toBeGreaterThan(0.1);
  }
  expect(closest(lands.map((l) => l.fill))).toBeGreaterThan(0.06);
});
