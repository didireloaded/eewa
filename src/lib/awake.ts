import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

let asked = 0;

/**
 * Keeps the screen on until the returned function is called. A browser may say
 * no, on low battery for one. The round then simply goes on without it, so
 * neither half may throw.
 */
export function stayAwake() {
  // A name for each call, so letting go of an old one never puts out the next.
  const tag = `eewa-${++asked}`;
  const granted = activateKeepAwakeAsync(tag).then(
    () => true,
    () => false,
  );
  return () => {
    void granted.then((on) => (on ? deactivateKeepAwake(tag) : undefined)).catch(() => undefined);
  };
}
