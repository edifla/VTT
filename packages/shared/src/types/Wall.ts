import { z } from 'zod';
import { idSchema } from './Id.js';
import { pointSchema } from './Point.js';

export const wallSchema = z
  .strictObject({ id: idSchema, from: pointSchema, to: pointSchema })
  .refine(({ from, to }) => from.x !== to.x || from.y !== to.y, 'A wall needs two different points');

export type Wall = z.infer<typeof wallSchema>;
