import { useEffect, type ComponentProps } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import { Copy } from './copy.tsx';

/** A browser reads a status out to blind people by itself. A phone has to be told. */
export function useSpoken(text: string) {
  useEffect(() => {
    if (Platform.OS !== 'web' && text) AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}

/** One line that says what just happened. */
export function Status({ children, ...rest }: Omit<ComponentProps<typeof Copy>, 'children' | 'role'> & { children: string }) {
  useSpoken(children);
  return (
    <Copy role="status" {...rest}>
      {children}
    </Copy>
  );
}
