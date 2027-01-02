import type { TableNoticesProps } from '../types/TableNoticesProps';
import { Notice } from './Notice';

const LOST = 'Conexão perdida. Tentando reconectar… Até lá, nada pode ser alterado.';
const MAP_FAILED = 'Este navegador não conseguiu desenhar o mapa. Ative a aceleração de vídeo nas configurações dele e recarregue a página.';
const NO_TOKEN = 'O mestre ainda não entregou um token a você.';

export function TableNotices({ isLost, error, hasMapFailed, hasNoToken, result, isPanelOpen, areLightsOpen }: TableNoticesProps) {
  return (
    <div className={`pointer-events-none absolute inset-y-3 left-17 z-20 flex flex-col justify-between gap-2 ${isPanelOpen ? 'right-97' : 'right-17'}`}>
      <div className={areLightsOpen ? 'ml-71' : undefined}>
        <Notice tone="warning" text={isLost && error === null ? LOST : null} />
        <Notice tone="failure" text={error} />
        <Notice tone="failure" text={hasMapFailed ? MAP_FAILED : null} />
        <Notice tone="info" text={hasNoToken ? NO_TOKEN : null} />
      </div>
      <div role="status" className="ml-38 flex justify-center">
        {result && <p className="rounded-sm border border-divider bg-panel px-4 py-2 shadow-md shadow-black/40">{result}</p>}
      </div>
    </div>
  );
}
