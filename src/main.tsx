import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// Register offline service worker safely in production builds without emitting errors
if (
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    try {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .catch(() => undefined);
    } catch {
      // Ignore registration issues on restricted origins/webviews
    }
  });
}
