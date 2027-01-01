import { isInsideGrid } from '@vtt/geometry';
import type { Point } from '@vtt/geometry';
import { lightSchema, sceneInfoSchema } from '@vtt/shared';
import type { SceneInfo } from '@vtt/shared';
import { z } from 'zod';
import type { ZodType } from 'zod';
import { hasUniqueValues } from '../uniqueValues.js';
import { SCENE_VERSION } from '../schemaVersion.js';
import { upgradeScene } from '../upgradeFiles.js';
import { storedTokenSchema } from './storedTokenSchema.js';
import type { SceneFile } from '../../types/SceneFile.js';

function isInsideScene({ x, y }: Point, { columns, rows }: SceneInfo): boolean {
  return x >= 0 && x <= columns && y >= 0 && y <= rows;
}

const storedSceneSchema = sceneInfoSchema.extend({
  schemaVersion: z.literal(SCENE_VERSION),
  tokens: z.array(storedTokenSchema),
  lights: z.array(lightSchema),
});

const firstSchema = storedSceneSchema.omit({ metersPerSquare: true }).extend({ schemaVersion: z.literal(1) });

const currentSchema = storedSceneSchema
  .refine((scene) => scene.tokens.every(({ position }) => isInsideGrid(position, scene)), 'Token outside the scene')
  .refine((scene) => scene.lights.every(({ position }) => isInsideScene(position, scene)), 'Light outside the scene')
  .refine(
    (scene) => scene.walls.flatMap(({ from, to }) => [from, to]).every((point) => isInsideScene(point, scene)),
    'Wall outside the scene',
  )
  .refine(
    ({ tokens, walls, lights }) =>
      [tokens, walls, lights].every((items) => hasUniqueValues(items.map(({ id }) => id))),
    'Repeated id in the scene',
  );

export const sceneFileSchema = z.union([
  currentSchema,
  firstSchema.transform(upgradeScene).pipe(currentSchema),
]) satisfies ZodType<SceneFile>;
