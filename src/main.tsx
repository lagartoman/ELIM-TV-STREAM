import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register the PWA Service Worker for offline support and app-like behavior
const updateSW = registerSW({
  onNeedRefresh() {
    // Optional: show a prompt to the user to reload when a new version is available
    if (confirm('Nueva actualización disponible. ¿Recargar ahora?')) {
      updateSW(true);
    }
  },
  onOfflineReady() {
    console.log('Aplicación lista para funcionar sin conexión.');
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
