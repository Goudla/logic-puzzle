import { useFonts } from 'expo-font';
import { Asset } from 'expo-asset';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useProgress } from '../features/progress';
import { ThemeProvider, useTheme } from '../theme';

/** Since iOS 26 a swipe anywhere goes back, which would end a drag across the board by leaving it. Home is a button. */
const boards = ['play/[level]', 'daily/[date]'];

export default function Layout() {
  return <GestureHandlerRootView style={{ flex: 1 }}><ThemeProvider><Screens /></ThemeProvider></GestureHandlerRootView>;
}

function Screens() {
  const { fonts, colours, words, pictures, statusBar } = useTheme();
  const [drawn, setDrawn] = useState(!pictures.length);
  // A picture that can't be fetched ahead still loads later, so nothing waits for it for good.
  useEffect(() => { void Asset.loadAsync([...pictures]).catch(() => undefined).then(() => setDrawn(true)); }, [pictures]);
  const [loaded, failed] = useFonts(fonts);
  const { ready, open, settings } = useProgress();
  useEffect(() => { void open(); }, [open]);
  if (!ready || !drawn || !(loaded || failed)) return null;
  return (
    <>
    <StatusBar style={statusBar} />
    <Stack screenOptions={{ headerShown: false, title: words.app, contentStyle: { backgroundColor: colours.page }, animation: settings.lessMovement ? 'fade' : 'default' }}>
      {boards.map((name) => <Stack.Screen key={name} name={name} options={{ gestureEnabled: false, contentStyle: { backgroundColor: colours.table } }} />)}
    </Stack>
    </>
  );
}
