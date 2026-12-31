/** Three calm tunes, written for this game and played by the studio in `synth.ts`: npm run music. */
import { bell, flute, harp, mix, pitch, press, room, strings, track } from './synth';

/** A tune note by note: name and beats. `-` is a rest. */
const read = (text: string) => text.trim().split(/[\s|]+/).map((word) => { const [name, beats] = word.split(':'); return { name, beats: Number(beats) }; });

const chords: Record<string, readonly string[]> = {
  D: ['D3', 'A3', 'D4', 'F#4', 'A4'], G: ['G2', 'D3', 'B3', 'D4', 'G4'], Bm: ['B2', 'F#3', 'B3', 'D4', 'F#4'], A: ['A2', 'E3', 'A3', 'C#4', 'E4'], Em: ['E3', 'B3', 'E4', 'G4', 'B4'],
  F: ['F2', 'C3', 'A3', 'C4', 'E4'], C: ['C3', 'G3', 'D4', 'E4', 'G4'], Dm: ['D3', 'A3', 'C4', 'F4', 'A4'], Bb: ['Bb2', 'F3', 'A3', 'D4', 'F4'], Am: ['A2', 'E3', 'A3', 'C4', 'E4'], Gm: ['G2', 'D3', 'Bb3', 'D4', 'F4'],
};

type Piece = {
  readonly file: string;
  /** Seconds a beat takes. */
  readonly beat: number;
  readonly perBar: number;
  readonly bars: string;
  readonly tune: string;
  /** The same tune an octave up on bells, here and there. */
  readonly bells: string;
  /** Who has the tune, eight bars at a time: the harp, the flute, or both. */
  readonly lead: readonly ('harp' | 'flute' | 'both')[];
  /** Which string of the chord is plucked on each half beat or beat. `.` is none. */
  readonly pattern: string;
};

const A1 = 'A4:3 D5:2 E5:1 | F#5:3 E5:2 D5:1 | B4:3 D5:2 B4:1 | A4:6';
const pieces: readonly Piece[] = [
  // Six light beats to a bar, like a boat at its mooring.
  {
    file: 'harbour', beat: 0.4, perBar: 6, pattern: '023432', lead: ['harp', 'flute', 'flute', 'both'],
    bars: 'D D G D Bm G A A D D G D Em A D D G D A Bm G D Em A D D G D Em A D D',
    tune: `${A1} | B4:3 D5:2 E5:1 | D5:3 B4:3 | E5:6 | -:6 | ${A1} | B4:2 D5:1 E5:2 F#5:1 | E5:3 C#5:2 E5:1 | D5:6 | -:6
      | B5:3 A5:2 F#5:1 | A5:3 F#5:2 D5:1 | E5:3 F#5:2 E5:1 | D5:6 | B4:2 D5:1 E5:2 D5:1 | F#5:3 A5:3 | G5:3 F#5:2 E5:1 | E5:6 | ${A1} | B4:2 D5:1 E5:2 F#5:1 | E5:3 C#5:2 E5:1 | D5:6 | -:6`,
    bells: '-:36 | -:6 | -:3 A5:1 E5:2 | -:36 | -:6 | -:3 D6:1 A5:2 | -:36 | -:6 | -:3 A5:1 E6:2 | -:48',
  },
  // Slow and open. The tune leaves long rests, because people are thinking.
  {
    file: 'open-water', beat: 0.95, perBar: 4, pattern: '0213', lead: ['flute', 'harp', 'flute'],
    bars: 'F C Dm Bb F C Bb C F C Dm Bb F Gm C F Dm Bb F C',
    tune: `A4:4 | G4:2 C5:2 | D5:3 C5:1 | A4:4 | -:1 C5:1 D5:2 | C5:2 G4:2 | A4:3 F4:1 | G4:4 | A4:4 | G4:2 C5:2 | D5:3 F5:1 | D5:4 | -:1 C5:1 F5:2 | D5:2 Bb4:2 | C5:3 G4:1 | A4:4 | -:8 | -:8`,
    bells: '-:16 | -:4 | -:4 | -:2 F5:1 A5:1 | -:2 G5:2 | -:16 | -:4 | -:4 | -:4 | -:2 C6:2 | A5:2 F5:2 | D5:2 F5:2 | C6:4 | -:4',
  },
  // Three beats to a bar, a walk in the hills.
  {
    file: 'high-ground', beat: 0.74, perBar: 3, pattern: '034', lead: ['harp', 'flute', 'harp', 'both'],
    bars: 'Am F C G Am F C G Am F C G Dm Em Am Am Dm Am F C Dm Am F G Am F C G Dm Em Am Am',
    tune: `E5:2 D5:1 | C5:2 A4:1 | G4:2 C5:1 | D5:3 | E5:2 G5:1 | A5:2 G5:1 | E5:2 C5:1 | D5:3 | E5:2 D5:1 | C5:2 A4:1 | G4:2 C5:1 | D5:3 | D5:1 E5:1 D5:1 | B4:2 G4:1 | A4:3 | -:3
      | D5:2 E5:1 | C5:3 | A4:1 C5:1 D5:1 | E5:3 | D5:2 F5:1 | E5:2 C5:1 | A4:2 C5:1 | D5:3 | E5:2 D5:1 | C5:2 A4:1 | G4:2 C5:1 | D5:3 | D5:1 E5:1 D5:1 | B4:2 G4:1 | A4:3 | -:3`,
    bells: '-:9 | -:1 B5:1 D6:1 | -:9 | -:1 G5:1 B5:1 | -:18 | -:1 E5:1 A5:1 | -:1 E6:1 C6:1 | -:9 | -:1 G5:1 C6:1 | -:9 | -:1 G5:1 D6:1 | -:18 | -:1 A5:1 E6:1 | -:3',
  },
];

