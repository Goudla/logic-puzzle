import { type FunctionComponent, memo } from 'react';
import Svg, { Defs, G, Path, Use } from 'react-native-svg';
import { type GroundProps, inTurn } from '../ground';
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

/**
 * Regions joined into lands on a map: one colour, one drawing and one hand-cut border each. A region's name picks its drawing.
 * Every land is a picture of its own, so that each can rise in its turn. The coast lies under them all, and the inked lines over them all.
 */
export function map(styles: readonly RegionStyle[], { ink, paper }: { ink: string; paper: string }): FunctionComponent<GroundProps> {
  return memo(function Lands({ size, regions, width, patterns, Part }: GroundProps) {
    const used = inTurn(size, regions).map((spot) => ({ ...spot, edge: outline(size, regions, spot.region) }));
    const all = used.map(({ edge }) => edge).join('');
    // Small squares need more air, and they are only this small on the largest boards.
    const less = size < 9 ? 1 : 0.84;
    const drawing = (i: number) => { const land = lands[styles[regions[i]].name]; return land[((i % size) + 2 * Math.floor(i / size)) % land.length]; };
    // Line widths are in points, the same on every board. A phone cuts off what is drawn outside the picture, so there is room for the coast.
    const point = (size * CELL) / width;
    const bleed = COAST + (0.05 * width) / size + 2;
    /** Some of the squares, with room all round. */
    const sheet = (left: number, top: number, right: number, bottom: number) => {
      const [x, y, across, down] = [left * CELL - bleed * point, top * CELL - bleed * point, (right - left) * CELL + 2 * bleed * point, (bottom - top) * CELL + 2 * bleed * point];
      return { style: { position: 'absolute', left: x / point, top: y / point, width: across / point, height: down / point }, svg: { width: across / point, height: down / point, viewBox: `${x} ${y} ${across} ${down}` } } as const;
    };
    const whole = sheet(0, 0, size, size);
    return (
      <>
        <Part style={whole.style}><Svg {...whole.svg}><Path d={all} fill={paper} stroke={paper} strokeWidth={(COAST + EDGE / 2) * 2 * point} strokeLinejoin="round" /></Svg></Part>
        {used.map(({ region, edge, turn, left, top, right, bottom }) => {
          const { style, svg } = sheet(left, top, right, bottom);
          const cells = regions.flatMap((r, i) => (r === region ? [i] : []));
          const names = new Set(cells.flatMap((i) => drawing(i).stamps?.map(([name]) => name) ?? []));
          return (
            <Part key={region} turn={turn} style={style}>
              <Svg {...svg}>
                <Defs>{[...names].map((name) => <G key={name} id={`${name}-${region}`}>{stamps[name].inks.map(([colour, d]) => <Path key={colour} d={d} fill={colour} transform={`matrix(1 0 0 -1 0 ${stamps[name].h})`} />)}</G>)}</Defs>
                <Path d={edge} fill={styles[region].fill} stroke={paper} strokeWidth={8 * point} strokeLinejoin="round" />
                {patterns && (
                  <G opacity={size < 8 ? 0.7 : size < 9 ? 0.58 : 0.5}>
                    {cells.map((i) => {
                      const { stamps: put, paths } = drawing(i);
                      return (
                        <G key={i} transform={`translate(${((i % size) + (1 - less) / 2) * CELL} ${(Math.floor(i / size) + (1 - less) / 2) * CELL}) scale(${less})`}>
                          {put?.map(([name, x, y, w], k) => <Use key={k} href={`#${name}-${region}`} transform={`translate(${x} ${y}) scale(${w / stamps[name].w})`} />)}
                          {paths && <Lines paths={paths} />}
                        </G>
                      );
                    })}
                  </G>
                )}
                <Path d={inner(size, regions, region)} stroke={ink} strokeOpacity={0.6} strokeWidth={1.5 * point} strokeDasharray={[0.4 * point, 4.6 * point]} strokeLinecap="round" fill="none" />
                <Path d={edge} fill="none" stroke={ink} strokeWidth={EDGE * point} strokeLinejoin="round" />
              </Svg>
            </Part>
          );
        })}
        {/* Where three lands meet, the last to come covers the end of a line between the other two. */}
        <Part style={whole.style}><Svg {...whole.svg}><Path d={all} fill="none" stroke={ink} strokeWidth={EDGE * point} strokeLinejoin="round" /></Svg></Part>
      </>
    );
  });
}

const Lines = ({ paths }: { paths: Line[] }) => <G transform="translate(8 7) scale(0.85)">{paths.map((p, k) => <Path key={k} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round" />)}</G>;

/** One land's drawing for the key: its largest stamp, or its lines. */
export function marker(styles: readonly RegionStyle[]): FunctionComponent<{ region: number; size: number }> {
  return memo(function Marker({ region, size }: { region: number; size: number }) {
    const { stamps: put, paths } = lands[styles[region].name][0];
    const best = put && stamps[put.reduce((a, b) => (b[3] > a[3] ? b : a))[0]];
    if (!best) return <Svg width={size} height={size} viewBox="0 0 100 100">{paths && <Lines paths={paths} />}</Svg>;
    return <Svg width={size} height={size} viewBox={`-10 -10 ${best.w + 20} ${best.h + 20}`}>{best.inks.map(([colour, d]) => <Path key={colour} d={d} fill={colour} transform={`matrix(1 0 0 -1 0 ${best.h})`} />)}</Svg>;
  });
}

/** Dotted lines between two squares of one land. */
function inner(size: number, regions: readonly number[], region: number): string {
  const line = (x1: number, y1: number, x2: number, y2: number) => [wobble([x1, y1]), wobble([x2, y2])].map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return regions.map((r, i) => {
    if (r !== region) return '';
    const [x, y] = [(i % size) * CELL, Math.floor(i / size) * CELL];
    return (i % size < size - 1 && regions[i + 1] === r ? line(x + 100, y + 16, x + 100, y + 84) : '') + (regions[i + size] === r ? line(x + 16, y + 100, x + 84, y + 100) : '');
  }).join('');
}
