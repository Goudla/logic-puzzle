import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';

/**
 * What moves is worked out on a thread of its own, and there a phone can only call what says it may go along. A browser doesn't mind,
 * so nothing else would notice before the app stops on a phone.
 */
const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f)).map((f) => join('src', f));
const HOOKS = new Set(['useAnimatedStyle', 'useDerivedValue', 'useAnimatedReaction', 'useAnimatedProps', 'useFrameCallback']);
const KNOWN = new Set(['Number', 'String', 'interpolate', 'interpolateColor', 'withDelay', 'withRepeat', 'withSequence', 'withSpring', 'withTiming', 'runOnJS', 'scheduleOnRN']);

type Made = ts.FunctionLikeDeclaration;
const goesAlong = (f: Made) => !!f.body && ts.isBlock(f.body) && f.body.statements.some((s) => ts.isExpressionStatement(s) && ts.isStringLiteral(s.expression) && s.expression.text === 'worklet');
const walk = (node: ts.Node, see: (n: ts.Node) => void) => { see(node); node.forEachChild((n) => walk(n, see)); };
const isMade = (n: ts.Node | undefined): n is Made => !!n && (ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n));

function look(sources: readonly (readonly [string, string])[]) {
  const made: { readonly file: string; readonly name: string; readonly as: Made }[] = [];
  const movers: [string, Made][] = [];
  for (const [name, text] of sources) {
    walk(ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), (n) => {
      if (ts.isFunctionDeclaration(n) && n.name) made.push({ file: name, name: n.name.text, as: n });
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) { const as: ts.Node | undefined = n.initializer; if (isMade(as)) made.push({ file: name, name: n.name.text, as }); }
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && HOOKS.has(n.expression.text)) movers.push(...n.arguments.flatMap((a: ts.Node): [string, Made][] => (isMade(a) ? [[name, a]] : [])));
      if (isMade(n) && goesAlong(n)) movers.push([name, n]);
    });
  }
  const wrong = movers.flatMap(([name, mover]) => {
    const found: string[] = [];
    const own = new Set<string>();
    walk(mover, (n) => { if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) own.add(n.name.text); });
    walk(mover, (n) => {
      if (!ts.isCallExpression(n) || !ts.isIdentifier(n.expression)) return;
      const called = n.expression.text;
      const all = made.filter((m) => m.name === called);
      const here = all.filter((m) => m.file === name);
      if (!own.has(called) && !KNOWN.has(called) && !(here.length ? here : all).some((m) => goesAlong(m.as))) found.push(`${name}: ${called}`);
    });
    return found;
  });
  return { movers: movers.length, wrong };
}

test('what moves calls only what may go along to its thread', () => {
  const { movers, wrong } = look(files.map((f) => [f, readFileSync(f, 'utf8')] as const));
  expect(movers).toBeGreaterThan(20);
  expect(wrong).toEqual([]);
});

test('and it would notice', () => {
  expect(look([['a.tsx', 'const far = (i: number) => i * 2; const S = () => useAnimatedStyle(() => ({ opacity: far(1) }));']]).wrong).toEqual(['a.tsx: far']);
});
