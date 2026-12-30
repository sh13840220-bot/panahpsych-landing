function startPanah({ entry, styles }) {
  // Let the browser paint the inline splash before executing even a cached entry.
  const paint = new Promise(resolve => {
    if (document.hidden) return resolve();
    function done() {
      document.removeEventListener('visibilitychange', done);
      resolve();
    }
    document.addEventListener('visibilitychange', done);
    requestAnimationFrame(() => requestAnimationFrame(done));
  });
  const sheets = styles.map(href => new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.crossOrigin = 'anonymous';
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  }));
  Promise.all([paint, ...sheets])
    .then(() => import(entry))
    .catch(() => window.dispatchEvent(new Event('panah:boot-error')));
}
