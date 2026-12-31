import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View, useWindowDimensions } from 'react-native';
import type { Kind } from '../../content/prizes';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Card, Header, IconButton, Screen, Tag, Words } from '../../ui/kit';
import { Week, useWeek } from '../prizes/Week';
import { WEEK, giftOf } from '../prizes/earned';
import { goalOf } from '../prizes/goal-words';
import { type Shown, drawnAs, sentence, usePrizes } from '../prizes/use-prizes';
import { useProgress } from '../progress';
import { Avatar } from './Avatar';
import { me, nameOf, usePlayers } from './store';

const GAP = 10;
const groups: readonly (readonly [Kind, string])[] = [['face', 'Faces'], ['frame', 'Frames'], ['thing', 'On your map']];

/** Another player is another page, with nothing left on it of the one before. */
export const MeScreen = () => <Mine key={usePlayers((p) => p.now)} />;

/** Everything that is the player's own: how they look, how far their week is and what they have earned. */
function Mine() {
  const { colours, type, shape, words } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const { list, now, dress } = usePlayers();
  const player = usePlayers(me);
  const { shown, deeds } = usePrizes();
  const [name, setName] = useState(player.name);
  // What was new when the screen opened stays marked until it closes.
  const [fresh] = useState(() => shown.filter((p) => p.fresh).map((p) => p.id));
  // Changing players makes this screen anew behind another one. Nothing has been seen until it is in front.
  const front = useIsFocused();
  useEffect(() => { if (front) useProgress.getState().see(fresh); }, [front, fresh]);
  const [away, setAway] = useState(false);
  const inside = Math.min(width, 700) - 32;
  const across = Math.max(fontScale > 1.3 ? 2 : 3, Math.floor(inside / 130 / Math.max(1, fontScale / 1.2)));
  const tile = Math.floor((inside - GAP * (across - 1)) / across);
  return (
    <Screen scroll scrolled={setAway} top={<Header title={away ? nameOf(list, now) : 'You'} back={() => router.dismissTo('/')} before={away && <Avatar face={player.face} frame={player.frame} size={48} />}><IconButton own icon="players" label="Players" onPress={() => go('/players')} /></Header>}>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 4, marginBottom: 18 }}>
        <Avatar face={player.face} frame={player.frame} size={132} />
        <View>
          <TextInput maxFontSizeMultiplier={1.5} value={name} onChangeText={(text) => { setName(text); dress({ name: text }); }} maxLength={14} placeholder="A name, if you like" placeholderTextColor={colours.quiet} accessibilityLabel="Your name, if you like" autoCorrect={false} autoComplete="off" textContentType="none" returnKeyType="done"
            style={[type.number, { fontSize: 20, minHeight: 50, width: Math.min(inside, 260 * Math.min(1.5, Math.max(1, fontScale))), textAlign: 'center', color: colours.ink, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink, borderRadius: 18, paddingHorizontal: 40 }]} />
          <View pointerEvents="none" style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' }}><Icon name="pencil" size={22} colour={colours.quiet} /></View>
        </View>
      </View>
      <WeekCard width={inside - 42} />
      {groups.map(([kind, title]) => {
        // What the player has comes first, and then what there is to earn.
        const some = shown.filter((p) => p.kind === kind);
        return some.length ? (
          <View key={kind} style={{ marginTop: 24, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}><Words kind="heading">{title}</Words><Words kind="small" colour={colours.quiet}>{`${some.filter((p) => p.got).length} of ${some.length}`}</Words></View>
            {[true, false].map((got) => (
              <View key={String(got)} accessibilityRole={kind === 'thing' || !got ? undefined : 'radiogroup'} accessibilityLabel={got ? title : undefined} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
                {some.filter((p) => p.got === got).map((prize) => (
                  <Tile key={prize.id} prize={prize} size={tile} fresh={fresh.includes(prize.id)} goal={goalOf(prize.goal, deeds, words.piece)}
                    worn={kind !== 'thing' && player[kind] === prize.n} wear={kind === 'thing' ? undefined : () => dress({ [kind]: prize.n })} />
                ))}
              </View>
            ))}
          </View>
        ) : null;
      })}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 22 }}>Everything here is earned by playing, and it stays yours. Nothing is for sale.</Words>
    </Screen>
  );
}

