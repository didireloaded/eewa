import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

const query = (text: string) => (Platform.OS === 'web' && typeof window !== 'undefined' ? window.matchMedia(text) : null);

function useMedia(text: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const media = query(text);
      media?.addEventListener('change', listener);
      return () => media?.removeEventListener('change', listener);
    },
    () => query(text)?.matches ?? false,
    () => false,
  );
}

/** A mouse or trackpad, so arrows and key hints are worth showing. */
export const useMouse = () => useMedia('(hover: hover) and (pointer: fine)');

/** A phone or tablet browser, which cannot turn the screen for us. */
export const useTouchBrowser = () => useMedia('(hover: none) and (pointer: coarse)');
