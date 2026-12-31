/** The dragon's noises: a small throat made of pulses, breath and three hollows, and never a word. npm run voice. */
import { randomFrom } from '../src/engine/generate';
import { RATE, type Voice, press, shape } from './synth';

/** Points of a line over the length of a noise: where, and how much. */
type Line = readonly (readonly [at: number, value: number])[];
const along = (line: Line, t: number) => {
  const next = line.findIndex(([at]) => at >= t);
  if (next <= 0) return line[next === 0 ? 0 : line.length - 1][1];
  const [[a, from], [b, to]] = [line[next - 1], line[next]];
  const s = (t - a) / (b - a);
  return from + (to - from) * s * s * (3 - 2 * s);
};

type Noise = {
  readonly seconds: number;
  /** How high the voice is, in hertz. */
  readonly voice: Line;
  /** How far the mouth is open, from nought to one. Shut is a hum through the nose. */
  readonly mouth: Line;
  readonly loud: Line;
  /** How much of a purr or a growl there is in it. */
  readonly growl?: Line;
  readonly breath?: number;
};

function throat({ seconds, voice, mouth, loud, growl = [[0, 0]], breath = 0.05 }: Noise, seed: number): Voice {
  const random = randomFrom(seed);
  const out = new Float32Array(Math.round(seconds * RATE));
  // Each hollow rings at its own pitch, and those move as the mouth opens.
  const hollows = [{ shut: 330, open: 860, wide: 110, much: 1 }, { shut: 1150, open: 1750, wide: 170, much: 1.1 }, { shut: 2700, open: 3300, wide: 300, much: 0.7 }].map((h) => ({ ...h, a: 0, b: 0 }));
  let [phase, purr, dull, wander] = [0, 0, 0, 0];
  for (let i = 0; i < out.length; i++) {
    const t = i / out.length;
    wander += (random() * 2 - 1 - wander) * 0.0009;
    const rough = along(growl, t);
    const hz = along(voice, t) * (1 + wander * 0.9);
    purr = (purr + (27 + 5 * wander) / RATE) % 1;
    phase += hz / RATE;
    if (phase >= 1) phase -= 1;
    // The cords open slowly and shut fast.
    const pulse = phase < 0.6 ? Math.sin((Math.PI * phase) / 1.2) ** 2 : phase < 0.72 ? Math.cos(((phase - 0.6) / 0.12) * (Math.PI / 2)) : 0;
    const flutter = 1 - rough * 0.75 * Math.sin(Math.PI * purr) ** 2;
    const source = (pulse - 0.4) * flutter + (random() * 2 - 1) * (breath + rough * 0.06) * (0.4 + pulse);
    const wide = along(mouth, t);
    let sum = 0;
    for (const h of hollows) {
      const at = h.shut + (h.open - h.shut) * wide;
      const keep = Math.exp((-Math.PI * h.wide) / RATE);
      const now = source * (1 - keep) * 2 + 2 * keep * Math.cos((2 * Math.PI * at) / RATE) * h.a - keep * keep * h.b;
      h.b = h.a; h.a = now;
      sum += now * h.much * (h.shut < 400 ? 1 : 0.2 + 0.8 * wide);
    }
    dull += (sum - dull) * (0.18 + 0.5 * wide);
    out[i] = dull * along(loud, t);
  }
  return shape(out, 0.012, 0.03);
}

const noises: Readonly<Record<string, Noise>> = {
  // "Mrrp": a little purr that opens as it lands.
  land1: { seconds: 0.3, voice: [[0, 250], [0.45, 300], [1, 440]], mouth: [[0, 0.05], [0.5, 0.2], [0.8, 0.75], [1, 0.4]], loud: [[0, 0.3], [0.3, 0.8], [0.75, 1], [1, 0]], growl: [[0, 0.9], [0.5, 0.6], [0.8, 0]] },
  land2: { seconds: 0.26, voice: [[0, 330], [0.5, 420], [1, 370]], mouth: [[0, 0.1], [0.4, 0.8], [1, 0.3]], loud: [[0, 0.4], [0.4, 1], [1, 0]], growl: [[0, 0.5], [0.4, 0]] },
  land3: { seconds: 0.36, voice: [[0, 270], [0.35, 350], [0.6, 320], [1, 500]], mouth: [[0, 0.1], [0.35, 0.5], [0.55, 0.15], [0.85, 0.9], [1, 0.6]], loud: [[0, 0.3], [0.3, 0.9], [0.52, 0.35], [0.8, 1], [1, 0]], growl: [[0, 0.7], [0.4, 0.2], [0.8, 0]] },
  // "Hm?" with the mouth shut.
  look1: { seconds: 0.34, voice: [[0, 300], [0.4, 280], [1, 410]], mouth: [[0, 0], [1, 0.12]], loud: [[0, 0.2], [0.4, 0.8], [0.8, 1], [1, 0]], breath: 0.03 },
  look2: { seconds: 0.5, voice: [[0, 240], [0.5, 262], [1, 232]], mouth: [[0, 0], [1, 0]], loud: [[0, 0.1], [0.4, 0.9], [1, 0]], growl: [[0, 0.9], [1, 0.9]], breath: 0.03 },
  // A low grumble that falls away.
  wrong1: { seconds: 0.48, voice: [[0, 330], [0.25, 300], [1, 175]], mouth: [[0, 0.5], [0.4, 0.35], [1, 0]], loud: [[0, 0.7], [0.2, 1], [0.6, 0.7], [1, 0]], growl: [[0, 0.1], [0.5, 0.8], [1, 1]] },
  wrong2: { seconds: 0.55, voice: [[0, 290], [0.3, 350], [0.45, 250], [1, 190]], mouth: [[0, 0.2], [0.3, 0.6], [0.45, 0.1], [1, 0.1]], loud: [[0, 0.4], [0.28, 1], [0.44, 0.25], [0.6, 0.8], [1, 0]], growl: [[0, 0], [0.5, 0.7], [1, 1]] },
  // A small roar, as large as it can manage.
  won1: { seconds: 0.95, voice: [[0, 260], [0.25, 430], [0.6, 480], [1, 300]], mouth: [[0, 0.05], [0.25, 0.8], [0.65, 1], [1, 0.3]], loud: [[0, 0.3], [0.25, 1], [0.65, 0.95], [1, 0]], growl: [[0, 0.9], [0.3, 0.55], [0.7, 0.6], [1, 1]], breath: 0.14 },
};

Object.entries(noises).forEach(([name, noise], n) => {
  const sound = throat(noise, 31 + n * 17);
  press({ left: sound, right: sound }, new URL(`../src/theme/map/voice/${name}.mp3`, import.meta.url).pathname, { peak: name.startsWith('look') ? 0.22 : 0.5, stereo: false, rate: '64k' });
});
