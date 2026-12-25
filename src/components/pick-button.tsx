import { RoundButton } from './buttons.tsx';
import { buzz } from '@/lib/buzz.ts';
import { useStore } from '@/state/store.ts';
import { togglePicked, trip } from '@/state/trip.ts';

/** Adds a deck to the trip, so several can be mixed in one round. */
export function PickButton({ id, name, onPick }: { id: string; name: string; onPick?: () => void }) {
  const on = useStore(trip).picked.includes(id);
  return (
    <RoundButton
      icon={on ? 'check' : 'plus'}
      tone={on ? 'ink' : 'paper'}
      label={on ? `Take ${name} off the trip` : `Add ${name} to the trip`}
      aria-pressed={on}
      onPress={() => {
        buzz.tap();
        togglePicked(id);
        if (!on) onPick?.();
      }}
    />
  );
}
