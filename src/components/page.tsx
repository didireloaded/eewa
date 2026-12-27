import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DOCK_SPACE, useTraySpace } from './dock.tsx';
import { Fade } from './fade.tsx';
import { InFront } from './front.tsx';
import { EDGE, PAGE, space, type Hue } from '@/theme/tokens.ts';

type Props = {
  hue: Hue;
  children: ReactNode;
  /** The dock sits over the bottom of this page. */
  docked?: boolean;
  /** So does the trip tray, on pages where decks can be picked. */
  tray?: boolean;
  gap?: number;
};

/** A colour field that stays put while one column of content scrolls over it. */
export function Page({ hue, children, docked, tray, gap = space.xxl }: Props) {
  const insets = useSafeAreaInsets();
  const traySpace = useTraySpace();
  return (
    // An iPhone scrolls the field above the keyboard by itself. Android has to be made shorter.
    <KeyboardAvoidingView role="main" behavior="padding" enabled={Platform.OS === 'android'} style={styles.screen}>
      <Fade hue={hue} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + (docked ? DOCK_SPACE + (tray ? traySpace : 0) + space.xxl : space.vast) }]}
      >
        <View style={[styles.column, { gap }]}>
          <InFront>{children}</InFront>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { alignItems: 'center', paddingHorizontal: EDGE },
  column: { width: '100%', maxWidth: PAGE - EDGE * 2 },
});
