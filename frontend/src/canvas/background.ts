const TABLE_COLOR = 0x16242a;
const UNSEEN_COLOR = 0x000000;

export function getBackgroundColor(isWholeSceneVisible: boolean): number {
  return isWholeSceneVisible ? TABLE_COLOR : UNSEEN_COLOR;
}
