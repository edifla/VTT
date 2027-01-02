import type { Point } from '@vtt/geometry';
import type { CameraCommands } from '../types/CameraCommands';

const DIRECTIONS: Partial<Record<string, Point>> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function hasModifier({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent): boolean {
  return altKey || ctrlKey || metaKey || shiftKey;
}

export function listenToMapKeys(layer: HTMLElement, camera: CameraCommands): () => void {
  function handleKeyDown(event: KeyboardEvent): void {
    const direction = DIRECTIONS[event.key];
    if (!direction || hasModifier(event) || event.target !== layer) return;
    event.preventDefault();
    camera.pan(direction);
  }
  layer.tabIndex = 0;
  layer.addEventListener('keydown', handleKeyDown);
  return () => {
    layer.removeAttribute('tabindex');
    layer.removeEventListener('keydown', handleKeyDown);
  };
}
