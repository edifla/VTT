import { z } from 'zod';
import type { ZodType } from 'zod';
import { hasUniqueValues } from '../uniqueValues.js';
import { storedParticipantSchema } from './storedParticipantSchema.js';
import type { WorldFile } from '../../types/WorldFile.js';

const participantsSchema = z
  .array(storedParticipantSchema)
  .refine((participants) => hasUniqueValues(participants.map(({ id }) => id)), 'Repeated participant id')
  .refine((participants) => hasUniqueValues(participants.map(({ name }) => name)), 'Repeated participant name')
  .refine(
    (participants) => participants.length === 0 || participants.filter(({ role }) => role === 'gm').length === 1,
    'A world with participants has exactly one GM',
  );

export const worldFileSchema = z.strictObject({ schemaVersion: z.literal(1), participants: participantsSchema }) satisfies ZodType<WorldFile>;
