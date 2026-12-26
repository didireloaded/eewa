import { Redirect } from 'expo-router';

import { RoadScreen } from '@/screens/road/road-screen.tsx';
import { crowd } from '@/state/crowd.ts';
import { opened } from '@/state/opened.ts';
import { useStore } from '@/state/store.ts';

export default function Home() {
  const seen = useStore(opened);
  // Also asks people who had the app before there was a question.
  const asked = useStore(crowd) !== null;
  return seen && asked ? <RoadScreen /> : <Redirect href="/welcome" />;
}
