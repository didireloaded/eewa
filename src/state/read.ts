/** Small guards for data coming back from the phone. */

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);

export const flag = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);

export function oneOf<const T extends readonly (string | number)[]>(v: unknown, options: T, fallback: T[number]): T[number] {
  return options.includes(v as T[number]) ? (v as T[number]) : fallback;
}

export const count = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : 0);
