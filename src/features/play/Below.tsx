import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Words, raised } from '../../ui/kit';
import { useWords } from '../../words';
import { type Helper, helpers } from './helpers';

/** Four equal buttons within reach of a thumb. One that hasn't arrived yet says when it will. */
export function Helpers({ height, level, canUndo, fresh, use }: { height: number; level: number; canUndo: boolean; fresh?: Helper; use(helper: Helper): void }) {
  const { colours, shape, type, Piece } = useTheme();
  const { w } = useWords();
  const names: Readonly<Record<Helper, string>> = { ...w.helpers, hint: w.hint };
  return (
    <View style={{ flexDirection: 'row', gap: 8, height }}>
      {helpers.map(({ id, icon, from }) => {
        const label = names[id];
        const [locked, idle] = [level < from, id === 'undo' && !canUndo];
        // Something new, or worth pressing now, takes the strong colour from Hint.
        const main = fresh ? fresh === id : id === 'hint' && !locked;
        const ink = main ? colours.onAction : colours.ink;
        return (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={locked ? w.helpers.from(label, from) : label} accessibilityState={{ disabled: locked || idle }} disabled={locked || idle} onPress={() => use(id)}
            style={({ pressed }) => ({ flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: locked ? 0 : 3, backgroundColor: locked ? 'transparent' : main ? colours.action : colours.key, borderWidth: 3, borderColor: locked ? colours.line : shape.edge ? colours.ink : main ? colours.action : colours.key, opacity: idle ? 0.45 : 1, ...(locked ? null : raised(shape, colours.ink, pressed)) })}>
            <View style={{ opacity: locked ? 0.35 : 1 }}>{id === 'placeOne' ? <Piece mood="calm" size={locked ? 28 : 34} still /> : <Icon name={icon} size={locked ? 26 : 32} colour={ink} />}</View>
            <Words kind="small" oneLine maxScale={1.25} colour={locked ? colours.quiet : ink} style={[{ lineHeight: 18 }, locked && type.number, locked && { fontSize: 15 }]}>{label}</Words>
            {locked && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Icon name="lock" size={15} colour={colours.quiet} /><Words kind="small" maxScale={1.1} colour={colours.quiet} style={{ lineHeight: 18 }}>{w.level(from)}</Words></View>}
          </Pressable>
        );
      })}
    </View>
  );
}
