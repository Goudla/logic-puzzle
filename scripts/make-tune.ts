/** One short note for each land found, every one higher than the last, so a board plays a little tune: npm run tune. */
import { mkdirSync } from 'node:fs';
import { bell, harp, mix, pitch, press, track } from './synth';

/** Five notes that never quarrel, whatever the music is doing. Ten of them, for the largest board. */
const NOTES = ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'E6'];
const folder = new URL('../src/theme/map/tune/', import.meta.url).pathname;
mkdirSync(folder, { recursive: true });

NOTES.forEach((name, i) => {
  const on = track(0.9);
  mix(on, harp(pitch(name), 0.85, 70 + i, 0.35), 0, 0.8);
  mix(on, bell(pitch(name), 0.8), 0.004, 0.42);
  press(on, `${folder}found${i + 1}.mp3`, { peak: 0.34, stereo: false, rate: '64k' });
});
