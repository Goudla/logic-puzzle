import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Words, raised } from '../../ui/kit';
import { type Helper, helpers } from './helpers';

/** Four equal buttons within reach of a thumb. One that hasn't arrived yet says when it will. */
export function Helpers({ height, level, canUndo, fresh, use }: { height: number; level: number; canUndo: boolean; fresh?: Helper; use(helper: Helper): void }) {
  const { colours, shape, Piece } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8, height }}>
      {helpers.map(({ id, label, icon, from }) => {
        const [locked, idle] = [level < from, id === 'undo' && !canUndo];
        // Something new, or worth pressing now, takes the strong colour from Hint.
        const main = fresh ? fresh === id : id === 'hint' && !locked;
        const ink = main ? colours.onAction : colours.ink;
        return (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={locked ? `${label}, from level ${from}` : label} accessibilityState={{ disabled: locked || idle }} disabled={locked || idle} onPress={() => use(id)}
            style={({ pressed }) => ({ flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: locked ? 1 : 3, backgroundColor: main ? colours.action : colours.key, borderWidth: 3, borderColor: shape.edge ? colours.ink : main ? colours.action : colours.key, opacity: idle ? 0.45 : 1, ...raised(shape, colours.ink, pressed) })}>
            <View style={{ opacity: locked ? 0.35 : 1 }}>{id === 'placeOne' ? <Piece mood="calm" size={locked ? 28 : 34} still /> : <Icon name={icon} size={locked ? 26 : 32} colour={ink} />}</View>
            <Words kind="small" maxScale={1.25} colour={locked ? colours.quiet : ink} style={[{ lineHeight: 18 }, locked && { display: 'none' }]}>{label}</Words>
            {locked && <View style={{ position: 'absolute', right: 7, top: 7 }}><Icon name="lock" size={17} colour={colours.quiet} /></View>}
            {locked && <Words kind="small" maxScale={1.15} colour={colours.quiet} style={{ lineHeight: 17, textAlign: 'center' }}>{`Opens at\nlevel ${from}`}</Words>}
          </Pressable>
        );
      })}
    </View>
  );
}
