/** A small studio: instruments, a room to play them in, and a file at the end. Everything the game plays is made here, so nothing needs a licence. */
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { randomFrom } from '../src/engine/generate';

export type Track = { readonly left: Float32Array; readonly right: Float32Array };
export type Voice = Float32Array;
export const RATE = 44_100;
const frames = (seconds: number) => Math.max(1, Math.round(seconds * RATE));
export const track = (seconds: number): Track => ({ left: new Float32Array(frames(seconds)), right: new Float32Array(frames(seconds)) });

/** `C4` is the middle of a piano, and `F#5` a black key above it. */
export function pitch(name: string): number {
  const [, letter, sharp, octave] = /^([A-G])([#b]?)(\d)$/.exec(name)!;
  const key = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter as 'C'] + (sharp === '#' ? 1 : sharp === 'b' ? -1 : 0) + (Number(octave) + 1) * 12;
  return 440 * 2 ** ((key - 69) / 12);
}

/** Puts a sound on a track, between the left ear (-1) and the right one (1). */
export function mix(on: Track, sound: Voice, at: number, volume: number, side = 0) {
  const from = Math.round(at * RATE);
  const [l, r] = [Math.cos(((side + 1) * Math.PI) / 4) * volume, Math.sin(((side + 1) * Math.PI) / 4) * volume];
  for (let i = Math.max(0, -from); i < sound.length && from + i < on.left.length; i++) {
    on.left[from + i] += sound[i] * l;
    on.right[from + i] += sound[i] * r;
  }
}

/** A string that is plucked and left to ring: noise going round a loop that takes the edge off it each time. `soft` is a fingertip, not a nail. */
export function harp(hz: number, seconds: number, seed: number, soft = 0.5): Voice {
  const random = randomFrom(seed);
  const out = new Float32Array(frames(seconds));
  // The loop is half a frame longer than its line because of the averaging, and the rest is made up in between two frames.
  const period = RATE / hz - 0.5;
  const length = Math.floor(period);
  const part = period - length;
  const line = new Float32Array(length + 1);
  let smooth = 0;
  for (let i = 0; i < line.length; i++) { smooth += (random() * 2 - 1 - smooth) * (1 - soft * 0.85); line[i] = smooth; }
  const middle = line.reduce((a, b) => a + b, 0) / line.length;
  // Plucked a good quarter of the way along, which takes out some of the thin overtones.
  const along = Math.floor(line.length / 3.7);
  const plucked = line.map((v, i) => (v - middle) - (line[(i + along) % line.length] - middle) * 0.9);
  const keep = 0.001 ** (1 / (hz * Math.min(seconds, 2.4 + 700 / hz)));
  let [at, last] = [0, 0];
  for (let i = 0; i < out.length; i++) {
    const next = (at + 1) % plucked.length;
    const now = plucked[at] * part + plucked[next] * (1 - part);
    out[i] = plucked[at];
    plucked[at] = (now + last) * 0.5 * keep;
    last = now;
    at = next;
  }
  return shape(level(out), 0.002, 0.25);
}

/** A round wooden flute: nearly a sine, some breath, and a slow shake that comes in late. */
export function flute(hz: number, seconds: number, seed: number): Voice {
  const random = randomFrom(seed);
  const out = new Float32Array(frames(seconds + 0.18));
  let [phase, breath, air] = [0, 0, 0];
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const shake = Math.sin(2 * Math.PI * 4.6 * t) * 0.0045 * Math.min(1, Math.max(0, (t - 0.35) / 0.6));
    // Every note comes up to its pitch from just below.
    const scoop = -0.012 * Math.exp(-t / 0.05);
    phase += (2 * Math.PI * hz * (1 + shake + scoop)) / RATE;
    breath += (random() * 2 - 1 - breath) * 0.22;
    air += (breath - air) * 0.02;
    out[i] = Math.sin(phase) + 0.16 * Math.sin(2 * phase + 0.4) + 0.05 * Math.sin(3 * phase) + (breath - air) * (0.05 + 0.16 * Math.exp(-t / 0.06));
  }
  return shape(out, 0.07, 0.18);
}

