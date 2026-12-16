import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    registerSW({immediate: true});
  } else {
    navigator.serviceWorker
      .getRegistrations?.()
      .then((regs) =>
        Promise.all(
          regs
            .filter((reg) => {
              const scriptUrl = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
              return scriptUrl.includes('dev-sw.js');
            })
            .map((reg) => reg.unregister()),
        ),
      )
      .catch(() => {})
      .finally(() => {
        navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(() => {
          // Ignore dev registration errors
        });
      });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
