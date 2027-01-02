import type { Tool } from './Tool';

export type ToolBarProps = {
  tool: Tool;
  isGm: boolean;
  onChoose: (tool: Tool) => void;
};
