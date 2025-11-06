import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ClientProviders } from './providers/client-providers';
import './app/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ClientProviders>
      <App />
    </ClientProviders>
  </React.StrictMode>,
);
