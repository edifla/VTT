import type { ButtonProps } from '../types/ButtonProps';

const TONE_CLASSES = {
  main: 'bg-torch font-bold text-dark hover:bg-chalk',
  quiet: 'border border-line text-chalk hover:bg-lit',
  danger: 'border border-ember font-bold text-ember hover:bg-ember hover:text-dark',
};

const SHAPE = 'min-h-11 cursor-pointer rounded-sm px-4 py-2 text-lg';
const INACTIVE = 'disabled:cursor-default disabled:opacity-60 aria-disabled:cursor-default aria-disabled:opacity-60';

export function Button({ id, children, isSubmit = false, tone = 'main', label, isDisabled, isBusy, onClick }: ButtonProps) {
  return (
    <button
      id={id}
      type={isSubmit ? 'submit' : 'button'}
      aria-label={label}
      disabled={isDisabled}
      aria-disabled={isBusy}
      onClick={onClick}
      className={`${SHAPE} ${INACTIVE} ${TONE_CLASSES[tone]}`}
    >
      {children}
    </button>
  );
}
