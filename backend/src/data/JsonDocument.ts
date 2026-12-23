import { logger } from '../config/logger.js';
import type { JsonFile } from '../types/JsonFile.js';
import type { StoredDocument } from '../types/StoredDocument.js';
import { writeJsonAtomically } from './jsonFile.js';

const WRITE_DELAY_MS = 250;
const RETRY_DELAY_MS = 5000;

export class JsonDocument<T extends object> implements StoredDocument<T> {
  private readonly file: JsonFile<T>;
  private value: T;
  private pending: T | null = null;
  private timer: NodeJS.Timeout | null = null;
  private lastWrite: Promise<void> = Promise.resolve();

  constructor(file: JsonFile<T>, value: T) {
    this.file = file;
    this.value = value;
  }

  get(): Readonly<T> {
    return this.value;
  }

  set(value: T): void {
    this.value = this.file.schema.parse(value);
    this.pending = this.value;
    this.schedule(WRITE_DELAY_MS);
  }

  async flush(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.lastWrite = this.lastWrite.catch(() => undefined).then(() => this.writePending());
    try {
      await this.lastWrite;
    } catch (error) {
      this.schedule(RETRY_DELAY_MS);
      throw error;
    }
  }

  private schedule(delay: number): void {
    this.timer ??= setTimeout(() => void this.flushInBackground(), delay);
  }

  private async flushInBackground(): Promise<void> {
    try {
      await this.flush();
    } catch (error) {
      logger.error(`Could not save ${this.file.path}. Trying again in a few seconds.`, error);
    }
  }

  private async writePending(): Promise<void> {
    const value = this.pending;
    if (!value) return;
    this.pending = null;
    try {
      await writeJsonAtomically(this.file.path, value);
    } catch (error) {
      this.pending ??= value;
      throw error;
    }
  }
}
