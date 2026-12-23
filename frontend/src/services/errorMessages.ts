import type { FailureCode } from '../types/FailureCode';
import { ServerError } from './ServerError';

const MESSAGES: Record<FailureCode, string> = {
  INVALID_INPUT: 'Confira os dados e tente de novo.',
  INVALID_CREDENTIALS: 'Não foi possível entrar. Confira o nome e a senha.',
  NOT_AUTHENTICATED: 'Sua sessão terminou. Entre de novo.',
  FORBIDDEN: 'Só o mestre pode fazer isso.',
  SETUP_NOT_ALLOWED: 'Este endereço não vale mais. Abra o que aparece agora no terminal do servidor, neste computador.',
  PLAYER_NOT_FOUND: 'Este jogador não está mais cadastrado.',
  NAME_TAKEN: 'Já existe alguém com este nome. Escolha outro.',
  PLAYER_IN_USE: 'Este nome já está em uso em outro navegador.',
  TOO_MANY_ATTEMPTS: 'Muitas tentativas.',
  SERVER_UNREACHABLE: 'Não foi possível falar com o servidor. Confira se ele está aberto e tente de novo.',
  UNEXPECTED: 'O servidor não conseguiu concluir. Tente de novo.',
};

function describeWait(seconds: number): string {
  return seconds === 1 ? 'Tente de novo em 1 segundo.' : `Tente de novo em ${seconds} segundos.`;
}

export function describeError(error: unknown): string {
  if (!(error instanceof ServerError)) return MESSAGES.UNEXPECTED;
  if (error.code !== 'TOO_MANY_ATTEMPTS') return MESSAGES[error.code];
  return `${MESSAGES.TOO_MANY_ATTEMPTS} ${describeWait(error.retryAfterSeconds)}`;
}
