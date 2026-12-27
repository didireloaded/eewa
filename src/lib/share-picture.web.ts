import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';

const NAME = 'eewa-result.png';

/** Shares the picture where the browser can, and saves it as a file where it cannot. */
export async function sharePicture(view: RefObject<ComponentRef<typeof View> | null>): Promise<boolean> {
  const card = view.current as unknown as HTMLElement | null;
  if (!card) return false;
  const { default: draw } = await import('html2canvas-pro');
  const canvas = await draw(card, { scale: 3, backgroundColor: null, logging: false });
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) return false;
  const file = new File([blob], NAME, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && navigator.maxTouchPoints > 0) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (e) {
      // Closing the share sheet is not a mistake. Anything else is, such as Safari finding the tap too long ago.
      if (e instanceof DOMException && e.name === 'AbortError') return true;
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = NAME;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return true;
}
