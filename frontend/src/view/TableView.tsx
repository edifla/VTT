import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { PlayersPanel } from '../components/PlayersPanel';
import { useSubmission } from '../hooks/useSubmission';
import { useTable } from '../hooks/useTable';
import type { TableViewProps } from '../types/TableViewProps';

export function TableView({ participant: { name, role }, onLeave, onSessionOver }: TableViewProps) {
  const { isPending, error, submit } = useSubmission();
  const table = useTable(onSessionOver);
  return (
    <div className="min-h-screen bg-dark text-lg text-chalk">
      <header className="flex flex-wrap items-center gap-4 bg-dim px-6 py-3">
        <h1 className="text-3xl font-bold text-torch">VTT</h1>
        <p className="grow text-right">{name}</p>
        <Button tone="quiet" isBusy={isPending} onClick={() => void submit(onLeave)}>Sair</Button>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-10">
        <ErrorMessage text={error ?? table.error} />
        {role === 'gm' ? <PlayersPanel connectedIds={table.connectedIds} onSessionOver={onSessionOver} /> : <p>Você entrou na mesa. O mapa ainda está em construção.</p>}
      </main>
    </div>
  );
}
