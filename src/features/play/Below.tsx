import type { ComponentRef, Ref } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { UNDOS } from '../../engine/session';
import { Icon, Life } from '../../ui/Icon';
import { Give, Words, raised } from '../../ui/kit';
import { useWords } from '../../words';
import { type Helper, helpers } from './helpers';

/** Equal buttons within reach of a thumb. One that hasn't arrived yet says when it will, but for Undo: nothing speaks of that before it is there. */
export function Helpers({ height, level, undos, canUndo, fresh, use, mark }: { /** Told where Undo stands. */ mark?: Ref<ComponentRef<typeof View>>; height: number; level: number; /** How many mistakes can still be taken back here, or null while Undo hasn't arrived. */ undos: number | null; canUndo: boolean; fresh?: Helper; use(helper: Helper): void }) {
  const { colours, life, shape, type, Piece } = useTheme();
  const { w } = useWords();
  const names: Readonly<Record<Helper, string>> = { ...w.helpers, hint: w.hint };
  return (
    <View style={{ flexDirection: 'row', gap: 8, height }}>
      {helpers.filter(({ id }) => id !== 'undo' || undos !== null).map(({ id, icon, from }) => {
        const label = names[id];
        const [locked, idle] = [id !== 'undo' && level < from, id === 'undo' && !canUndo];
        // Something new, or worth pressing now, takes the strong colour from Hint.
        const main = fresh ? fresh === id : id === 'hint' && !locked;
        const ink = main ? colours.onAction : colours.ink;
        return (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={locked ? w.helpers.from(label, from) : id === 'undo' ? `${label}. ${w.helpers.undosLeft(undos ?? 0)}` : label} accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => use(id)}
            style={({ pressed }) => ({ flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: locked ? 0 : 3, backgroundColor: locked ? 'transparent' : main ? colours.action : colours.key, borderWidth: 3, borderColor: locked ? colours.line : shape.edge ? colours.ink : main ? colours.action : colours.key, ...(locked ? null : raised(shape, colours.ink, pressed)) })}>
            {({ pressed }) => (<>
            {id === 'undo' && <View ref={mark} collapsable={false} pointerEvents="none" style={{ position: 'absolute', width: 30, height: 30 }} />}
            <Give pressed={pressed} style={{ opacity: locked ? 0.35 : idle ? 0.45 : 1 }}>{id === 'placeOne' ? <Piece mood="calm" size={locked ? 28 : 34} still /> : <Icon name={icon} size={locked ? 26 : 32} colour={ink} />}</Give>
            <Words kind="small" oneLine maxScale={1.25} colour={locked ? colours.quiet : ink} style={[{ lineHeight: 18 }, locked && type.number, locked && { fontSize: 15 }]}>{label}</Words>
            {id === 'undo' && <View aria-hidden style={{ position: 'absolute', top: 3, right: 4, flexDirection: 'row' }}>{Array.from({ length: UNDOS }, (_, i) => <Life key={i} path={life} full={i < (undos ?? 0)} colour={i < (undos ?? 0) ? colours.life : ink} edge={colours.ink} size={13} />)}</View>}
            {locked && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Icon name="lock" size={15} colour={colours.quiet} /><Words kind="small" maxScale={1.1} colour={colours.quiet} style={{ lineHeight: 18 }}>{w.level(from)}</Words></View>}
            </>)}
          </Pressable>
        );
      })}
    </View>
  );
}
