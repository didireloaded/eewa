import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSpoken } from '@/components/status.tsx';
import { holdUpright } from '@/lib/turn.ts';
// Only pages ask for these, and pages are fetched too late for loadSaved to know about them.
import '@/state/crowd.ts';
import '@/state/opened.ts';
import '@/state/race.ts';
import '@/state/sips.ts';
import { loadSaved, saveTrouble } from '@/state/saved.ts';
import { useStore } from '@/state/store.ts';
import { useColor, useNight } from '@/theme/look.ts';

export { Breakdown as ErrorBoundary } from '@/screens/breakdown.tsx';

/** A link straight to one stop still has the road underneath to go back to. */
export const unstable_settings = { anchor: '(tabs)' };

/** In a browser the router says there is no notch, ever. So there the edges are measured again. */
const Edges = Platform.OS === 'web' ? SafeAreaProvider : Fragment;

void SplashScreen.preventAutoHideAsync();

export default function Root() {
  // A font that will not load is no reason to keep people out: the phone's own font takes over.
  const [fonts, fontProblem] = useFonts({ Anton_400Regular, Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold });
  const color = useColor();
  const dark = useNight();
  const [loaded, setLoaded] = useState(false);
  const ready = loaded && (fonts || fontProblem !== null);
  // Several pages carry the notice, and it only has to be heard once.
  useSpoken(useStore(saveTrouble) ? 'This phone is not saving' : '');

  useEffect(() => {
    void holdUpright();
    void loadSaved().then(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.sun }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Edges>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.paper } }}>
          <Stack.Screen name="welcome" options={{ animation: 'fade', contentStyle: { backgroundColor: color.sun } }} />
          <Stack.Screen name="play" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="race" options={{ gestureEnabled: false }} />
          <Stack.Screen name="results" options={{ gestureEnabled: false, animation: 'fade' }} />
        </Stack>
      </Edges>
    </GestureHandlerRootView>
  );
}
