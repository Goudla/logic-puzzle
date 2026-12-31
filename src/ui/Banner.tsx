import { useState } from 'react';
import { View } from 'react-native';
import { type Mood, useTheme } from '../theme';

/** The picture is as tall as it takes for one map to fill the width. The strip shows the lower part of it, where the faces are. */
const TALL = 0.48;

/** A strip of the home picture, so that a page of words belongs to the same world. */
export function Banner({ mood, still, height = 122, things }: { mood: Mood; still: boolean; height?: number; things?: readonly number[] }) {
  const { Scene, colours, shape } = useTheme();
  const [width, setWidth] = useState(0);
  return (
    <View aria-hidden onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} style={{ height, width: '100%', maxWidth: 440, alignSelf: 'center', borderRadius: 24, overflow: 'hidden', borderWidth: shape.edge, borderColor: colours.ink, backgroundColor: colours.stage }}>
      {width > 0 && <View style={{ position: 'absolute', left: 0, top: height - width * TALL + 4 }}><Scene mood={mood} width={width} top={0} height={width * TALL} still={still} things={things} /></View>}
    </View>
  );
}
