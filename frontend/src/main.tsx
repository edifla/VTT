import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppView } from './view/AppView';
import './main.css';

const root = document.getElementById('root');
if (!root) throw new Error('Element #root not found');

createRoot(root).render(
  <StrictMode>
    <AppView />
  </StrictMode>,
);
