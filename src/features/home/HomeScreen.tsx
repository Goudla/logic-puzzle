import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAILY_FROM, levelIsHard, today } from '../../content/boards';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Button, IconButton, Lettering, Panel, Screen, Words } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
import { motion } from '../../ui/motion';
import { useNow } from '../../ui/use-now';
import { useWords } from '../../words';
import { CONTEST_FROM, isOn, minutesLeft } from '../contest/contest';
import { clock } from '../play/clock';
import { usePlay } from '../play/store';
import { Avatar } from '../players/Avatar';
import { me, nameOf, usePlayers } from '../players/store';
import { Week, useWeek } from '../prizes/Week';
import { WEEK } from '../prizes/earned';
import { giftOf } from '../prizes/earned';
import { keeps, placeOf, useComing } from '../prizes/Slipping';
import { usePrizes } from '../prizes/use-prizes';
import { aheadOf, useProgress } from '../progress';

/** New things come one at a time: the week's path after this level, and the player's own page after that one. */
const WEEK_FROM = 2;
const ME_FROM = 3;
const FACE = 72;
const put = (n: number) => keeps(placeOf('thing', n));

export function HomeScreen() {
  const { words, Scene, colours, type } = useTheme();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { level, settings, seenRules } = useProgress();
  const ahead = useProgress(aheadOf);
  const player = usePlayers(me);
  const { list } = usePlayers();
  const { w } = useWords();
  // Whose game this is matters once there are more of them.
  const name = list.length > 1 || player.name ? nameOf(list, player.id, w) : '';
  const { shown, things, deeds } = usePrizes();
  const coming = useComing();
  const now = useNow();
  const inContest = !!player.contest && isOn(player.contest, now);
  const fresh = shown.some((p) => p.fresh);
  const { done, left } = useWeek();
  // After the last gift a full week is its own reward.
  const gift = left ? (giftOf(deeds.weeks) ? words.week.to(left) : w.main.toWeek(left)) : giftOf(deeds.weeks - 1) ? words.week.got : w.main.weekFull;
  const hard = levelIsHard(level + ahead);
  // Nothing moves while another screen covers this one.
  const covered = !useIsFocused();
  // What the player is about to open is read before the tap.
  const { prepare } = usePlay.getState();
  useEffect(() => { if (!covered) void prepare({ kind: 'level', n: level }); }, [covered, level, player.id, prepare]);
  const still = useLessMotion() || settings.lessMovement || covered;
  const [poked, setPoked] = useState(false);
  useEffect(() => {
    if (!poked) return;
    const timer = setTimeout(() => setPoked(false), motion.feeling);
    return () => clearTimeout(timer);
  }, [poked]);
  return (
    <Screen colour={colours.stage} behind={free.height > 60 && <Scene mood={poked ? 'happy' : 'calm'} width={width} top={top + free.top} height={free.height} still={still} things={things} coming={things.filter((n) => coming.includes(placeOf('thing', n)))} put={put} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 56 }} />
        <View style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
          {level > WEEK_FROM && <Week width={Math.min(height < 420 ? 220 : 300, Math.min(width, 700) - 32 - 56 * 2 - 16)} line={colours.onStage} label={`${w.main.weekDone(done, WEEK)} ${gift}`} />}
          {/* The path has already said this to a screen reader. */}
          {level > WEEK_FROM && <View aria-hidden><Words kind="small" maxScale={1.4} oneLine colour={colours.onStage}>{gift}</Words></View>}
        </View>
        <IconButton icon="settings" label={w.settings} own onPress={() => go('/settings')} />
      </View>
      {/* A short phone gives the space to the map. */}
      <Lettering size={height < 680 ? 42 : 56}>{words.title}</Lettering>
      <Pressable accessible={false} onPress={() => setPoked(true)} onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1 }} />
      <Panel style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {/* Beside the button that starts the game, because it says whose game that is. */}
          {(level > ME_FROM || list.length > 1) && (
            <Pressable accessibilityRole="button" accessibilityLabel={[w.main.you, name, fresh && w.main.somethingNew].filter(Boolean).join(', ')} onPress={() => go('/me')} style={({ pressed }) => ({ width: FACE, alignItems: 'center', opacity: pressed ? 0.8 : 1 })}>
              <View ref={keeps('player')} collapsable={false}><Avatar face={player.face} frame={player.frame} size={FACE} /></View>
              <Words kind="small" maxScale={1.2} style={{ marginTop: -2, textAlign: 'center' }}>{name || w.main.you}</Words>
              {fresh && <View style={{ position: 'absolute', left: -4, right: -4, top: -8, alignItems: 'center' }}><View style={{ paddingHorizontal: 7, borderRadius: 10, backgroundColor: colours.action, borderWidth: 2, borderColor: colours.ink }}><Words kind="small" maxScale={1.1} colour={colours.onAction} style={[type.number, { fontSize: 14, lineHeight: 17 }]}>{w.fresh}</Words></View></View>}
            </Pressable>
          )}
          <Button big label={w.play} style={{ flex: 1 }} tag={hard ? w.hard : undefined} about={inContest ? w.main.forContest(level) : w.level(level)} onPress={() => go(seenRules || level > 1 ? `/play/${level}` : '/learn')} />
        </View>
        <Extras level={level} />
      </Panel>
    </Screen>
  );
}

/** The daily, and beside it the contest once that has opened. */
function Extras({ level }: { level: number }) {
  const { w } = useWords();
  const now = useNow();
  const done = useProgress((p) => p.days[today(new Date(now))]);
  const { contest, over } = usePlayers(me);
  const [open, both] = [level > DAILY_FROM, level > CONTEST_FROM];
  const on = contest && isOn(contest, now) ? contest : null;
  const time = on ? minutesLeft(on, now) : 0;
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Button big quiet off={!open} icon={open ? undefined : 'lock'} label={w.main.daily} about={!open ? w.main.dailyFrom(DAILY_FROM) : done ? w.main.dailyDone(clock(done.seconds)) : w.main.dailyNew} onPress={() => go('/daily')} style={{ flex: 1 }} />
      {both && <Button big quiet label={w.main.contest} about={(contest && !on) || over !== null ? w.main.timeUp : on ? w.left(time < 60 ? w.hours(0, time) : w.hours(Math.floor(time / 60), 0)) : w.main.contestIdle} onPress={() => go('/contest')} style={{ flex: 1 }} />}
    </View>
  );
}
