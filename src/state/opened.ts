import { flag } from './read.ts';
import { saved } from './saved.ts';

/** Whether somebody has seen the opening on this phone. */
export const opened = saved('opened', false, (raw) => flag(raw, false));
