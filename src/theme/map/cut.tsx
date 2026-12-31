import type { ReactNode } from 'react';
import Svg, { G, Path } from 'react-native-svg';

export type Inks = { readonly ink: string; readonly paper: string; readonly flame: string; readonly gold: string; readonly sea: string; readonly leaf: string; readonly stone: string };

/** Every drawing stands on a rim of paper, like the pieces of the map. */
export function Cut({ size, inks, rim, children }: { size: number; inks: Inks; /** The outline of the whole thing. */ rim: string; children: ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="-7 -7 114 114" aria-hidden>
      <Path d={rim} fill={inks.paper} stroke={inks.paper} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
      <G stroke={inks.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">{children}</G>
    </Svg>
  );
}
