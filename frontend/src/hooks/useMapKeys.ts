import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { listenToMapKeys } from '../canvas/mapKeys';
import type { CameraCommands } from '../types/CameraCommands';

export function useMapKeys(camera: CameraCommands | null): RefObject<HTMLDivElement | null> {
  const layerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!layerRef.current || !camera) return undefined;
    return listenToMapKeys(layerRef.current, camera);
  }, [camera]);
  return layerRef;
}
