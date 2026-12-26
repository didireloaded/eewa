import { isAvailableAsync, shareAsync } from 'expo-sharing';
import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** Takes a picture of a view and opens the phone's own share sheet. Needs no permission. False when there is nothing to share with. */
export async function sharePicture(view: RefObject<ComponentRef<typeof View> | null>): Promise<boolean> {
  if (!(await isAvailableAsync())) return false;
  const file = await captureRef(view, { format: 'png', result: 'tmpfile' });
  await shareAsync(file, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share the result' });
  return true;
}
