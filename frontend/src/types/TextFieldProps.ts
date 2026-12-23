export type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'password';
  autoComplete?: string;
  hint?: string;
  minLength?: number;
  maxLength?: number;
  isRequired?: boolean;
};
