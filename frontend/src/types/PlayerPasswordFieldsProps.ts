export type PlayerPasswordFieldsProps = {
  hasPassword: boolean;
  password: string;
  onPasswordChange: (password: string) => void;
  removesPassword: boolean;
  onRemovalChange: (removesPassword: boolean) => void;
};
