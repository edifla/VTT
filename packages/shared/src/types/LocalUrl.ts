import { z } from 'zod';

const LONGEST_URL = 300;
const PATH_WITHOUT_ESCAPES = /^(?:\/[\w-][\w.-]*)+$/;

export const localUrlSchema = z.string().max(LONGEST_URL).regex(PATH_WITHOUT_ESCAPES);
