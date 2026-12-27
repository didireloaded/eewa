import type { ErrorBoundaryProps } from 'expo-router';

import { DeadEnd } from '@/components/dead-end.tsx';

/** Shown if a screen crashes. Trying again starts the app over on the road, so that is what the button says. */
export const Breakdown = ({ retry }: ErrorBoundaryProps) => (
  <DeadEnd
    role="alert"
    hue="sun"
    art="tyre"
    title={['Flat', 'tyre']}
    text="This screen stopped working. Your decks and scores are safe."
    way="Back to the road"
    onLeave={() => void retry()}
  />
);
