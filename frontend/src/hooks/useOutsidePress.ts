import { useEffect } from 'react';
import type { RefObject } from 'react';

export function useOutsidePress(elementRef: RefObject<HTMLElement | null>, onPress: () => void): void {
  useEffect(() => {
    function handlePress({ target }: PointerEvent): void {
      if (target instanceof Node && !elementRef.current?.contains(target)) onPress();
    }
    window.addEventListener('pointerdown', handlePress, { capture: true });
    return () => { window.removeEventListener('pointerdown', handlePress, { capture: true }); };
  }, [elementRef, onPress]);
}
