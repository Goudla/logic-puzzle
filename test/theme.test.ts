import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const outside = files('src').filter((f) => /\.tsx?$/.test(f) && !f.startsWith(join('src', 'theme')));

test('nothing outside the theme names a character or a colour', () => {
  for (const f of outside) {
    const text = readFileSync(f, 'utf8');
    expect(text, f).not.toMatch(/dragon/i);
    expect(text, f).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  }
});
