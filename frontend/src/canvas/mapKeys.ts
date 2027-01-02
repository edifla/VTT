import type { CameraCommands } from '../types/CameraCommands';
import { getArrowDirection } from './arrowKeys';

export function listenToMapKeys(layer: HTMLElement, camera: CameraCommands): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  layer.tabIndex = 0;
  layer.addEventListener('keydown', (event) => {
    const direction = getArrowDirection(event);
    if (!direction || event.target !== layer) return;
    event.preventDefault();
    camera.pan(direction);
  }, { signal });
  layer.addEventListener('contextmenu', (event) => { event.preventDefault(); }, { signal });
  return () => {
    layer.removeAttribute('tabindex');
    listeners.abort();
  };
}
