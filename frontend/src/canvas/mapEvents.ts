import type { Point } from '@vtt/geometry';
import type { MapController } from './MapController';

const ZOOM_SPEED = 0.0015;

export function listenToMap(host: HTMLElement, controller: MapController): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  function getPoint({ clientX, clientY }: MouseEvent): Point {
    const { left, top } = host.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }
  host.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    host.setPointerCapture(event.pointerId);
    controller.press(getPoint(event));
  }, { signal });
  host.addEventListener('pointermove', (event) => { controller.drag(getPoint(event)); }, { signal });
  host.addEventListener('pointerup', () => { controller.release(); }, { signal });
  host.addEventListener('pointercancel', () => { controller.cancel(); }, { signal });
  host.addEventListener('mousedown', (event) => { event.preventDefault(); }, { signal });
  window.addEventListener('keydown', ({ key }) => { if (key === 'Escape') controller.cancel(); }, { signal });
  host.addEventListener('wheel', (event) => {
    event.preventDefault();
    controller.zoom(getPoint(event), Math.exp(-event.deltaY * ZOOM_SPEED));
  }, { signal, passive: false });
  const observer = new ResizeObserver(() => {
    controller.resize({ width: host.clientWidth, height: host.clientHeight });
  });
  observer.observe(host);
  return () => { listeners.abort(); observer.disconnect(); };
}
