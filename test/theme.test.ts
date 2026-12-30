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

// The themes hold React Native parts that need a phone or a browser, so the colours are read from the text.
const looks = ['dragons', 'plain'].map((name) => readFileSync(join('src', 'theme', name, 'index.tsx'), 'utf8'));

test('the ten colours of the dragon look stay apart with every kind of colour blindness, and crosses show on all of them', () => {
  const ink = /INK = '(#\w{6})'/.exec(looks[0])![1];
  const regions = [...looks[0].matchAll(/name: '(\w+)', fill: '(#\w{6})', ink: INK, pattern: '(\w+)'/g)];
  expect(regions).toHaveLength(10);
  expect(new Set(regions.map((r) => r[3])).size).toBe(10);
  for (const [, name, fill] of regions) expect(contrast(fill, ink), name).toBeGreaterThan(3);
  expect(closest(regions.map((r) => r[2]))).toBeGreaterThan(0.08);
});
