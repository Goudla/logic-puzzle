import { beforeEach, expect, jest, test } from '@jest/globals';
import { feel, warmUp } from '../../src/lib/feedback';

/** A sound as an iPhone plays it: it stops at its end, going back takes a moment, and at its end it has nothing to play. */
const mockHeard = jest.fn();
const mockMade: { finish(): void }[] = [];
jest.mock('expo-audio', () => ({
  setAudioModeAsync: async () => undefined,
  createAudioPlayer: () => {
    let finished: (status: { didJustFinish: boolean }) => void = () => undefined;
    const player = {
      currentTime: 0,
      seekTo: async (to: number) => { await Promise.resolve(); player.currentTime = to; },
      play: () => { if (player.currentTime < 1) mockHeard(); },
      addListener: (_: string, listen: typeof finished) => { finished = listen; },
      finish: () => { player.currentTime = 1; finished({ didJustFinish: true }); },
    };
    mockMade.push(player);
    return player;
  },
}));

const on = { sound: true, vibration: false };
const settle = () => new Promise((done) => setTimeout(done, 0));
beforeEach(() => { mockHeard.mockClear(); });

test('a sound is heard every time, not only the first', async () => {
  warmUp({ note: 1 });
  feel('note', { note: 1 }, on);
  mockMade[0].finish();
  feel('note', { note: 1 }, on);
  await settle();
  mockMade[0].finish();
  await settle();
  feel('note', { note: 1 }, on);
  expect(mockHeard).toHaveBeenCalledTimes(3);
  expect(mockMade).toHaveLength(1);
});

test('nothing is heard with sound off', async () => {
  feel('note', { note: 1 }, { ...on, sound: false });
  await settle();
  expect(mockHeard).not.toHaveBeenCalled();
});
