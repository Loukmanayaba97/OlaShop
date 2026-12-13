import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { StoreProvider } from './lib/store';
import { initAnalytics } from './lib/config';
import './styles/global.css';

initAnalytics();

// Photo produit manquante → visuel « Photo à venir » plutôt qu'une image cassée.
const PLACEHOLDER = '/img/photo-a-venir.svg';
window.addEventListener(
  'error',
  (e) => {
    const t = e.target;
    if (t instanceof HTMLImageElement && !t.src.endsWith(PLACEHOLDER) && t.src.includes('/img/p-')) {
      t.src = PLACEHOLDER;
    }
  },
  true,
);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
