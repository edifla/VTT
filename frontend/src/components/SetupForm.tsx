import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useSubmission } from '../hooks/useSubmission';
import type { SetupFormProps } from '../types/SetupFormProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { TextField } from './TextField';

const SHORTEST_PASSWORD = 8;
const LONGEST_PASSWORD = 128;
const LIMITS = { minLength: SHORTEST_PASSWORD, maxLength: LONGEST_PASSWORD };

export function SetupForm({ onSubmit }: SetupFormProps) {
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [isDifferent, setIsDifferent] = useState(false);
  const { isPending, error, submit } = useSubmission();
  function handleSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    setIsDifferent(password !== repeated);
    if (password === repeated) void submit(() => onSubmit(password));
  }
  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <TextField label="Senha do mestre" hint="No mínimo 8 caracteres." type="password" value={password} onChange={setPassword} autoComplete="new-password" minLength={LIMITS.minLength} maxLength={LIMITS.maxLength} isRequired />
      <TextField label="Repita a senha" type="password" value={repeated} onChange={setRepeated} autoComplete="new-password" isRequired />
      <ErrorMessage text={isDifferent ? 'As senhas não são iguais.' : error} />
      <div><Button isSubmit isBusy={isPending}>Definir senha e entrar</Button></div>
    </form>
  );
}
