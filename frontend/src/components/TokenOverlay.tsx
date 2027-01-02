import { canMoveToken } from '../canvas/dropTarget';
import { SQUARE_SIZE } from '../canvas/scale';
import { MOVE_MS } from '../canvas/TokenShape';
import { useMapLayer } from '../hooks/useMapLayer';
import type { TokenOverlayProps } from '../types/TokenOverlayProps';
import type { VisibleToken } from '../types/VisibleToken';
import { TokenButton } from './TokenButton';

const HELP_ID = 'map-help';
const HELP = 'As setas deslocam o mapa. Tab chega aos tokens que você pode mover. Em um token, Enter seleciona e as setas movem o selecionado.';
const GM_HELP = `${HELP} A tecla de menu ou Shift+F10 abre o menu do token.`;
const LAYER = 'pointer-events-none absolute inset-0 overflow-clip outline-chalk focus-visible:outline-4 focus-visible:-outline-offset-4';
const TOKEN = 'absolute top-0 left-0 transition-[translate] ease-linear';
const NAME = 'absolute top-full left-1/2 w-max max-w-40 origin-top -translate-x-1/2 scale-[calc(1/var(--zoom))] text-center text-base leading-tight font-bold wrap-break-word text-outlined';

function getPlace({ position }: VisibleToken) {
  const translate = `${position.column * SQUARE_SIZE}px ${position.row * SQUARE_SIZE}px`;
  return { width: SQUARE_SIZE, height: SQUARE_SIZE, translate, transitionDuration: `${MOVE_MS}ms` };
}

export function TokenOverlay({ camera, tokens, isGm, controls, onOpenMenu }: TokenOverlayProps) {
  const { layerRef, piecesRef } = useMapLayer(camera);
  return (
    <div ref={layerRef} role="application" aria-label="Vista do mapa" aria-describedby={HELP_ID} className={LAYER}>
      <p id={HELP_ID} className="sr-only">{isGm ? GM_HELP : HELP}</p>
      <div ref={piecesRef} className="absolute top-0 left-0 origin-top-left">
        {camera && tokens.map((token) => {
          const canMove = canMoveToken(token, isGm);
          return (
            <div key={token.id} className={TOKEN} style={getPlace(token)}>
              {canMove && (
                <TokenButton
                  token={token}
                  isSelected={token.id === controls.selectedId}
                  onSelect={controls.select}
                  onOpenMenu={onOpenMenu}
                  onReach={({ position }) => { camera.reveal(position); }}
                  onKeyDown={controls.handleKeyDown}
                />
              )}
              <span aria-hidden={canMove} className={NAME}>{token.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
