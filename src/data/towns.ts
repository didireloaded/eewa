import { STOPS } from './stops.ts';

/** Every town the two combis pass, north first. The same for every group: these are places, not cards. */
export const TOWNS: readonly string[] = STOPS.filter((s) => s.id !== 'after-dark').map((s) => s.town);
