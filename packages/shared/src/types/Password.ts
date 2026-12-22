import { z } from 'zod';

const LONGEST_PASSWORD = 128;
const SHORTEST_GM_PASSWORD = 8;

export const passwordSchema = z.string().min(1).max(LONGEST_PASSWORD);
export const gmPasswordSchema = passwordSchema.min(SHORTEST_GM_PASSWORD);
