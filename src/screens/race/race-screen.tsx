import { useEffect } from 'react';

import { RaceRoad } from './race-road.tsx';
import { StartLine } from './start-line.tsx';
import { TurnScreen } from './turn-screen.tsx';
import { leaveTurn, race, turn } from '@/state/race.ts';
import { useStore } from '@/state/store.ts';

/** Two combis: the second game. It shares the teams, the cards and the B1, and nothing else. */
export function RaceScreen() {
  const now = useStore(race);
  const riding = useStore(turn);
  useEffect(() => leaveTurn, []);
  if (!now) return <StartLine />;
  return riding ? <TurnScreen turn={riding} /> : <RaceRoad race={now} />;
}
