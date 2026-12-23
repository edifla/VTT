import { useSubmission } from '../hooks/useSubmission';
import type { TableHeaderProps } from '../types/TableHeaderProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';

export function TableHeader({ name, onLeave }: TableHeaderProps) {
  const { isPending, error, submit } = useSubmission();
  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-line bg-dim px-6 py-2">
      <h1 className="text-3xl font-bold text-torch">VTT</h1>
      <div className="grow"><ErrorMessage text={error} /></div>
      <p>{name}</p>
      <Button tone="quiet" isBusy={isPending} onClick={() => void submit(onLeave)}>Sair</Button>
    </header>
  );
}
