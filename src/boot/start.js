function startPanah({ entry, styles }) {
  // Load stylesheets and the app entry in parallel so slow CSS or throttled rAF
  // in background tabs / mobile WebViews never blocks startup behind the splash.
  const sheets = styles.map(href => new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.crossOrigin = 'anonymous';
    link.href = href;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  }));
  window.__panahStylesReady = Promise.race([
    Promise.all(sheets),
    new Promise(resolve => setTimeout(resolve, 1200)),
  ]);
  import(entry).catch(() => window.dispatchEvent(new Event('panah:boot-error')));
}
