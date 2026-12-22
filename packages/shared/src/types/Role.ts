import { z } from 'zod';

export const roleSchema = z.enum(['gm', 'player']);

export type Role = z.infer<typeof roleSchema>;
