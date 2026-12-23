const CODE_IN_ADDRESS = /^#setup=(.+)$/;

export function readSetupCode(): string | null {
  return CODE_IN_ADDRESS.exec(window.location.hash)?.at(1) ?? null;
}

export function clearSetupCode(): void {
  window.history.replaceState(null, '', window.location.pathname);
}
