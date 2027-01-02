import { useState } from 'react';
import { isPanelInitiallyOpen, rememberPanel } from '../services/panelPreference';
import type { Panel } from '../types/Panel';

export function usePanel(): Panel {
  const [isOpen, setIsOpen] = useState(isPanelInitiallyOpen);
  function toggle(): void {
    setIsOpen(!isOpen);
    rememberPanel(!isOpen);
  }
  return { isOpen, toggle };
}
