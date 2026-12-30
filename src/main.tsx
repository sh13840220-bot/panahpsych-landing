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
let readySent = false;
function dispatchReady() {
  if (readySent) return;
  readySent = true;
  firstPage.disconnect();
  window.dispatchEvent(new Event('panah:ready'));
}
// Wait for React's first DOM commit (never trap users behind the full-screen splash
// while a lazy route chunk is still fetching; RouteFallback provides its own spinner/retry).
const firstPage = new MutationObserver(() => {
  if (!container.childElementCount) return;
  const stylesReady = (window as Window & { __panahStylesReady?: Promise<unknown> }).__panahStylesReady;
  if (stylesReady) {
    void stylesReady.finally(dispatchReady);
  } else {
    dispatchReady();
  }
});
firstPage.observe(container, { childList: true, subtree: true });

createRoot(container, {
  onUncaughtError(error) {
    readySent = true;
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

// Fallback in case the initial commit does not trigger a childList mutation after pre-rendered intro.
window.setTimeout(() => {
  if (!readySent && container.childElementCount > 0) {
    dispatchReady();
  }
}, 2500);

