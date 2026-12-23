import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useFocusOnChange<T extends HTMLElement>(value: string): RefObject<T | null> {
  const elementRef = useRef<T>(null);
  const lastValue = useRef(value);
  useEffect(() => {
    if (lastValue.current !== value) elementRef.current?.focus();
    lastValue.current = value;
  }, [value]);
  return elementRef;
}
