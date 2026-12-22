import { z } from 'zod';

const LONGEST_ID = 64;

export const idSchema = z.string().min(1).max(LONGEST_ID);
