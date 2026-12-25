import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';
import { Platform } from 'react-native';

/** Keyboard shortcuts in a browser, for whichever screen is on top. Typing in a field never triggers them. */
export function useKeys(keys: Readonly<Record<string, () => void>>) {
  const onTop = useIsFocused();
  const press = useEffectEvent((e: KeyboardEvent) => {
    // `defaultPrevented` means something with the focus has already used this key.
    if (e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || !onTop) return;
    const listen = (e: KeyboardEvent) => press(e);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, [onTop]);
}
