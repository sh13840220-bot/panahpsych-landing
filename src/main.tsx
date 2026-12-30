import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { recoverFromStaleChunk } from './lib/routePrefetch';
import './index.css';

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromStaleChunk();
});

const container = document.getElementById('root')!;
// A successful import doesn't guarantee a rendered page. Wait for React's first DOM
// commit, including a lazy initial route, without relying on auth or page-specific data.
const firstPage = new MutationObserver(() => {
  if (!container.childElementCount || container.querySelector('[data-route-pending]')) return;
  firstPage.disconnect();
  window.dispatchEvent(new Event('panah:ready'));
});
firstPage.observe(container, { childList: true, subtree: true });

createRoot(container, {
  onUncaughtError(error) {
    firstPage.disconnect();
    window.dispatchEvent(new Event('panah:boot-error'));
    if (typeof window.reportError === 'function') window.reportError(error);
    else console.error(error);
  },
}).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);

