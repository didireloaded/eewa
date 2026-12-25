import AsyncStorage from '@react-native-async-storage/async-storage';

import { createStore, type Store } from './store.ts';

const PREFIX = 'eewa/1/';
const loaders: (() => Promise<void>)[] = [];

/** True once this phone has refused to save something. */
export const saveTrouble = createStore(false);

/**
 * A store that is written to the phone on every change. `read` turns whatever was
 * saved, by this version or an older one, into something the app can trust.
 */
export function saved<T>(name: string, initial: T, read: (raw: unknown) => T): Store<T> {
  const store = createStore(initial);
  let ready = false;
  let queue = Promise.resolve();

  store.subscribe(() => {
    if (!ready) return;
    const text = JSON.stringify(store.get());
    queue = queue
      .then(() => AsyncStorage.setItem(PREFIX + name, text))
      .then(() => saveTrouble.set(false))
      .catch(() => saveTrouble.set(true));
  });

  loaders.push(async () => {
    try {
      const text = await AsyncStorage.getItem(PREFIX + name);
      if (text !== null) store.set(read(JSON.parse(text)));
    } catch {
      saveTrouble.set(true);
    } finally {
      ready = true;
    }
  });

  return store;
}

export async function loadSaved(): Promise<void> {
  await Promise.all(loaders.map((load) => load()));
}
