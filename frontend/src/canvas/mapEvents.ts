import type { Point } from '@vtt/geometry';
import type { MapController } from './MapController';

const ZOOM_SPEED = 0.0015;

function getPoint({ currentTarget, clientX, clientY }: MouseEvent): Point {
  const { left, top } = currentTarget instanceof Element ? currentTarget.getBoundingClientRect() : { left: 0, top: 0 };
  return { x: clientX - left, y: clientY - top };
}

function listenToGestures(host: HTMLElement, controller: MapController, signal: AbortSignal): void {
  host.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    host.setPointerCapture(event.pointerId);
    controller.press(getPoint(event));
  }, { signal });
  host.addEventListener('pointermove', (event) => { controller.drag(getPoint(event)); }, { signal });
  host.addEventListener('pointerup', () => { controller.release(); }, { signal });
  host.addEventListener('pointercancel', () => { controller.cancel(); }, { signal });
  host.addEventListener('mousedown', (event) => { event.preventDefault(); }, { signal });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && controller.cancel()) event.preventDefault();
  }, { signal, capture: true });
}

export function listenToMap(host: HTMLElement, controller: MapController): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  listenToGestures(host, controller, signal);
  host.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    controller.openMenu(getPoint(event));
  }, { signal });
  host.addEventListener('wheel', (event) => {
    event.preventDefault();
    controller.zoom(getPoint(event), Math.exp(-event.deltaY * ZOOM_SPEED));
  }, { signal, passive: false });
  function measure(): void {
    controller.resize({ width: host.clientWidth, height: host.clientHeight });
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(host);
  return () => { listeners.abort(); observer.disconnect(); };
}
