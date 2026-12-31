import { type FunctionComponent, memo } from 'react';
import Svg, { Defs, G, Path, Use } from 'react-native-svg';
import type { GroundProps } from '../ground';
import type { RegionStyle } from '../types';
import drawings from './drawings.json';
import { CELL, outline, wobble } from './outline';

type Line = { d: string; fill?: string; stroke?: string; width?: number };
type Land = readonly { stamps?: [name: string, x: number, y: number, width: number][]; paths?: Line[] }[];
const stamps = drawings.stamps as unknown as Record<string, { w: number; h: number; inks: [colour: string, d: string][] }>;
const lands = drawings.lands as unknown as Record<string, Land>;

/** The dark border, and the pale coast outside it, in points. */
const EDGE = 3.4;
const COAST = 5;

/** Regions joined into lands on a map: one colour, one drawing and one hand-cut border each. A region's name picks its drawing. */
export function map(styles: readonly RegionStyle[], { ink, paper }: { ink: string; paper: string }): FunctionComponent<GroundProps> {
  return memo(function Lands({ size, regions, width, patterns }: GroundProps) {
    const used = [...new Set(regions)];
    const edges = used.map((r) => outline(size, regions, r));
    const all = edges.join('');
    // Small squares need more air, and they are only this small on the largest boards.
    const less = size < 9 ? 1 : 0.84;
    const drawing = (i: number) => { const land = lands[styles[regions[i]].name]; return land[((i % size) + 2 * Math.floor(i / size)) % land.length]; };
    // Line widths are in points, the same on every board. A phone cuts off what is drawn outside the picture, so there is room for the coast.
    const point = (size * CELL) / width;
    const bleed = COAST + (0.05 * width) / size + 2;
    const from = -bleed * point;
    const across = (width + bleed * 2) * point;
    return (
      <Svg width={width + bleed * 2} height={width + bleed * 2} viewBox={`${from} ${from} ${across} ${across}`} style={{ position: 'absolute', left: -bleed, top: -bleed }}>
        <Defs>{Object.entries(stamps).map(([name, { h, inks }]) => <G key={name} id={name}>{inks.map(([colour, d]) => <Path key={colour} d={d} fill={colour} transform={`matrix(1 0 0 -1 0 ${h})`} />)}</G>)}</Defs>
        <Path d={all} fill={paper} stroke={paper} strokeWidth={(COAST + EDGE / 2) * 2 * point} strokeLinejoin="round" />
        {used.map((r, k) => <Path key={r} d={edges[k]} fill={styles[r].fill} />)}
        <Path d={all} fill="none" stroke={paper} strokeWidth={8 * point} strokeLinejoin="round" />
        {patterns && (
          <G opacity={size < 8 ? 0.7 : size < 9 ? 0.58 : 0.5}>
            {regions.map((_, i) => {
              const { stamps: put, paths } = drawing(i);
              return (
                <G key={i} transform={`translate(${((i % size) + (1 - less) / 2) * CELL} ${(Math.floor(i / size) + (1 - less) / 2) * CELL}) scale(${less})`}>
                  {put?.map(([name, x, y, w], k) => <Use key={k} href={`#${name}`} transform={`translate(${x} ${y}) scale(${w / stamps[name].w})`} />)}
                  {paths && <G transform="translate(8 7) scale(0.85)">{paths.map((p, k) => <Path key={k} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round" />)}</G>}
                </G>
              );
            })}
          </G>
        )}
        <Path d={inner(size, regions)} stroke={ink} strokeOpacity={0.6} strokeWidth={1.5 * point} strokeDasharray={[0.4 * point, 4.6 * point]} strokeLinecap="round" fill="none" />
        <Path d={all} fill="none" stroke={ink} strokeWidth={EDGE * point} strokeLinejoin="round" />
      </Svg>
    );
  });
}

/** Dotted lines between two squares of the same land. */
function inner(size: number, regions: readonly number[]): string {
  const line = (x1: number, y1: number, x2: number, y2: number) => [wobble([x1, y1]), wobble([x2, y2])].map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return regions.map((r, i) => {
    const [x, y] = [(i % size) * CELL, Math.floor(i / size) * CELL];
    return (i % size < size - 1 && regions[i + 1] === r ? line(x + 100, y + 16, x + 100, y + 84) : '') + (regions[i + size] === r ? line(x + 16, y + 100, x + 84, y + 100) : '');
  }).join('');
}
