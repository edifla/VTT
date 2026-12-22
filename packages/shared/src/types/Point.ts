import type { Point } from '@vtt/geometry';
import { z } from 'zod';

export const pointSchema = z.strictObject({ x: z.number(), y: z.number() }) satisfies z.ZodType<Point>;
