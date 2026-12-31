import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { today } from '../../content/boards';
import { useTheme } from '../../theme';
import { useNow } from '../../ui/use-now';
import { useProgress } from '../progress';
import { WEEK } from './earned';

/** Days done in this week. A full one stays full for the rest of its day. */
export function useWeek() {
  const played = useProgress((p) => p.played);
  const now = played.includes(today(new Date(useNow())));
  const done = played.length % WEEK || (now && played.length ? WEEK : 0);
  return { done, now, left: WEEK - done };
}

const STEP = 34;
const at = (i: number) => [18 + i * STEP, i % 2 ? 13 : 25] as const;
const WIDE = 18 * 2 + STEP * WEEK;

/** The week as a path on a map. Each day played is one stop on. A missed day changes nothing. */
export function Week({ width, line, label }: { width: number; /** What the path is drawn in. */ line: string; label: string }) {
  const { colours } = useTheme();
  const { done, now } = useWeek();
  const stops = Array.from({ length: WEEK }, (_, i) => at(i));
  const [gx] = at(WEEK);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width, height: (width * 40) / WIDE }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDE} 40`} aria-hidden>
        <Path d={`M${stops.map(([x, y]) => `${x} ${y}`).join('L')}L${gx - 8} 20`} fill="none" stroke={line} strokeWidth={3.5} strokeDasharray="1 7" strokeLinecap="round" />
        {stops.map(([x, y], i) => (
          <G key={i} stroke={colours.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            {/* Today's stop, while it is still to be done. */}
            {i === done && !now && <Circle cx={x} cy={y} r={11.5} fill={colours.action} />}
            <Circle cx={x} cy={y} r={i === done && !now ? 6 : 8.5} fill={i < done ? colours.action : colours.key} />
            {i < done && <Path d={`M${x - 3.6} ${y + 0.4}L${x - 0.8} ${y + 3.2}L${x + 4} ${y - 3}`} fill="none" />}
          </G>
        ))}
        <G stroke={colours.ink} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
          <Path d={`M${gx} 17C${gx - 6} 17 ${gx - 9.5} 13 ${gx - 9.5} 9.5A4.8 4.8 0 0 1 ${gx} 9.5A4.8 4.8 0 0 1 ${gx + 9.5} 9.5C${gx + 9.5} 13 ${gx + 6} 17 ${gx} 17`} fill={colours.action} />
          <Path d={`M${gx - 12} 17H${gx + 12}V33H${gx - 12}Z`} fill={done === WEEK ? colours.action : colours.key} />
          <Path d={`M${gx} 17V33`} fill="none" />
        </G>
      </Svg>
    </View>
  );
}
