import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const OPTIONS = '[role=menuitemradio]';
const CHECKED_OPTION = '[aria-checked=true]';

function findDestination(key: string, options: readonly HTMLElement[]): HTMLElement | undefined {
  const current = options.findIndex((option) => option === document.activeElement);
  if (key === 'ArrowDown') return options[(current + 1) % options.length];
  if (key === 'ArrowUp') return options.at(Math.max(current, 0) - 1);
  if (key === 'Home') return options[0];
  return key === 'End' ? options.at(-1) : undefined;
}

export function useMenuKeys(onLeave: () => void): RefObject<HTMLDivElement | null> {
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const menu = menuRef.current;
    if (menu?.contains(document.activeElement)) return;
    (menu?.querySelector<HTMLElement>(CHECKED_OPTION) ?? menu?.querySelector<HTMLElement>(OPTIONS))?.focus();
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      const destination = findDestination(event.key, [...(menuRef.current?.querySelectorAll<HTMLElement>(OPTIONS) ?? [])]);
      if (!destination && event.key !== 'Tab') return;
      event.preventDefault();
      if (destination) destination.focus();
      else onLeave();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => { window.removeEventListener('keydown', handleKeyDown); };
  }, [onLeave]);
  return menuRef;
}
