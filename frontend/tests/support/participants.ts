export const GM = { id: 'gm', name: 'Mestre', role: 'gm', requiresPassword: true, isInUse: false } as const;
export const ANA = { id: 'ana', name: 'Ana', role: 'player', requiresPassword: false, isInUse: false } as const;
export const BIA = { id: 'bia', name: 'Bia', role: 'player', requiresPassword: true, isInUse: false } as const;

export const ANA_PLAYER = { id: 'ana', name: 'Ana', color: 'coral' as const, hasPassword: false, isConnected: false };
export const BIA_PLAYER = { id: 'bia', name: 'Bia', color: 'blue' as const, hasPassword: true, isConnected: false };

export const ANA_PRESENCE = { id: 'ana', name: 'Ana', color: 'coral', isConnected: true, isMe: false };
export const BIA_PRESENCE = { id: 'bia', name: 'Bia', color: 'blue', isConnected: false, isMe: false };
export const GM_PRESENCE = { id: 'gm', name: 'Mestre', color: 'amber', isConnected: true, isMe: true };
