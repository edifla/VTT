import { EntryLayout } from '../components/EntryLayout';
import { SetupForm } from '../components/SetupForm';
import type { SetupViewProps } from '../types/SetupViewProps';

export function SetupView({ code, onSetUp }: SetupViewProps) {
  return (
    <EntryLayout>
      <section className="grid gap-5">
        <h2 className="text-2xl font-bold">Primeiro uso da mesa</h2>
        {code ? (
          <>
            <p>Escolha a senha que só você, o mestre, vai usar.</p>
            <SetupForm onSubmit={(password) => onSetUp(code, password)} />
          </>
        ) : (
          <p>A mesa ainda não tem senha de mestre. No computador do servidor, abra o endereço completo que aparece no terminal.</p>
        )}
      </section>
    </EntryLayout>
  );
}
