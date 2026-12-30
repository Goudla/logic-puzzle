import { router } from 'expo-router';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { dailyBoard, levelIsHard, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { IconButton, Screen, Words } from '../../ui/kit';
import { clock } from '../play/PlayScreen';
import { useProgress } from '../progress';

export function HomeScreen() {
  const { words, Hero, colours } = useTheme();
  const { height } = useWindowDimensions();
  const { level, streak } = useProgress();
  const hero = Math.min(300, Math.max(150, height - 480));
  return (
    <Screen colour={colours.stage}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><IconButton icon="settings" label="Settings" onPress={() => router.push('/settings')} /></View>
      <Words kind="title" colour={colours.onStage} style={{ textAlign: 'center', fontSize: 44, lineHeight: 46 }}>{words.app}</Words>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        {/* The character sits on the button, so the button is where the eye lands. */}
        <View pointerEvents="none" style={{ alignItems: 'center', marginBottom: -hero * 0.09, zIndex: 1 }}><Hero mood="calm" size={hero} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Play level ${level}${levelIsHard(level) ? ', a hard one' : ''}`} onPress={() => router.push(`/play/${level}`)}
          style={({ pressed }) => ({ backgroundColor: colours.action, borderRadius: 32, paddingTop: 26, paddingBottom: 20, alignItems: 'center', gap: 10, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Words kind="title" colour={colours.onAction}>{`Level ${level}`}</Words>
          <Ahead level={level} />
        </Pressable>
        <Today />
        <Words kind="small" colour={colours.onStage} style={{ textAlign: 'center', minHeight: 20, marginTop: 10 }}>{streak > 1 ? `${streak} levels in a row` : words.tagline}</Words>
      </View>
    </Screen>
  );
}

/** This level and the next few. A life marks a hard one, so it never comes as a surprise. */
function Ahead({ level }: { level: number }) {
  const { colours, life } = useTheme();
  return (
    <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 28 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const size = i ? 12 : 22;
        return levelIsHard(level + i)
          ? <Life key={i} path={life} full colour={colours.life} edge={colours.onAction} size={i ? 26 : 32} />
          : <View key={i} style={{ width: size, height: size, borderRadius: size, backgroundColor: i ? undefined : colours.onAction, borderWidth: 2.5, borderColor: colours.onAction }} />;
      })}
    </View>
  );
}

function Today() {
  const { colours } = useTheme();
  const date = today();
  const done = useProgress((p) => p.days[date]);
  const board = dailyBoard(date);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={done ? `Today's board, done in ${clock(done.seconds)}` : "Today's board"} onPress={() => router.push('/daily')}
      style={({ pressed }) => ({ backgroundColor: colours.page, borderRadius: 28, padding: 12, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 14, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: colours.ink, alignItems: 'center', justifyContent: 'center' }}><Words kind="heading" colour={colours.onAction}>{Number(date.slice(8))}</Words></View>
      <View style={{ flex: 1 }}>
        <Words kind="number">Today&apos;s board</Words>
        <Words kind="small" colour={colours.quiet}>{done ? `Done in ${clock(done.seconds)}` : board ? `${board.size} by ${board.size}, the same for everyone` : 'An update has more'}</Words>
      </View>
      <View style={{ marginRight: 8 }}><Icon name={done ? 'tick' : 'next'} colour={colours.ink} /></View>
    </Pressable>
  );
}
