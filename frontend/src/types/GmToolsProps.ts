export type GmToolsProps = {
  connectedIds: readonly string[] | null;
  onSessionOver: () => Promise<void>;
};
