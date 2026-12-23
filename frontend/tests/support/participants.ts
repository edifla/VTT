export const GM = { id: 'gm', name: 'Mestre', role: 'gm', requiresPassword: true, isInUse: false } as const;
export const ANA = { id: 'ana', name: 'Ana', role: 'player', requiresPassword: false, isInUse: false } as const;
export const BIA = { id: 'bia', name: 'Bia', role: 'player', requiresPassword: true, isInUse: false } as const;

export const ANA_PLAYER = { id: 'ana', name: 'Ana', hasPassword: false, isConnected: false };
export const BIA_PLAYER = { id: 'bia', name: 'Bia', hasPassword: true, isConnected: false };