/** Many soft voices holding one note, each a hair out of tune with the next. */
export function strings(hz: number, seconds: number, seed: number): Voice {
  const random = randomFrom(seed);
  const out = new Float32Array(frames(seconds));
  for (const off of [-0.0032, -0.0011, 0.0009, 0.0029]) {
    let phase = random() * 2 * Math.PI;
    const drift = 0.09 + random() * 0.12;
    for (let i = 0; i < out.length; i++) {
      phase += (2 * Math.PI * hz * (1 + off + 0.0008 * Math.sin((2 * Math.PI * drift * i) / RATE))) / RATE;
      out[i] += (Math.sin(phase) + 0.34 * Math.sin(2 * phase) + 0.13 * Math.sin(3 * phase) + 0.05 * Math.sin(4 * phase)) / 4;
    }
  }
  return shape(out, Math.min(1.1, seconds * 0.35), Math.min(1.4, seconds * 0.4));
}

/** A small bell a long way off. */
export function bell(hz: number, seconds: number): Voice {
  const out = new Float32Array(frames(seconds));
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    out[i] = Math.sin(2 * Math.PI * hz * t + 1.1 * Math.exp(-t * 7) * Math.sin(2 * Math.PI * hz * 3.01 * t)) * Math.exp(-t * 2.1) + 0.12 * Math.sin(2 * Math.PI * hz * 2 * t) * Math.exp(-t * 4);
  }
  return shape(out, 0.004, 0.3);
}

function level(sound: Voice): Voice {
  let most = 1e-9;
  for (const v of sound) most = Math.max(most, Math.abs(v));
  return sound.map((v) => v / most);
}

/** Comes in over `rise` seconds and goes out over `fall`, so nothing clicks. */
export function shape(sound: Voice, rise: number, fall: number): Voice {
  const [up, down] = [frames(rise), frames(fall)];
  for (let i = 0; i < sound.length; i++) {
    const s = Math.min(1, i / up, (sound.length - 1 - i) / down);
    sound[i] *= s * s * (3 - 2 * s);
  }
  return sound;
}

/** The room: eight echoes that feed each other and lose their brightness on the way. */
export function room(dry: Track, wet: number, seconds: number): Track {
  const lengths = [1493, 1789, 2053, 2311, 2617, 2903, 3251, 3571];
  const lines = lengths.map((n) => ({ held: new Float32Array(n), at: 0, dull: 0, keep: 0.001 ** (n / (seconds * RATE)) }));
  const out = track(dry.left.length / RATE);
  for (let i = 0; i < dry.left.length; i++) {
    const heard = lines.map((line) => { line.dull += (line.held[line.at] - line.dull) * 0.42; return line.dull * line.keep; });
    const shared = heard.reduce((a, b) => a + b, 0) / 4;
    let [l, r] = [0, 0];
    lines.forEach((line, k) => {
      line.held[line.at] = heard[k] - shared + (k % 2 ? dry.right[i] : dry.left[i]) * 0.35;
      line.at = (line.at + 1) % line.held.length;
      if (k % 2) r += heard[k] * (k % 4 === 1 ? 1 : -1); else l += heard[k] * (k % 4 === 0 ? 1 : -1);
    });
    out.left[i] = dry.left[i] + l * wet;
    out.right[i] = dry.right[i] + r * wet;
  }
  return out;
}

const wav = ({ left, right }: Track) => {
  const file = Buffer.alloc(44 + left.length * 4);
  file.write('RIFF', 0); file.writeUInt32LE(36 + left.length * 4, 4); file.write('WAVEfmt ', 8); file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20); file.writeUInt16LE(2, 22); file.writeUInt32LE(RATE, 24); file.writeUInt32LE(RATE * 4, 28); file.writeUInt16LE(4, 32); file.writeUInt16LE(16, 34);
  file.write('data', 36); file.writeUInt32LE(left.length * 4, 40);
  for (let i = 0; i < left.length; i++) for (const [k, side] of [left, right].entries()) file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, side[i])) * 32767), 44 + i * 4 + k * 2);
  return file;
};

/** Writes a small mp3, which every phone and browser can play. */
export function press(what: Track, path: string, { peak = 0.7, stereo = true, rate = '96k' } = {}) {
  let most = 1e-9;
  for (const side of [what.left, what.right]) for (const v of side) most = Math.max(most, Math.abs(v));
  const even = { left: what.left.map((v) => (v / most) * peak), right: what.right.map((v) => (v / most) * peak) };
  const plain = `${path}.wav`;
  writeFileSync(plain, wav(even));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', plain, '-map_metadata', '-1', '-ac', stereo ? '2' : '1', '-c:a', 'libmp3lame', '-b:a', rate, path]);
  rmSync(plain);
}
