import { useSubmission } from '../hooks/useSubmission';
import type { SettingsTabProps } from '../types/SettingsTabProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';

const ROLE_DESCRIPTIONS = { gm: 'Você conduz esta mesa.', player: 'Você joga nesta mesa.' };

export function SettingsTab({ participant: { name, role }, onLeave }: SettingsTabProps) {
  const { isPending, error, submit } = useSubmission();
  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xl font-bold wrap-break-word">{name}</p>
        <p className="text-muted">{ROLE_DESCRIPTIONS[role]}</p>
      </div>
      <ErrorMessage text={error} />
      <div><Button tone="quiet" isBusy={isPending} onClick={() => void submit(onLeave)}>Sair da mesa</Button></div>
    </div>
  );
}
