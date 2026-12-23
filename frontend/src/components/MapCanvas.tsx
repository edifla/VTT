import { useMap } from '../hooks/useMap';
import type { MapCanvasProps } from '../types/MapCanvasProps';
import { ErrorMessage } from './ErrorMessage';

const FAILED = 'Este navegador não conseguiu desenhar o mapa. Ative a aceleração de vídeo nas configurações dele e recarregue a página.';

export function MapCanvas({ input, onSelect, onMove }: MapCanvasProps) {
  const { hostRef, isOpening, hasFailed } = useMap(input, { onSelect, onMove });
  return (
    <div className="relative min-h-0 grow">
      <div
        ref={hostRef}
        role="img"
        aria-label={`Mapa: ${input.scene.name}`}
        aria-busy={isOpening}
        className="absolute inset-0 touch-none overflow-hidden"
      />
      {hasFailed && <div className="absolute inset-x-6 top-6"><ErrorMessage text={FAILED} /></div>}
    </div>
  );
}
