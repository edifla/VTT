import { useMapKeys } from '../hooks/useMapKeys';
import type { TokenOverlayProps } from '../types/TokenOverlayProps';

const HELP_ID = 'map-help';

export function TokenOverlay({ camera }: TokenOverlayProps) {
  const layerRef = useMapKeys(camera);
  return (
    <div
      ref={layerRef}
      role="application"
      aria-label="Vista do mapa"
      aria-describedby={HELP_ID}
      className="pointer-events-none absolute inset-0 overflow-clip outline-chalk focus-visible:outline-4 focus-visible:-outline-offset-4"
    >
      <p id={HELP_ID} className="sr-only">Use as setas do teclado para deslocar o mapa.</p>
    </div>
  );
}
