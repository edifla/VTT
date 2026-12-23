import { Button } from '../components/Button';
import { EntryForm } from '../components/EntryForm';
import { EntryLayout } from '../components/EntryLayout';
import type { EntryViewProps } from '../types/EntryViewProps';

export function EntryView({ participants, notice, onEnter, onRefresh }: EntryViewProps) {
  return (
    <EntryLayout>
      {notice && <p role="status" className="border-l-4 border-torch pl-3 text-torch">{notice}</p>}
      <EntryForm participants={participants} onEnter={onEnter} />
      <div className="grid justify-items-start gap-3">
        <p>Seu nome não aparece? Peça ao mestre para cadastrar você e depois atualize a lista.</p>
        <Button tone="quiet" onClick={() => void onRefresh()}>Atualizar lista</Button>
      </div>
    </EntryLayout>
  );
}
