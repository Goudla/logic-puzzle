import { beforeEach, expect, jest, test } from '@jest/globals';
import { playTunes } from '../../src/lib/music';

type Player = { source: number; currentTime: number; on: boolean; tell(at: number): void };
const mockPlayers: Player[] = [];
jest.mock('expo-audio', () => ({
  setAudioModeAsync: async () => undefined,
  createAudioPlayer: (source: number) => {
    let listen: (status: { currentTime: number }) => void = () => undefined;
    const player = { source, volume: 1, currentTime: 0, on: false, play: () => { player.on = true; }, pause: () => { player.on = false; }, remove: () => { player.on = false; }, seekTo: async (to: number) => { player.currentTime = to; }, addListener: (_: string, l: typeof listen) => { listen = l; }, tell: (at: number) => { player.currentTime = at; listen({ currentTime: at }); } };
    mockPlayers.push(player);
    return player;
  },
}));
const settle = () => new Promise((done) => setTimeout(done, 0));
beforeEach(() => { mockPlayers.length = 0; });

test('the next tune begins while the last one still rings, and after the last comes the first', async () => {
  const music = playTunes([{ source: 1, lasts: 70 }, { source: 2, lasts: 60 }]);
  music.play();
  const [one] = mockPlayers;
  one.tell(69.9);
  expect(mockPlayers).toHaveLength(1);
  one.tell(70.2);
  await settle();
  const two = mockPlayers[1];
  expect([one.on, two.on]).toEqual([true, true]);
  one.tell(71);
  two.tell(60);
  await settle();
  expect(mockPlayers).toHaveLength(2);
  expect(one).toMatchObject({ on: true, currentTime: 0 });
});

test('music that was paused starts nothing by itself', async () => {
  const music = playTunes([{ source: 1, lasts: 70 }]);
  music.play();
  music.pause();
  mockPlayers[0].tell(71);
  await settle();
  expect(mockPlayers.map((p) => p.on)).toEqual([false]);
});
