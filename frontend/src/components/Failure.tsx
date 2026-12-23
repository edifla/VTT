import type { FailureProps } from '../types/FailureProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';

export function Failure({ message, onRetry }: FailureProps) {
  return (
    <div className="grid justify-items-start gap-4">
      <ErrorMessage text={message} />
      <Button onClick={() => void onRetry()}>Tentar de novo</Button>
    </div>
  );
}
