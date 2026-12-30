/** Makes the plain theme's sounds from sine waves and noise, so none needs a licence: npm run sounds. */
import { writeFileSync } from 'node:fs';
import { randomFrom } from '../src/engine/generate';

const RATE = 22_050;
type Note = { from: number; to?: number; at?: number; ms: number; volume: number; soft?: boolean };

function tones(notes: Note[]): Float32Array {
  const end = Math.max(...notes.map((n) => (n.at ?? 0) + n.ms));
  const out = new Float32Array(Math.ceil(((end + 20) / 1000) * RATE));
  for (const { from, to = from, at = 0, ms, volume, soft } of notes) {
    const [first, length] = [Math.floor((at / 1000) * RATE), Math.floor((ms / 1000) * RATE)];
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      phase += (2 * Math.PI * from * (to / from) ** t) / RATE;
      const attack = Math.min(1, i / (RATE * (soft ? 0.03 : 0.004)));
      out[first + i] += (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.08 * Math.sin(3 * phase)) * attack * Math.exp(-5 * t) * volume;
    }
  }
  return out;
}

function tap(out: Float32Array, ms: number, volume: number): Float32Array {
  const random = randomFrom(7);
  let last = 0;
  for (let i = 0; i < Math.min(out.length, (ms / 1000) * RATE); i++) {
    last = last * 0.55 + (random() * 2 - 1) * 0.45;
    out[i] += last * volume * Math.exp((-6 * i) / ((ms / 1000) * RATE));
  }
  return out;
}

const sounds: Record<string, Float32Array> = {
  note: tap(tones([{ from: 820, to: 560, ms: 45, volume: 0.16 }]), 22, 0.22),
  clear: tones([{ from: 520, to: 760, ms: 50, volume: 0.15 }]),
  undo: tones([{ from: 480, to: 330, ms: 110, volume: 0.2 }]),
  right: tap(tones([{ from: 523, ms: 180, volume: 0.3 }, { from: 784, at: 70, ms: 300, volume: 0.28 }]), 20, 0.15),
  wrong: tones([{ from: 233, to: 208, ms: 200, volume: 0.32, soft: true }, { from: 196, to: 165, at: 130, ms: 300, volume: 0.3, soft: true }]),
  outOfLives: tones([330, 294, 247].map((from, i) => ({ from, at: i * 170, ms: 420, volume: 0.26, soft: true }))),
  won: tones([523, 659, 784, 1047].map((from, i) => ({ from, at: i * 95, ms: i === 3 ? 700 : 320, volume: 0.24 }))),
};

for (const [name, samples] of Object.entries(sounds)) {
  const file = Buffer.alloc(44 + samples.length * 2);
  file.write('RIFF', 0); file.writeUInt32LE(36 + samples.length * 2, 4); file.write('WAVEfmt ', 8); file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20); file.writeUInt16LE(1, 22); file.writeUInt32LE(RATE, 24); file.writeUInt32LE(RATE * 2, 28); file.writeUInt16LE(2, 32); file.writeUInt16LE(16, 34);
  file.write('data', 36); file.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  writeFileSync(new URL(`../src/theme/plain/sounds/${name}.wav`, import.meta.url), file);
}
