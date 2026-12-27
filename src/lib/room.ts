import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EDGE, PAGE, TEXT_LIMIT } from '@/theme/tokens.ts';

/** Height that is left once the notch and the home bar are taken off. */
export function useUsableHeight(): number {
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  return height - top - bottom;
}

/** Width of the one column a page is set in. */
export const useColumn = () => Math.min(useWindowDimensions().width, PAGE) - EDGE * 2;

/** Phones where a full-size heading would push the main button under the dock. */
export const useShort = () => useUsableHeight() < 780;

/** How much larger than usual this phone draws text. Everything in Copy stops growing at the same point. */
export const useTextScale = () => Math.min(useWindowDimensions().fontScale, TEXT_LIMIT);

/** A phone on its side, the way people hold it straight after a round. */
export function useSideways(): boolean {
  const { width, height } = useWindowDimensions();
  return width > height && height < 560;
}
