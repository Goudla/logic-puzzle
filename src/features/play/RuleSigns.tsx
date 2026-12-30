import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '../../theme';

/** The three rules as three small pictures: one to a line, one to a colour, none touching. */
export function RuleSigns({ size, only }: { size: number; only?: number }) {
  const { colours, regions } = useTheme();
  const ink = colours.ink;
  const dot = (x: number, y: number) => <Circle key={`${x}${y}`} cx={x} cy={y} r={3.6} fill={ink} />;
  const signs = [
    <><Path d="M13 4h8v9h9v8h-9v9h-8v-9H4v-8h9z" fill={colours.onAction} stroke={ink} strokeWidth={2} strokeLinejoin="round" />{dot(17, 17)}</>,
    <><Path d="M6 5h15v9h7v14H12v-7H6z" fill={regions[0].fill} stroke={ink} strokeWidth={2} strokeLinejoin="round" />{dot(16, 16)}</>,
    <><Rect x={4} y={4} width={26} height={26} rx={6} fill={colours.onAction} stroke={ink} strokeWidth={2} />{dot(11.5, 11.5)}{dot(22.5, 22.5)}<Path d="M10 24L24 10" stroke={colours.wrong} strokeWidth={3.4} strokeLinecap="round" /></>,
  ];
  return (
    <View aria-hidden style={{ flexDirection: 'row', gap: 4 }}>
      {signs.map((sign, i) => (only === undefined || only === i) && <Svg key={i} width={size} height={size} viewBox="0 0 34 34">{sign}</Svg>)}
    </View>
  );
}
