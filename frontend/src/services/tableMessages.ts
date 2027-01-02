import type { GridPosition } from '@vtt/geometry';
import type { Light } from '@vtt/shared';
import type { CommandResult } from '../types/CommandResult';

const REFUSALS: Record<Exclude<CommandResult, 'ACCEPTED'>, string> = {
  BLOCKED: 'Movimento bloqueado.',
  OUT_OF_BOUNDS: 'O token não pode sair do mapa.',
  FORBIDDEN: 'Este token não é seu.',
  NOT_AVAILABLE: 'Este token ou jogador não está mais disponível.',
  INVALID_MESSAGE: 'Não foi possível concluir. Recarregue a página e tente de novo.',
  INTERRUPTED: 'A conexão caiu antes da resposta. Confira o resultado quando ela voltar.',
  DISCONNECTED: 'Sem conexão com o servidor. Nada mudou.',
};

const METERS = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function describePosition({ column, row }: GridPosition): string {
  return `coluna ${column + 1}, linha ${row + 1}`;
}

export function describeResult(result: CommandResult, success: string): string {
  return result === 'ACCEPTED' ? success : REFUSALS[result];
}

export function describeLight({ isLit, dimRadius }: Light, metersPerSquare: number): string {
  return `${isLit ? 'Acesa' : 'Apagada'}, alcança ${METERS.format(dimRadius * metersPerSquare)} m`;
}
