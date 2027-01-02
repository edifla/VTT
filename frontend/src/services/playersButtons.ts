export const ROSTER_BUTTON_ID = 'roster-players';
export const SETTINGS_BUTTON_ID = 'settings-players';
export const SETTINGS_TAB_ID = 'settings-tab';

export function focusPlayersButton(openerId: string): void {
  const button = document.getElementById(openerId) ?? document.getElementById(SETTINGS_TAB_ID);
  button?.focus();
}
