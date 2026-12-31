import { Image } from 'expo-image';
import type { ComponentType } from 'react';
import { View } from 'react-native';
import type { Drawn, SceneProps, Theme } from '../types';
import picture from './pictures/map.webp';

/** The picture's height for its width, and where on it the empty land is that the character sits on. */
const SHAPE = 1732 / 1280;
const LAND = { x: 0.5, y: 0.618 };

/** The whole map, from the open sea at the top down past the panel, with the character on its own land in the middle. */
export function mapScene(Hero: Theme['Hero'], { size, up, things: all }: { /** What can be earned, and where on the picture it stands. */ things: readonly (Drawn & { readonly x: number; readonly y: number; readonly wide: number })[]; /** Share of the map's width. */ size: number; /** How much of the character is above the middle of its land. */ up: number }): ComponentType<SceneProps> {
  return function MapScene({ mood, ending, width, top, height, still, near = false, things = [], coming = [], put }) {
    const middle = top + height * 0.56;
    // As wide as a phone, or as tall as there is room for on a wide screen.
    const fits = Math.min(width * (near ? 1.7 : 1.24), (height * (near ? 0.96 : 0.9)) / size);
    // However little height there is, one map fills a phone from side to side. The character stays as large as it fits.
    const wide = Math.max(fits, width < 700 ? width : 0);
    const hero = Math.min(wide * size, height * 1.08);
    const left = width / 2 - wide * LAND.x;
    // The coast runs on: a mirrored map joins at the edge without a seam.
    const sides = left > 0 ? [-1, 0, 1] : [0];
    return (
      <View style={{ position: 'absolute', left: 0, top: 0, width, height: top + height + 60, overflow: 'hidden' }}>
        {sides.map((side) => <Image key={side} source={picture} transition={0} style={{ position: 'absolute', width: wide, height: wide * SHAPE, left: left + side * (wide - 1), top: middle - wide * SHAPE * LAND.y, transform: [{ scaleX: side ? -1 : 1 }] }} />)}
        {things.filter((n) => all[n]).map((n) => ({ n, ...all[n] })).map(({ n, id, Draw, x, y, wide: w }) => <View key={id} ref={put?.(n)} collapsable={false} testID={`thing-${id}`} aria-hidden style={{ opacity: coming.includes(n) ? 0 : 1, position: 'absolute', left: left + wide * (x - w / 2), // On a short phone they keep clear of the name above and the buttons below.
          top: Math.max(top + 2, Math.min(top + height - wide * w - 14, middle + wide * SHAPE * (y - LAND.y) - (wide * w) / 2)) }}><Draw size={wide * w} /></View>)}
        <View style={{ position: 'absolute', left: (width - hero) / 2, top: middle - hero * up }}><Hero mood={mood} ending={ending} size={hero} still={still} /></View>
      </View>
    );
  };
}
