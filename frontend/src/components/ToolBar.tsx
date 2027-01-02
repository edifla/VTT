import { CursorIcon } from '@phosphor-icons/react/dist/csr/Cursor';
import { IconButton } from './IconButton';

export function ToolBar() {
  return (
    <div role="group" aria-label="Ferramentas" className="absolute top-3 left-3 z-10 grid gap-2">
      <IconButton label="Selecionar" labelSide="right" icon={<CursorIcon weight="fill" aria-hidden="true" />} isPressed isHighlighted />
    </div>
  );
}
