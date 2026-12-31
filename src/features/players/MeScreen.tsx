import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View, useWindowDimensions } from 'react-native';
import type { Kind } from '../../content/prizes';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Card, Header, IconButton, Screen, Tag, Words } from '../../ui/kit';
import { useProgress } from '../progress';
import { Week, useWeek } from '../prizes/Week';
import { WEEK, giftOf } from '../prizes/earned';
import { goalWords } from '../prizes/goal-words';
import { type Shown, drawnAs, sentence, usePrizes } from '../prizes/use-prizes';
import { Avatar } from './Avatar';
import { me, nameOf, usePlayers } from './store';

const GAP = 10;
const groups: readonly (readonly [Kind, string])[] = [['face', 'Faces'], ['frame', 'Frames'], ['thing', 'On your map']];

/** Everything that is the player's own: how they look, how far their week is and what they have earned. */
export function MeScreen() {
  const { colours, type, shape } = useTheme();
  const { width } = useWindowDimensions();
  const { list, now, dress } = usePlayers();
  const player = usePlayers(me);
  const { shown, deeds } = usePrizes();
  const [name, setName] = useState(player.name);
  // What was new when the screen opened stays marked until it closes.
  const [fresh] = useState(() => shown.filter((p) => p.fresh).map((p) => p.id));
  const looked = useRef(fresh);
  useEffect(() => () => useProgress.getState().see(looked.current), []);
  const inside = Math.min(width, 700) - 32;
  const across = Math.max(3, Math.floor(inside / 130));
  const tile = Math.floor((inside - GAP * (across - 1)) / across);
  return (
    <Screen scroll>
      <Header title={nameOf(list, now)} back={() => router.dismissTo('/')}><IconButton own icon="players" label="Players" onPress={() => router.push('/players')} /></Header>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 4, marginBottom: 18 }}>
        <Avatar face={player.face} frame={player.frame} size={132} />
        <TextInput value={name} onChangeText={(text) => { setName(text); dress({ name: text }); }} maxLength={14} placeholder="A name, if you like" placeholderTextColor={colours.quiet} accessibilityLabel="Your name, if you like" autoCorrect={false} autoComplete="off" textContentType="none" returnKeyType="done"
          style={[type.number, { fontSize: 20, minHeight: 50, width: 240, textAlign: 'center', color: colours.ink, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink, borderRadius: 18, paddingHorizontal: 12 }]} />
      </View>
      <WeekCard width={inside - 42} />
      {groups.map(([kind, title]) => {
        const some = shown.filter((p) => p.kind === kind);
        return some.length ? (
          <View key={kind} style={{ marginTop: 24, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}><Words kind="heading">{title}</Words><Words kind="small" colour={colours.quiet}>{`${some.filter((p) => p.got).length} of ${some.length}`}</Words></View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
              {some.map((prize) => (
                <Tile key={prize.id} prize={prize} size={tile} fresh={fresh.includes(prize.id)} goal={goalWords(prize.goal, deeds)}
                  worn={kind !== 'thing' && player[kind] === prize.n} wear={kind === 'thing' ? undefined : () => dress({ [kind]: prize.n })} />
              ))}
            </View>
          </View>
        ) : null;
      })}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 22 }}>Everything here is earned by playing, and it stays yours. Nothing is for sale.</Words>
    </Screen>
  );
}

function WeekCard({ width }: { width: number }) {
  const theme = useTheme();
  const { colours } = theme;
  const { done, now, left } = useWeek();
  const { deeds } = usePrizes();
  // While a finished week still shows, its gift has just been given.
  const gift = giftOf(left ? deeds.weeks : deeds.weeks - 1);
  const drawn = gift && drawnAs(theme, gift);
  const title = left ? `Day ${done} of ${WEEK}` : 'A full week!';
  const about = !left ? 'The next week starts on the next day you play.' : `${now ? 'Play on' : 'Finish a board today, and on'} ${now ? left : left - 1} more ${(now ? left : left - 1) === 1 ? 'day' : 'days'}${drawn ? ` for this gift` : ' to fill your week'}.`;
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}><Words kind="heading">{title}</Words><Words>{!now && left === 1 ? `Finish a board today${drawn ? ' for this gift' : ' to fill your week'}.` : about}</Words></View>
        {drawn && <drawn.Draw size={72} />}
      </View>
      <Week width={width} line={colours.quiet} label={`${title}. ${done} of ${WEEK} days played.`} />
      <Words kind="small" colour={colours.quiet}>Days don’t have to be in a row. A day off never loses anything.</Words>
    </Card>
  );
}

function Tile({ prize, size, goal, worn, fresh, wear }: { prize: Shown; size: number; goal: string; worn: boolean; fresh: boolean; wear?(): void }) {
  const { colours, shape } = useTheme();
  const { Draw, got, name } = prize;
  const box = (
    <>
      <View style={{ opacity: got ? 1 : 0.4 }}><Draw size={size * (prize.kind === 'frame' ? 0.6 : 0.58)} /></View>
      <Words kind="small" maxScale={1.3} colour={got ? colours.ink : colours.quiet} style={{ textAlign: 'center' }}>{got ? sentence(name) : goal}</Words>
      {!got && <View style={{ position: 'absolute', right: 8, top: 8 }}><Icon name="lock" size={18} colour={colours.quiet} /></View>}
      {worn && <View style={{ position: 'absolute', right: 6, top: 6, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colours.action, borderWidth: 2, borderColor: colours.ink }}><Icon name="tick" size={16} colour={colours.onAction} /></View>}
      {fresh && !worn && <View style={{ position: 'absolute', left: -6, top: -8 }}><Tag>New</Tag></View>}
    </>
  );
  const style = { width: size, minHeight: size * 1.05, borderRadius: 20, padding: 8, gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: got ? colours.key : 'transparent', borderWidth: worn ? 3.5 : 2, borderColor: got ? colours.ink : colours.line } as const;
  const label = got ? name : `${name}, not yet. ${goal}`;
  return got && wear
    ? <Pressable accessibilityRole="radio" accessibilityLabel={label} aria-checked={worn} onPress={wear} style={({ pressed }) => [style, { borderWidth: worn ? 3.5 : shape.edge || 2, opacity: pressed ? 0.8 : 1 }]}>{box}</Pressable>
    : <View accessible accessibilityLabel={label} style={style}>{box}</View>;
}
