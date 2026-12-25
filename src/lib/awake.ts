import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

const TAG = 'round';

/**
 * Keeps the screen on until the returned function is called. A browser may say
 * no, on low battery for one. The round then simply goes on without it, so
 * neither half may throw.
 */
export function stayAwake() {
  const granted = activateKeepAwakeAsync(TAG).then(
    () => true,
    () => false,
  );
  return () => {
    void granted.then((on) => (on ? deactivateKeepAwake(TAG) : undefined)).catch(() => undefined);
  };
}
