import type { CameraCommands } from './CameraCommands';
import type { TokenControls } from './TokenControls';
import type { VisibleToken } from './VisibleToken';

export type TokenOverlayProps = {
  camera: CameraCommands | null;
  tokens: readonly VisibleToken[];
  isGm: boolean;
  controls: TokenControls;
  onOpenMenu: (tokenId: string) => void;
};
