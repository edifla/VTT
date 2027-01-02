export function getTokenButtonId(tokenId: string): string {
  return `token-${tokenId}`;
}

export function focusToken(tokenId: string): void {
  document.getElementById(getTokenButtonId(tokenId))?.focus();
}

export function findTokenBox(tokenId: string): DOMRect | undefined {
  return document.getElementById(getTokenButtonId(tokenId))?.getBoundingClientRect();
}
