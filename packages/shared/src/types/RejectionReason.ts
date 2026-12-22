import { z } from 'zod';

export const rejectionReasonSchema = z.enum([
  'INVALID_MESSAGE',
  'FORBIDDEN',
  'NOT_AVAILABLE',
  'OUT_OF_BOUNDS',
  'BLOCKED',
]);

export type RejectionReason = z.infer<typeof rejectionReasonSchema>;
