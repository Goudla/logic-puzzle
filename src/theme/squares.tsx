import { type FunctionComponent, memo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { type GroundProps, inTurn } from './ground';
import { type Pattern, patternPaths } from './patterns';
import type { RegionStyle, Theme } from './types';

/** A board where every square stands on its own, in its region's colour. */
export function squares(styles: readonly (RegionStyle & { ink: string; pattern: Pattern })[], { gap, round }: Pick<Theme['board'], 'gap' | 'round'>): FunctionComponent<GroundProps> {
  return memo(function Squares({ size, regions, width, patterns, Part }: GroundProps) {
    const cell = width / size;
    const side = cell - gap;
    const at = (i: number) => [(i % size) * cell + gap / 2, Math.floor(i / size) * cell + gap / 2] as const;
    return inTurn(size, regions).map(({ region, turn, left, top, right, bottom }) => {
      const [across, down] = [(right - left) * cell, (bottom - top) * cell];
      const [cells, { fill, pattern, ink }] = [regions.flatMap((r, i) => (r === region ? [i] : [])), styles[region]];
      return (
        <Part key={region} turn={turn} style={{ position: 'absolute', left: left * cell, top: top * cell, width: across, height: down }}>
          <Svg width={across} height={down} viewBox={`${left * cell} ${top * cell} ${across} ${down}`}>
            {cells.map((i) => <Rect key={i} x={at(i)[0]} y={at(i)[1]} width={side} height={side} rx={side * round} fill={fill} />)}
            {patterns && cells.map((i) => <Path key={`p${i}`} d={patternPaths[pattern]} transform={`translate(${at(i)[0] + side * 0.06} ${at(i)[1] + side * 0.06}) scale(${(side * 0.88) / 40})`} stroke={ink} strokeOpacity={0.17} strokeWidth={pattern === 'dots' ? 4 : 1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
          </Svg>
        </Part>
      );
    });
  });
}

/** One region's pattern, stronger than on the board because it is so small. */
export const pattern = (styles: readonly { ink: string; pattern: Pattern }[]): FunctionComponent<{ region: number; size: number }> =>
  function Marker({ region, size }) {
    return <Svg width={size} height={size} viewBox="0 0 40 40"><Path d={patternPaths[styles[region].pattern]} stroke={styles[region].ink} strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" fill="none" /></Svg>;
  };
