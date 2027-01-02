import { CornersOutIcon } from '@phosphor-icons/react/dist/csr/CornersOut';
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus';
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus';
import type { ZoomControlsProps } from '../types/ZoomControlsProps';
import { IconButton } from './IconButton';

export function ZoomControls({ camera, isPanelOpen }: ZoomControlsProps) {
  return (
    <div role="group" aria-label="Zoom" className={`absolute bottom-3 z-10 grid gap-2 ${isPanelOpen ? 'right-83' : 'right-3'}`}>
      <IconButton label="Aproximar" labelSide="left" icon={<PlusIcon weight="bold" aria-hidden="true" />} onClick={() => camera?.zoomIn()} />
      <IconButton label="Afastar" labelSide="left" icon={<MinusIcon weight="bold" aria-hidden="true" />} onClick={() => camera?.zoomOut()} />
      <IconButton label="Ver o mapa inteiro" labelSide="left" icon={<CornersOutIcon weight="bold" aria-hidden="true" />} onClick={() => camera?.showWholeMap()} />
    </div>
  );
}
