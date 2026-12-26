import type { ConnectionNoticeProps } from '../types/ConnectionNoticeProps';

export function ConnectionNotice({ isLost }: ConnectionNoticeProps) {
  return (
    <div role="alert" className="pointer-events-none absolute inset-x-0 top-0 z-10 md:right-96">
      {isLost && (
        <p className="bg-torch px-6 py-2 font-bold text-dark">
          Conexão perdida. Tentando reconectar… Até lá, nada pode ser alterado.
        </p>
      )}
    </div>
  );
}
