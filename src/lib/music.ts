import { type AudioPlayer, createAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';
import { create } from 'zustand';
import { AppState, Platform } from 'react-native';
import type { Theme } from '../theme';
import { obeySwitch } from './feedback';

/** Under everything else, so a sound or a thought is never drowned. */
const LOUDNESS = 0.5;
/** How often a player says where it is. The last notes ring for seconds, so the next tune may begin this late and nobody can tell. */
const EVERY = 250;

/**
 * Plays tunes one after another, round and round. Each begins while the one before still rings out, so there is never a gap,
 * whatever a phone does at the end of a file. Where one tune is all there is, it takes turns with itself.
 */
export function playTunes(tunes: Theme['music']): { play(): void; pause(): void; stop(): void } {
  const turns = tunes.length === 1 ? [tunes[0], tunes[0]] : tunes;
  const players: (AudioPlayer | undefined)[] = [];
  let at = 0;
  let playing = false;

  const playerOf = (n: number): AudioPlayer => {
    const known = players[n];
    if (known) return known;
    void obeySwitch();
    const player = createAudioPlayer(turns[n].source, { updateInterval: EVERY });
    player.volume = LOUDNESS;
    player.addListener('playbackStatusUpdate', ({ currentTime }) => {
      if (!playing || n !== at || currentTime < turns[n].lasts) return;
      at = (n + 1) % turns.length;
      const next = playerOf(at);
      void Promise.resolve(next.seekTo(0, 0, 0)).catch(() => undefined).then(() => { if (playing) next.play(); });
    });
    players[n] = player;
    return player;
  };

  return {
    play: () => { playing = true; playerOf(at).play(); },
    pause: () => { playing = false; players.forEach((p) => p?.pause()); },
    stop: () => { playing = false; players.forEach((p) => p?.remove()); players.length = 0; },
  };
}

/**
 * Whether somebody has asked for the game yet, by opening a board. Until then it stays quiet, and again after a while away,
 * because a podcast may be playing by then and nothing here can tell.
 */
export const useAsked = create<{ asked: boolean }>(() => ({ asked: false }));
export const askForMusic = () => useAsked.setState({ asked: true });

/** Music while the app is open and in front. Never needed to play, so it may not fail loudly. */
export function useMusic(tunes: Theme['music'], allowed: boolean) {
  const on = useAsked((s) => s.asked) && allowed;
  useEffect(() => AppState.addEventListener('change', (state) => { if (state === 'background') useAsked.setState({ asked: false }); }).remove, []);
  useEffect(() => {
    if (!on || !tunes.length) return;
    const quietly = (what: () => void) => { try { what(); } catch { /* No music, then. */ } };
    const music = playTunes(tunes);
    quietly(music.play);
    const watch = AppState.addEventListener('change', (state) => quietly(state === 'active' ? music.play : music.pause));
    // A browser keeps quiet until somebody touches the page.
    const touched = () => quietly(music.play);
    if (Platform.OS === 'web') document.addEventListener('pointerdown', touched, { once: true });
    return () => {
      watch.remove();
      if (Platform.OS === 'web') document.removeEventListener('pointerdown', touched);
      quietly(music.stop);
    };
  }, [tunes, on]);
}
