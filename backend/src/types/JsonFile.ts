import type { ZodType } from 'zod';

export type JsonFile<T extends object> = {
  path: string;
  schema: ZodType<T>;
};
