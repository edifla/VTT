import type { GridPosition } from '@vtt/geometry';
import { z } from 'zod';

export const gridPositionSchema = z.strictObject({
  column: z.int(),
  row: z.int(),
}) satisfies z.ZodType<GridPosition>;
