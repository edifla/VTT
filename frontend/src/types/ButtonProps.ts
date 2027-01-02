import type { ReactNode } from 'react';

export type ButtonProps = {
  id?: string;
  children: ReactNode;
  isSubmit?: boolean;
  tone?: 'main' | 'quiet' | 'danger';
  label?: string;
  isDisabled?: boolean;
  isBusy?: boolean;
  onClick?: () => void;
};
