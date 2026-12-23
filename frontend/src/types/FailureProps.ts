export type FailureProps = {
  message: string;
  onRetry: () => Promise<void>;
};
