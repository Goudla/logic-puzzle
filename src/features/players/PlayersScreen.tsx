import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Button, Header, Popup, Screen, Tag, Words } from '../../ui/kit';
import { levelsOf, playAs, playAsNew } from '../progress';
import { Avatar } from './Avatar';
import { MOST_PLAYERS, nameOf, usePlayers } from './store';

/** Who is playing on this device. */
export function PlayersScreen() {
  const { colours, shape } = useTheme();
  const { list, now, remove } = usePlayers();
  const [levels, setLevels] = useState<Readonly<Record<string, number>>>({});
  const [asking, setAsking] = useState(false);
  useEffect(() => { void levelsOf(list.map((p) => p.id)).then(setLevels); }, [list]);
  const name = nameOf(list, now);
  const home = () => router.dismissTo('/');
  return (
    <Screen scroll>
      <Header title="Who’s playing?" back={() => (router.canGoBack() ? router.back() : home())} />
      <View style={{ gap: 12, marginTop: 12 }}>
        {list.map((p) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${nameOf(list, p.id)}, level ${levels[p.id] ?? 1}${p.id === now ? ', playing now' : ''}`} onPress={() => { void playAs(p.id).then(home); }}
            style={({ pressed }) => ({ minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 24, backgroundColor: colours.key, borderWidth: p.id === now ? 3.5 : shape.edge || 2, borderColor: colours.ink, opacity: pressed ? 0.8 : 1 })}>
            <Avatar face={p.face} frame={p.frame} size={64} />
            <View style={{ flex: 1 }}><Words kind="number">{nameOf(list, p.id)}</Words><Words kind="small" colour={colours.quiet}>{`Level ${levels[p.id] ?? 1}`}</Words></View>
            {p.id === now ? <Tag>Playing</Tag> : <Icon name="next" colour={colours.ink} />}
          </Pressable>
        ))}
        {list.length < MOST_PLAYERS && <Button quiet icon="add" label="Add a player" onPress={() => { playAsNew(); router.dismissTo('/'); router.push('/me'); }} />}
      </View>
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>Each player has their own levels, settings and things. They stay on this device.</Words>
      {list.length > 1 && <Pressable accessibilityRole="button" onPress={() => setAsking(true)} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}><Words style={{ textDecorationLine: 'underline' }}>{`Remove ${name}`}</Words></Pressable>}
      {asking && (
        <Popup title="Remove?" close={() => setAsking(false)} foot={<View style={{ flexDirection: 'row', gap: 10 }}><Button quiet label="Remove" onPress={() => { setAsking(false); remove(now); void playAs(usePlayers.getState().now); }} style={{ flex: 1 }} /><Button label={`Keep`} onPress={() => setAsking(false)} style={{ flex: 1.2 }} /></View>}>
          <Words>{`This takes away ${name} and everything they have done. It can’t be undone.`}</Words>
        </Popup>
      )}
    </Screen>
  );
}
