export type StoredDocument<T extends object> = {
  get: () => Readonly<T>;
  set: (value: T) => void;
  flush: () => Promise<void>;
};
