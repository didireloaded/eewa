import { router } from 'expo-router';

import { DeadEnd } from '@/components/dead-end.tsx';

export default function WrongTurn() {
  return (
    <DeadEnd
      role="main"
      hue="coral"
      art="tok-nope"
      title={['Wrong', 'turn']}
      text="There is nothing on this road"
      way="Back to the B1"
      onLeave={() => router.replace('/')}
    />
  );
}
