export type SetupViewProps = {
  code: string | null;
  onSetUp: (code: string, password: string) => Promise<void>;
};
