import type { PlayerPasswordFieldsProps } from '../types/PlayerPasswordFieldsProps';
import { TextField } from './TextField';

const LONGEST_PASSWORD = 128;
const NO_PASSWORD_WARNING = 'Sem senha, qualquer pessoa com o endereço da mesa pode entrar com este nome.';

export function PlayerPasswordFields(props: PlayerPasswordFieldsProps) {
  const { hasPassword, password, onPasswordChange, removesPassword, onRemovalChange } = props;
  const isUnprotected = removesPassword || (!hasPassword && password === '');
  return (
    <>
      {!removesPassword && (
        <TextField label={hasPassword ? 'Nova senha (opcional)' : 'Senha (opcional)'} type="password" value={password} onChange={onPasswordChange} autoComplete="new-password" maxLength={LONGEST_PASSWORD} />
      )}
      {hasPassword && (
        <label className="col-span-2 flex items-center gap-3">
          <input type="checkbox" checked={removesPassword} onChange={(event) => { onRemovalChange(event.target.checked); }} className="size-5 accent-torch" />
          Remover a senha
        </label>
      )}
      <div role="status" className="col-span-2">{isUnprotected && <p className="text-base text-torch">{NO_PASSWORD_WARNING}</p>}</div>
    </>
  );
}
