import type { FunctionComponent } from 'react';
import Svg, { Path } from 'react-native-svg';
import type { RegionStyle } from '../types';

/** Bits torn off a map, on a square 24 wide. The last one is a spark. */
const TORN = ['M4 6L13 3L20 9L17 19L7 20Z', 'M5 4L19 6L16 20L9 17Z', 'M3 11L12 4L21 13L12 19Z', 'M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4Z'];

/** What flies up where a piece lands: paper in the land's own colour, some of it showing its back, and sparks. */
export const scrapsOf = (styles: readonly RegionStyle[], { ink, paper }: { ink: string; paper: string }): FunctionComponent<{ region: number; i: number; size: number }> =>
  function Scrap({ region, i, size }) {
    return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={TORN[i % TORN.length]} fill={i % 4 === 3 || i % 5 === 2 ? paper : styles[region].fill} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" /></Svg>;
  };
