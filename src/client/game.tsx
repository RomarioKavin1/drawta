import './ui.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Game } from './screens/Game';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Game />
  </StrictMode>
);
