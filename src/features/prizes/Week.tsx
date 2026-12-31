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
const TALL = 48;
/** How large the place at the end is. */
const PLACE = 48;
const at = (i: number) => [14 + i * STEP, i % 2 ? 19 : 33] as const;
const WIDE = 14 + STEP * (WEEK - 1) + 14 + 6 + PLACE;

/** The week as a path on a map, with a place at its end where something is found. Each day played is one stop on. A missed day changes nothing. */
export function Week({ width, line, label }: { width: number; /** What the path is drawn in. */ line: string; label: string }) {
  const { colours, Place } = useTheme();
  const { done, now } = useWeek();
  const stops = Array.from({ length: WEEK }, (_, i) => at(i));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width, height: (width * TALL) / WIDE }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDE} ${TALL}`} aria-hidden>
        <Path d={`M${stops.map(([x, y]) => `${x} ${y}`).join('L')}L${WIDE - PLACE + 4} 30`} fill="none" stroke={line} strokeWidth={3.5} strokeDasharray="1 7" strokeLinecap="round" />
        {stops.map(([x, y], i) => (
          <G key={i} stroke={colours.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            {/* Today's stop, while it is still to be done. */}
            {i === done && !now && <Circle cx={x} cy={y} r={11.5} fill={colours.action} />}
            <Circle cx={x} cy={y} r={i === done && !now ? 6 : 8.5} fill={i < done ? colours.action : colours.key} />
            {i < done && <Path d={`M${x - 3.6} ${y + 0.4}L${x - 0.8} ${y + 3.2}L${x + 4} ${y - 3}`} fill="none" />}
          </G>
        ))}
      </Svg>
      <View aria-hidden style={{ position: 'absolute', right: 0, bottom: 0 }}><Place size={(width * PLACE) / WIDE} found={done === WEEK} /></View>
    </View>
  );
}
