import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HomeView } from './view/HomeView';
import './main.css';

const root = document.getElementById('root');
if (!root) throw new Error('Element #root not found');

createRoot(root).render(
  <StrictMode>
    <HomeView />
  </StrictMode>,
);
