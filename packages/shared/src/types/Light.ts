import { z } from 'zod';
import { idSchema } from './Id.js';
import { pointSchema } from './Point.js';

export const lightSchema = z
  .strictObject({
    id: idSchema,
    name: z.string(),
    position: pointSchema,
    brightRadius: z.number().nonnegative(),
    dimRadius: z.number().nonnegative(),
    isLit: z.boolean(),
  })
  .refine(({ brightRadius, dimRadius }) => dimRadius >= brightRadius, 'dimRadius includes brightRadius');

export type Light = z.infer<typeof lightSchema>;
