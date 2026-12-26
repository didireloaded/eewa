import { useIsFocused } from 'expo-router';
import { createContext, use, type ReactNode } from 'react';

const Front = createContext(true);

/** Put around a page. Its pictures stand still while another page lies over it, so a round has the phone to itself. */
export function InFront({ children }: { children: ReactNode }) {
  return <Front value={useIsFocused()}>{children}</Front>;
}

export const useInFront = () => use(Front);

/** Added to a running animation, this holds it where it is. */
export const HELD = { animationPlayState: 'paused' } as const;
