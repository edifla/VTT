import { useEffect } from 'react';

export function useEscape(onEscape: () => void, isListening = true): void {
  useEffect(() => {
    if (!isListening) return undefined;
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onEscape();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => { window.removeEventListener('keydown', handleKeyDown); };
  }, [onEscape, isListening]);
}
