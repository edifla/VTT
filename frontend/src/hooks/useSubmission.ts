import { useState } from 'react';
import { describeError } from '../services/errorMessages';
import type { Submission } from '../types/Submission';

export function useSubmission(): Submission {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(action: () => Promise<void>): Promise<void> {
    if (isPending) return;
    setIsPending(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(describeError(failure));
    } finally {
      setIsPending(false);
    }
  }
  function clearError(): void {
    setError(null);
  }
  return { isPending, error, clearError, submit };
}
