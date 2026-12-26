import AsyncStorage from '@react-native-async-storage/async-storage';

import { createStore, type Store } from './store.ts';

const PREFIX = 'eewa/1/';
const loaders: (() => Promise<void>)[] = [];

/** True while something on this phone could not be saved or read. */
export const saveTrouble = createStore(false);

const failing = new Set<string>();

/** Each list answers for itself: one that does get saved says nothing about the others. */
function report(name: string, fine: boolean) {
  if (fine) failing.delete(name);
  else failing.add(name);
  saveTrouble.set(failing.size > 0);
}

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
      .then(() => report(name, true))
      .catch(() => report(name, false));
  });

  loaders.push(async () => {
    let text: string | null = null;
    try {
      text = await AsyncStorage.getItem(PREFIX + name);
      if (text !== null) store.set(read(JSON.parse(text)));
    } catch {
      // Set aside what cannot be read, so the next save does not wipe it.
      if (text !== null) await AsyncStorage.setItem(`${PREFIX}${name}.bad`, text).catch(() => undefined);
      report(name, false);
    } finally {
      ready = true;
    }
  });

  return store;
}

export async function loadSaved(): Promise<void> {
  await Promise.all(loaders.map((load) => load()));
}
