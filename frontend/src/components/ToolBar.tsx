import { CursorIcon } from '@phosphor-icons/react/dist/csr/Cursor';
import { FireIcon } from '@phosphor-icons/react/dist/csr/Fire';
import type { ToolBarProps } from '../types/ToolBarProps';
import { IconButton } from './IconButton';

export function ToolBar({ tool, isGm, onChoose }: ToolBarProps) {
  const isSelecting = tool === 'select';
  return (
    <div role="group" aria-label="Ferramentas" className="absolute top-3 left-3 z-11 grid gap-2">
      <IconButton
        label="Selecionar"
        labelSide="right"
        icon={<CursorIcon weight="fill" aria-hidden="true" />}
        isPressed={isSelecting}
        isHighlighted={isSelecting}
        onClick={() => { onChoose('select'); }}
      />
      {isGm && (
        <IconButton
          label="Luzes"
          labelSide={isSelecting ? 'right' : 'below'}
          icon={<FireIcon weight="fill" aria-hidden="true" />}
          isPressed={!isSelecting}
          isHighlighted={!isSelecting}
          onClick={() => { onChoose('lights'); }}
        />
      )}
    </div>
  );
}