/** After the last bar the strings ring out, and the next tune has already begun. */
const RINGS = 5;

for (const { file, beat, perBar, bars, tune, bells, pattern, lead } of pieces) {
  const list = bars.trim().split(/\s+/);
  const bar = perBar * beat;
  const length = list.length * bar;
  const all = track(length + RINGS);
  let seed = 1;
  // A little late or early, a little louder or softer, as hands are.
  const human = (by: number) => { seed = (seed * 48_271) % 2_147_483_647; return (seed / 2_147_483_647 - 0.5) * 2 * by; };

  list.forEach((name, n) => {
    const chord = chords[name];
    // It starts with the harp alone and thins out again at the end.
    const edge = Math.min(1, (n + 1) / 4, (list.length - n) / 3);
    [...pattern].forEach((which, k) => {
      if (which === '.') return;
      const at = n * bar + (k * bar) / pattern.length;
      mix(all, harp(pitch(chord[Number(which)]), 3.6, 11 + n * 7 + k, 0.72), at + 0.02 + human(0.012), (k ? 0.2 : 0.3) * (1 + human(0.18)), -0.35 + Number(which) * 0.14);
    });
    mix(all, harp(pitch(chord[0]) / (pitch(chord[0]) > 120 ? 2 : 1), 4, 500 + n, 0.92), n * bar + 0.02, 0.24 * edge, 0);
    for (const [k, note] of chord.slice(1, 4).entries()) mix(all, strings(pitch(note), bar + 1.3, n * 5 + k), n * bar - 0.25, 0.055 * edge, (k - 1) * 0.5);
  });

  let at = 0;
  for (const { name, beats } of read(tune)) {
    const who = lead[Math.floor((at + 0.01) / (8 * bar))];
    if (name !== '-' && who !== 'harp') mix(all, flute(pitch(name), beats * beat * 0.94, Math.round(at * 97) + 3), at + 0.03 + human(0.015), (who === 'both' ? 0.07 : 0.095) * (1 + human(0.1)), 0.18);
    if (name !== '-' && who !== 'flute') mix(all, harp(pitch(name), 4, Math.round(at * 89) + 5, 0.4), at + 0.02 + human(0.012), 0.42 * (1 + human(0.1)), 0.1);
    at += beats * beat;
  }
  if (Math.abs(at - length) > 0.01) throw new Error(`${file}: the tune takes ${at} seconds and the chords ${length}`);
  at = 0;
  for (const { name, beats } of read(bells)) {
    if (name !== '-') mix(all, bell(pitch(name), 3), at + 0.02 + human(0.02), 0.05, 0.55);
    at += beats * beat;
  }
  if (at > length + 0.01) throw new Error(`${file}: the bells take ${at} seconds`);
  press(room(all, 0.5, 2.6), new URL(`../src/theme/map/music/${file}.mp3`, import.meta.url).pathname, { peak: 0.32 });
  console.log(file, `begins the next after ${length.toFixed(2)} seconds`);
}
