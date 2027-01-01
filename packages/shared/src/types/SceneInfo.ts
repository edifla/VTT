import { z } from 'zod';
import { idSchema } from './Id.js';
import { localUrlSchema } from './LocalUrl.js';
import { wallSchema } from './Wall.js';

const LARGEST_SIDE = 200;
const sideSchema = z.int().min(1).max(LARGEST_SIDE);

export const sceneInfoSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  columns: sideSchema,
  rows: sideSchema,
  metersPerSquare: z.number().positive(),
  backgroundUrl: localUrlSchema,
  walls: z.array(wallSchema),
});

export type SceneInfo = z.infer<typeof sceneInfoSchema>;
