export type Submission = {
  isPending: boolean;
  error: string | null;
  clearError: () => void;
  submit: (action: () => Promise<void>) => Promise<void>;
};
