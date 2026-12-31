/** Writes `src/content/licences.json`: the licence of every package whose code or font ends up in the game on any platform. Run it after changing dependencies. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const out = mkdtempSync(join(tmpdir(), 'licences-'));
execFileSync('npx', ['expo', 'export', '-p', 'all', '--source-maps', '--output-dir', out], { stdio: 'inherit' });
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));

/** The folder of a package, from a file in it. The innermost one counts. */
const folderOf = (file: string) => /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(file)?.[1];
const used = new Set(Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies).map((name) => join('node_modules', name)));
for (const map of files(out).filter((f) => f.endsWith('.map'))) {
  // A bundle in parts has a map in parts.
  const { sources, sections = [] } = JSON.parse(readFileSync(map, 'utf8')) as { sources?: string[]; sections?: { map: { sources: string[] } }[] };
  for (const source of sources ?? sections.flatMap((part) => part.map.sources)) {
    const folder = folderOf(source);
    if (folder) used.add(folder.slice(folder.indexOf('node_modules')));
  }
}

type Group = { name: string; by: { of: string; notice: string[] }[]; text: string };
const groups = new Map<string, Group>();
const missing: string[] = [];
for (const folder of [...used].sort()) {
  if (!existsSync(join(folder, 'package.json'))) continue;
  const { name, license, author } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  // Every part of Expo and of React Native carries the licence of the whole.
  const near: string[] = [folder, ...(/^(expo|@expo)/.test(name) ? ['node_modules/expo'] : []), ...(/^@react-native\//.test(name) ? ['node_modules/react-native'] : [])];
  const found = near.map((dir) => readdirSync(dir).filter((f) => /^(licen[cs]e|copying|ofl)/i.test(f)).map((f) => join(dir, f))).find((all) => all.length) ?? [];
  const kind = typeof license === 'string' ? license : (license?.type ?? '');
  if (!found.length && kind !== 'MIT') { missing.push(`${name} (${kind || 'no licence named'})`); continue; }
  const holder = typeof author === 'string' ? author.replace(/ *[<(].*/, '') : author?.name;
  // A package can come under more than one: a font has its own beside that of its code.
  for (const file of found.length ? found : [null]) {
    const lines = file ? readFileSync(file, 'utf8').replace(/\r/g, '').split('\n').map((l) => l.trim()) : [];
    const isNotice = (l: string) => /^(copyright|\(c\)|©)/i.test(l) && /\d{4}|\(c\)|©/i.test(l);
    const notice = lines.filter(isNotice).length ? lines.filter(isNotice) : [`Copyright (c) ${holder ?? `the authors of ${name}`}`];
    const body = lines.filter((l) => !isNotice(l) && !/^(the )?mit license( \(mit\))?$/i.test(l) && !/^all rights reserved\.?$/i.test(l)).join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ').replace(/\n{2,}/g, '\n\n').trim();
    const text = body || [...groups.values()].find((g) => g.name === 'MIT')!.text;
    const key = text.toLowerCase().replace(/[^a-z]+/g, '');
    const group: Group = groups.get(key) ?? { name: /open font license/i.test(text) ? 'SIL Open Font License' : kind || 'Other', by: [], text };
    if (!group.by.some((b) => b.of === name)) group.by.push({ of: name, notice });
    groups.set(key, group);
  }
}
if (missing.length) throw new Error(`No licence text for ${missing.join(', ')}`);
writeFileSync(join('src', 'content', 'licences.json'), `${JSON.stringify([...groups.values()].sort((a, b) => b.by.length - a.by.length), null, 1)}\n`);
console.log(`${groups.size} licences for ${[...groups.values()].reduce((n, g) => n + g.by.length, 0)} packages`);
