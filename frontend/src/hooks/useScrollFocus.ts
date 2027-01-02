import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useScrollFocus<T extends HTMLElement>(): RefObject<T | null> {
  const elementRef = useRef<T>(null);
  useEffect(() => {
    function update(): void {
      const element = elementRef.current;
      if (element && element.scrollHeight > element.clientHeight) element.tabIndex = 0;
      else element?.removeAttribute('tabindex');
    }
    update();
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('resize', update); };
  });
  return elementRef;
}
