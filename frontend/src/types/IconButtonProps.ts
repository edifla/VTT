import type { ReactNode } from 'react';

export type IconButtonProps = {
  label: string;
  icon: ReactNode;
  labelSide: 'left' | 'right' | 'below';
  isPressed?: boolean;
  isExpanded?: boolean;
  isHighlighted?: boolean;
  isFlat?: boolean;
  onClick?: () => void;
};
