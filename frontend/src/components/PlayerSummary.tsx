import { LockSimpleIcon } from '@phosphor-icons/react/dist/csr/LockSimple';
import { LockSimpleOpenIcon } from '@phosphor-icons/react/dist/csr/LockSimpleOpen';
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/csr/PencilSimple';
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash';
import type { PlayerSummaryProps } from '../types/PlayerSummaryProps';
import { ColorMarker } from './ColorMarker';
import { IconButton } from './IconButton';

export function PlayerSummary({ player: { name, color, hasPassword }, isConnected, onEdit, onRemove }: PlayerSummaryProps) {
  const LockIcon = hasPassword ? LockSimpleIcon : LockSimpleOpenIcon;
  return (
    <div className="flex items-center gap-3">
      <ColorMarker color={color} isHollow={isConnected === false} />
      <div className="min-w-0 grow leading-tight">
        <h3 title={name} className="truncate font-bold">{name}</h3>
        {isConnected !== null && <p className="text-base text-muted">{isConnected ? 'Na mesa' : 'Fora da mesa'}</p>}
      </div>
      <p className={`flex shrink-0 items-center gap-1 text-base ${hasPassword ? 'text-muted' : 'text-torch'}`}>
        <LockIcon weight="fill" aria-hidden="true" />
        {hasPassword ? 'Com senha' : 'Sem senha'}
      </p>
      <div className="flex shrink-0">
        <IconButton label={`Editar ${name}`} labelSide="left" icon={<PencilSimpleIcon weight="fill" aria-hidden="true" />} isFlat onClick={onEdit} />
        <IconButton label={`Remover ${name}`} labelSide="left" icon={<TrashIcon weight="fill" aria-hidden="true" />} isFlat onClick={onRemove} />
      </div>
    </div>
  );
}
