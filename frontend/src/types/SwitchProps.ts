export type SwitchProps = {
  label: string;
  descriptionId: string;
  isOn: boolean;
  isLocked: boolean;
  onToggle: () => void;
};
