import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App';

/* Dynamic Island / notch safe-area fallback.
   Inside a preview iframe, env(safe-area-inset-*) always resolves to 0 on
   iOS, so top chrome would sit under the notch / Dynamic Island. When we
   detect an iOS iframe, compensate with the largest iPhone top inset. */
(() => {
  try {
    const isIframe = window.self !== window.top;
    if (!isIframe) return;
    const ua = navigator.userAgent;
    const iOS = /iP(hone|ad)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (iOS) {
      const style = document.documentElement.style;
      if (!style.getPropertyValue('--eazo-safe-area-top')) style.setProperty('--eazo-safe-area-top', '59px');
      if (!style.getPropertyValue('--eazo-safe-area-bottom')) style.setProperty('--eazo-safe-area-bottom', '34px');
    }
  } catch { /* iframe access denied — keep CSS defaults */ }
})();

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
}
