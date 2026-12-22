function format(level: string, message: string): string {
  return `${new Date().toISOString()} ${level} ${message}`;
}

export const logger = {
  info(message: string): void {
    console.log(format('INFO', message));
  },
  error(message: string, cause?: unknown): void {
    console.error(format('ERROR', message), cause ?? '');
  },
};
