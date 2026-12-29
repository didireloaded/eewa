import { Redirect } from 'expo-router';

import { RoadScreen } from '@/screens/road/road-screen.tsx';
import { adult, crowd, needsAge, needsCrowd } from '@/state/crowd.ts';
import { opened } from '@/state/opened.ts';
import { useStore } from '@/state/store.ts';

export default function Home() {
  const seen = useStore(opened);
  const age = useStore(adult);
  const who = useStore(crowd);
  // Also asks people who had the app before there were questions.
  return seen && !needsAge(age) && !needsCrowd(who, age) ? <RoadScreen /> : <Redirect href="/welcome" />;
}
