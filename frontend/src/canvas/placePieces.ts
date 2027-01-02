import type { Camera } from '../types/Camera';

export function placePieces(pieces: HTMLElement, { x, y, zoom }: Camera): void {
  pieces.style.transform = `matrix(${zoom}, 0, 0, ${zoom}, ${-x * zoom}, ${-y * zoom})`;
  pieces.style.setProperty('--zoom', String(zoom));
}
