import type { TokenPanelProps } from '../types/TokenPanelProps';
import { TokenItem } from './TokenItem';

export function TokenPanel({ tokens, players, controls }: TokenPanelProps) {
  const canMove = players !== null || tokens.some(({ isMine }) => isMine);
  return (
    <section aria-labelledby="tokens" className="grid gap-4">
      <h2 id="tokens" className="font-title text-2xl font-bold">Tokens</h2>
      <p className="text-mist">
        {canMove ? 'Arraste no mapa, ou selecione e use as setas do teclado.' : 'O mestre ainda não entregou um token a você.'}
      </p>
      <ul className="grid gap-4">
        {tokens.map((token) => <TokenItem key={token.id} token={token} players={players} controls={controls} />)}
      </ul>
    </section>
  );
}
