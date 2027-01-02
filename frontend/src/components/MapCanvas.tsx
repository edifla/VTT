import type { MapCanvasProps } from '../types/MapCanvasProps';

export function MapCanvas({ hostRef, sceneName, isOpening }: MapCanvasProps) {
  return (
    <>
      <div
        ref={hostRef}
        role="img"
        aria-label={sceneName === null ? 'Mapa' : `Mapa: ${sceneName}`}
        aria-busy={isOpening}
        className="absolute inset-0 touch-none overflow-hidden"
      />
      {sceneName === null && <p className="absolute inset-0 grid place-content-center">Abrindo o mapa…</p>}
    </>
  );
}
