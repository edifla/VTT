import { useId } from 'react';
import type { TextFieldProps } from '../types/TextFieldProps';

export function TextField({ label, value, onChange, type = 'text', hint, ...limits }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        required={limits.isRequired}
        minLength={limits.minLength}
        maxLength={limits.maxLength}
        autoComplete={limits.autoComplete ?? 'off'}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => { onChange(event.target.value); }}
        className="min-h-11 w-full rounded-sm border border-line bg-dark px-3 text-lg text-chalk"
      />
      {hint && <p id={hintId} className="text-mist">{hint}</p>}
    </div>
  );
}
