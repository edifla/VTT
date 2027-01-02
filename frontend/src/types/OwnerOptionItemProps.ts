import type { OwnerOption } from './OwnerOption';

export type OwnerOptionItemProps = {
  option: OwnerOption;
  isChecked: boolean;
  isLocked: boolean;
  onChoose: (ownerId: string | null) => void;
};
