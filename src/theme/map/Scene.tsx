import { Image } from 'expo-image';
import type { ComponentType } from 'react';
import { View } from 'react-native';
import type { SceneProps, Theme } from '../types';
import picture from './pictures/map.webp';

/** The picture's height for its width, and where on it the empty land is that the character sits on. */
const SHAPE = 1732 / 1280;
const LAND = { x: 0.5, y: 0.618 };

/** The whole map, from the open sea at the top down past the panel, with the character on its own land in the middle. */
export function mapScene(Hero: Theme['Hero'], { size, up }: { /** Share of the map's width. */ size: number; /** How much of the character is above the middle of its land. */ up: number }): ComponentType<SceneProps> {
  return function MapScene({ mood, width, top, height, still, near = false }) {
    const middle = top + height * 0.56;
    // As wide as a phone, or as tall as there is room for on a wide screen.
    const wide = Math.min(width * (near ? 1.7 : 1.24), (height * (near ? 0.96 : 0.9)) / size);
    const hero = wide * size;
    const left = width / 2 - wide * LAND.x;
    // The coast runs on: a mirrored map joins at the edge without a seam.
    const sides = left > 0 ? [-1, 0, 1] : [0];
    return (
      <View style={{ position: 'absolute', left: 0, top: 0, width, height: top + height + 60, overflow: 'hidden' }}>
        {sides.map((side) => <Image key={side} source={picture} transition={0} style={{ position: 'absolute', width: wide, height: wide * SHAPE, left: left + side * (wide - 1), top: middle - wide * SHAPE * LAND.y, transform: [{ scaleX: side ? -1 : 1 }] }} />)}
        <View style={{ position: 'absolute', left: (width - hero) / 2, top: middle - hero * up }}><Hero mood={mood} size={hero} still={still} /></View>
      </View>
    );
  };
}
