import { day, night, type Palette } from './tokens.ts';
import { useCrowd } from '../state/crowd.ts';

/** After dark turns the whole app dark. Every other group plays by day. */
export const useNight = () => useCrowd() === 'dark';

export const useColor = (): Palette => (useNight() ? night : day);

/** Styles with colour in them, made once for the day and once for the night. */
export function themed<T>(make: (color: Palette) => T): () => T {
  const looks = { day: make(day), night: make(night) };
  return function useStyles() {
    return useNight() ? looks.night : looks.day;
  };
}
