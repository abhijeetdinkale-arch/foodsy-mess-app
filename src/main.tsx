import { Capacitor } from '@capacitor/core';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if (Capacitor.isNativePlatform()) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  }
} else if ('serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () => {
      import('virtual:pwa-register')
        .then(({ registerSW }) => {
          registerSW({ immediate: false });
        })
        .catch(() => {});
    },
    { once: true }
  );
}
