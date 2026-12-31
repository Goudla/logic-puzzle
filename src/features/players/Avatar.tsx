import { View } from 'react-native';
import { useTheme } from '../../theme';

/** A face in its frame. */
export function Avatar({ face, frame, size }: { face: number; frame: number; size: number }) {
  const { prizes: { faces, frames }, colours } = useTheme();
  // Another look may have fewer of them.
  const [{ Draw: Face }, { Draw: Frame }] = [faces[face] ?? faces[0], frames[frame] ?? frames[0]];
  const inside = size * 0.68;
  return (
    <View aria-hidden style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size * 0.86, height: size * 0.86, borderRadius: size / 2, backgroundColor: colours.key }} />
      <View><Face size={inside} /></View>
      <View style={{ position: 'absolute', inset: 0 }}><Frame size={size} /></View>
    </View>
  );
}
