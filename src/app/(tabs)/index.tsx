import { Redirect } from 'expo-router';

import { RoadScreen } from '@/screens/road/road-screen.tsx';
import { opened } from '@/state/opened.ts';
import { useStore } from '@/state/store.ts';

export default function Home() {
  return useStore(opened) ? <RoadScreen /> : <Redirect href="/welcome" />;
}
