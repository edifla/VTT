import { useEffect, useLayoutEffect, useRef } from 'react';
import { listenToMapKeys } from '../canvas/mapKeys';
import { placePieces } from '../canvas/placePieces';
import type { CameraCommands } from '../types/CameraCommands';
import type { MapLayer } from '../types/MapLayer';

export function useMapLayer(camera: CameraCommands | null): MapLayer {
  const layerRef = useRef<HTMLDivElement>(null);
  const piecesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!layerRef.current || !camera) return undefined;
    return listenToMapKeys(layerRef.current, camera);
  }, [camera]);
  useLayoutEffect(() => {
    const pieces = piecesRef.current;
    if (!pieces || !camera) return undefined;
    return camera.follow((current) => { placePieces(pieces, current); });
  }, [camera]);
  return { layerRef, piecesRef };
}
