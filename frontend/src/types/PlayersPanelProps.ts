export type PlayersPanelProps = {
  connectedIds: readonly string[] | null;
  onSessionOver: () => Promise<void>;
};
