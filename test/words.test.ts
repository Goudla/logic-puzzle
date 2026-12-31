import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { Unit, Words } from '../src/theme/types';
import { type Language, languageFor, languages, sentences } from '../src/words';
import { tagFor } from '../src/words/languages';

const ids = Object.keys(languages) as Language[];
const themed = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, id === 'en' ? null : (await import(`../src/theme/map/words/${id}.ts`))[id]]))) as Record<Language, Words>;
themed.en = (await import('../src/theme/map/words/en')).en(['ice', 'dune', 'forest', 'peak', 'canyon', 'field', 'marsh', 'heath', 'grass', 'rock']);

const units: Unit[] = [{ kind: 'row', index: 3 }, { kind: 'column', index: 6 }, { kind: 'region', index: 2 }];
/** What a sentence is given, by its place. Everything else takes numbers or a word. */
const given = (at: string): unknown[][] => {
  if (/hints\.fill$/.test(at)) return [[[units[0], units[2]], [units[1], units[2]]]];
  if (/hints\.inside$/.test(at)) return units.flatMap((a) => units.map((b) => [a, b]));
  if (/hints\.\w+$/.test(at)) return units.flatMap((u) => [[u, 1], [u, 41]]);
  return [[41, 52, 63, 74], [1, 1, 1, 1], [0, 2, 1, 5]];
};
/** Every sentence, by its place. */
function all(node: unknown, at = ''): [string, string][] {
  if (typeof node === 'string') return [[at, node]];
  if (typeof node === 'function') return given(at).map((input, i) => [`${at}(${i})`, node(...input)]);
  return Object.entries(node as object).flatMap(([key, value]) => all(value, at ? `${at}.${key}` : key));
}
const spoken = (id: Language) => { const { stop: _stop, comma: _comma, ...said } = sentences[id]; return new Map([...all(said), ...all(themed[id])]); };
const english = spoken('en');

test.each(ids.filter((id) => id !== 'en'))('%s says everything English does, with the same numbers', (id) => {
  const said = spoken(id);
  expect([...said.keys()].sort()).toEqual([...english.keys()].sort());
  for (const [at, text] of said) {
    expect(text.trim(), at).toBe(text);
    expect(text, at).not.toMatch(/undefined|NaN|\[object|\{|\}| {2}|—|–/);
    expect(text, at).not.toBe('');
    const numbers = new Set((english.get(at)!.match(/41|52|63|74/g)));
    for (const n of numbers) expect(text, at).toContain(n);
  }
});

test('nothing is left in English', () => {
  // Words that are the same in both, and the names of things.
  const same = /^(app|title|points|you\.goals|board\.square|playing\.(score|level)|main\.|share\.go|about\.(version|code)|options\.|hint|level|keep\.who|you\.isNew|prizes\.|playing\.right|helpers\.|sum\.|finish\.score|players\.|hours|of)/;
  for (const id of ids) {
    if (id === 'en') continue;
    const left = [...spoken(id)].filter(([at, text]) => text === english.get(at) && text.split(' ').length > 1 && !same.test(at));
    expect(left, id).toEqual([]);
  }
});

test('a hint tells every row, column and region from the others', () => {
  for (const id of ids) {
    const names = (['row', 'column', 'region'] as const).flatMap((kind) => Array.from({ length: 10 }, (_, index) => themed[id].hints.unit({ kind, index })));
    expect(new Set(names).size, id).toBe(30);
    expect(new Set(themed[id].regions).size, id).toBe(10);
  }
});

test('the question about bigger boards names the screen where they can be changed back', () => {
  for (const id of ids) expect(sentences[id].finish.bigger.ask.toLowerCase(), id).toContain(sentences[id].settings.toLowerCase());
});

test('a helper goes by the same name on its button and wherever it is spoken of', () => {
  for (const id of ids) {
    const { undo, ruleOut, placeOne, lessons } = sentences[id].helpers;
    expect(lessons.ruleOut, id).toContain(ruleOut);
    expect(lessons.placeOne, id).toContain(placeOne);
    expect(lessons.hint, id).toContain(sentences[id].hint);
    expect(themed[id].lesson.steps.fresh, id).toContain(sentences[id].hint);
    expect(themed[id].undoIt, id).toContain(undo);
    expect(themed[id].undoNew, id).toContain(undo);
    expect(sentences[id].playing.tapUndo, id).toContain(undo);
    expect(themed[id].howSpoken, id).toContain(themed[id].place);
  }
});

const locale = (languageTag: string, languageScriptCode: string | null = null) => ({ languageTag, languageCode: languageTag.split('-')[0], languageScriptCode });
test('the game follows the first language on the phone that it speaks', () => {
  expect(languageFor([locale('sv-SE'), locale('de-AT'), locale('en-US')])).toBe('de');
  expect(languageFor([locale('sv-SE')])).toBe('en');
  expect(languageFor([])).toBe('en');
  expect(languageFor([locale('zh-Hans-CN', 'Hans')])).toBe('zh');
  // Someone who reads traditional Chinese gets their next language, not the other script.
  expect(languageFor([locale('zh-Hant-TW', 'Hant'), locale('ja-JP')])).toBe('ja');
  expect(languageFor([locale('zh-HK')])).toBe('en');
  // Dates follow the phone's country where it speaks the language, and otherwise the language's own.
  expect([tagFor('en', [locale('en-AU')]), tagFor('pt', [locale('en-AU')])]).toEqual(['en-AU', 'pt-BR']);
});

test('no screen has a sentence of its own', () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : []));
  const found = ['app', 'features', 'ui', 'lib'].flatMap((d) => files(`src/${d}`)).flatMap((file) =>
    readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, '').split('\n').filter((line) => /['"`>][A-Z][a-z’']+ [a-z’']+[^=]*['"`<]|(label|title|accessibilityLabel|placeholder)="[^"]/.test(line)).map((line) => `${file}: ${line.trim()}`));
  expect(found).toEqual([]);
});