const newOne: Readonly<Record<Kind, string>> = { face: 'A new face', frame: 'A new frame', thing: 'For your map' };

function WeekCard({ width }: { width: number }) {
  const theme = useTheme();
  const { done, now, left } = useWeek();
  const { deeds } = usePrizes();
  // While a finished week still shows, its gift has just been given.
  const gift = giftOf(left ? deeds.weeks : deeds.weeks - 1);
  const drawn = gift && drawnAs(theme, gift);
  const [title, about] = !left ? ['A full week!', 'The next one starts on the next day you play.']
    : [`${done} of ${WEEK} days`, `${now ? 'Today is done.' : 'Finish any board today.'} ${left === 1 ? 'One more day' : `${left} more days`}${drawn ? ' for this gift.' : ' to fill the week.'}`];
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}><Words kind="heading">{title}</Words><Words>{about}</Words></View>
        {drawn && <View style={{ alignItems: 'center', maxWidth: 96 }}><drawn.Draw size={72} /><Words kind="small" maxScale={1.3} style={{ textAlign: 'center' }}>{newOne[gift.kind]}</Words></View>}
      </View>
      <Week width={width} line={theme.colours.quiet} label={`${title}. ${about}`} />
      <Words>Miss a day? You keep your ticks.</Words>
    </Card>
  );
}

function Tile({ prize, size, goal: { todo, have, need }, worn, fresh, wear }: { prize: Shown; size: number; goal: ReturnType<typeof goalOf>; worn: boolean; fresh: boolean; wear?(): void }) {
  const { colours, shape } = useTheme();
  const { Draw, got, name } = prize;
  const box = (
    <>
      <View style={{ opacity: got ? 1 : 0.4 }}><Draw size={size * 0.56} /></View>
      <Words kind="small" colour={got ? colours.ink : colours.quiet} style={{ textAlign: 'center' }}>{got ? sentence(name) : todo}</Words>
      {!got && (
        <View style={{ alignSelf: 'stretch', alignItems: 'center', gap: 2, marginTop: 'auto' }}>
          <View style={{ alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: colours.line, overflow: 'hidden' }}><View style={{ width: `${(100 * have) / need}%`, height: 8, borderRadius: 4, backgroundColor: colours.ink }} /></View>
          <Words kind="small" colour={colours.quiet}>{`${have} of ${need}`}</Words>
        </View>
      )}
      {!got && <View style={{ position: 'absolute', right: 8, top: 8 }}><Icon name="lock" size={18} colour={colours.quiet} /></View>}
      {worn && <View style={{ position: 'absolute', right: 6, top: 6, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colours.action, borderWidth: 2, borderColor: colours.ink }}><Icon name="tick" size={16} colour={colours.onAction} /></View>}
      {fresh && !worn && <View style={{ position: 'absolute', left: 0, right: 0, top: -11, alignItems: 'center' }}><Tag>New</Tag></View>}
    </>
  );
  const style = { width: size, minHeight: size * 1.05, borderRadius: 20, padding: 8, paddingTop: 14, gap: 6, alignItems: 'center', justifyContent: 'center' } as const;
  const label = got ? `${name}${fresh ? ', new' : ''}` : `${name}, not yet. ${todo}: ${have} of ${need}`;
  return got && wear
    ? <Pressable accessibilityRole="radio" accessibilityLabel={label} aria-checked={worn} onPress={wear} style={({ pressed }) => [style, { backgroundColor: colours.key, borderColor: colours.ink, borderWidth: worn ? 3.5 : shape.edge || 2, opacity: pressed ? 0.8 : 1 }]}>{box}</Pressable>
    // Nothing to press here, so it doesn't look like a button.
    : <View accessible accessibilityLabel={label} style={[style, got ? { backgroundColor: colours.key } : { borderWidth: 2, borderColor: colours.line }]}>{box}</View>;
}
