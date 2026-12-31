import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useProgress } from '../features/progress';
import { ThemeProvider, useTheme } from '../theme';

/** Since iOS 26 a swipe anywhere goes back, which would end a drag across the board by leaving it. Home is a button. */
const boards = ['play/[level]', 'daily/[date]'];

export default function Layout() {
  return <GestureHandlerRootView style={{ flex: 1 }}><ThemeProvider><Screens /></ThemeProvider></GestureHandlerRootView>;
}

function Screens() {
  const { fonts, colours, words } = useTheme();
  const [loaded, failed] = useFonts(fonts);
  const { ready, open, settings } = useProgress();
  useEffect(() => { void open(); }, [open]);
  if (!ready || !(loaded || failed)) return null;
  return (
    <Stack screenOptions={{ headerShown: false, title: words.app, contentStyle: { backgroundColor: colours.page }, animation: settings.lessMovement ? 'fade' : 'default' }}>
      {boards.map((name) => <Stack.Screen key={name} name={name} options={{ gestureEnabled: false }} />)}
    </Stack>
  );
}
