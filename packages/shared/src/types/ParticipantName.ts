import { z } from 'zod';

const LONGEST_NAME = 30;

export const participantNameSchema = z.string().trim().min(1).max(LONGEST_NAME);
