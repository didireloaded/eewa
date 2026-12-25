import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Platform, Pressable, type KeyDownEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { motion } from '@/theme/tokens.ts';

/** What a ref to anything pressable holds, for moving the keyboard focus. */
export type PressRef = ComponentRef<typeof Pressable>;

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  ref?: Ref<PressRef>;
  /** Styles the part that moves. */
  style?: StyleProp<ViewStyle>;
  /** Styles the touch area around it. */
  frame?: StyleProp<ViewStyle>;
};

/** Everything that can be tapped sinks a little under the finger. */
export function Press({ children, style, frame, onPressIn, onPressOut, ...rest }: Props) {
  const [down, setDown] = useState(false);
  const still = useReducedMotion();
  const sunk = still ? { opacity: 0.8 } : { transform: [{ scale: 0.96 }] };

  // In a browser, Space only reaches things with the role of a button.
  const space = Platform.OS === 'web' && (rest.role === 'switch' || rest.role === 'radio');
  const onSpace = (e: KeyDownEvent) => {
    if (e.nativeEvent.key !== ' ') return;
    e.preventDefault();
    rest.onPress?.(e as never);
  };

  return (
    <Pressable
      pressRetentionOffset={16}
      {...rest}
      {...(space && { onKeyDown: onSpace })}
      style={frame}
      onPressIn={(e) => {
        setDown(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setDown(false);
        onPressOut?.(e);
      }}
    >
      <Animated.View style={[rested, style, down && sunk]}>{children}</Animated.View>
    </Pressable>
  );
}

const rested = {
  transform: [{ scale: 1 }],
  transitionProperty: ['transform', 'opacity'] as ('transform' | 'opacity')[],
  transitionDuration: motion.quick,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
};
