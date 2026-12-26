import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { settings } from '../state/settings.ts';

const run = (go: () => Promise<void>) => {
  if (Platform.OS === 'web' || !settings.get().vibration) return;
  go().catch(() => undefined);
};

export const buzz = {
  tap: () => run(() => Haptics.selectionAsync()),
  right: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  pass: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)),
  second: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Something heavy hits the ground. */
  land: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  over: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
