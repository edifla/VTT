import type { ReactNode } from 'react';

export type IconButtonProps = {
  id?: string;
  label: string;
  icon: ReactNode;
  labelSide: 'left' | 'right' | 'below';
  isPressed?: boolean;
  isExpanded?: boolean;
  isHighlighted?: boolean;
  isFlat?: boolean;
  onClick?: () => void;
};
