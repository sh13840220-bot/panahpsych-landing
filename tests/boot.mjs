// Run after building, then open the printed loopback URL in a browser.
// Only the generated dist files are used. No external API, database or browser library.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import assert from 'node:assert/strict';

const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8');
const config = JSON.parse(html.match(/\)\((\{"entry":[^\n]+\})\);/)[1]);
const entry = config.entry;
const style = config.styles[0];
assert(html.indexOf('id="pnh-boot"') > 0 && html.indexOf('id="pnh-boot"') < html.indexOf('function startPanah'));
assert(!html.includes('__LOGO_') && !html.includes('<!--panah-scenery-->'));
assert(!html.includes('<link rel="stylesheet"'), 'The initial HTML must not block on app CSS');
const types = {
  '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};
let fault = '';
const pending = new Set();
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const path = url.pathname;
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Security-Policy', "default-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'");
  function send(type, content, code = 200) {
    response.writeHead(code, { 'Content-Type': type });
    response.end(content);
  }
  if (path === '/check') {
    return send('text/html; charset=utf-8', readFileSync(new URL('boot.html', import.meta.url)));
  }
  if (path === '/fault' && request.method === 'POST') {
    if (request.headers.origin !== 'http://' + request.headers.host) return send('text/plain', '', 403);
    fault = url.searchParams.get('mode') || '';
    for (const release of pending) release();
    pending.clear();
    return send('text/plain', 'ok');
  }
  if (path === '/' || path === '/assessments') {
    return send('text/html; charset=utf-8', html.replace(/<link rel="(?:preconnect|dns-prefetch)"[^>]+>/g, ''));
  }
  if (path.startsWith('/api/public/')) return send('application/json', '{}');
  const type = types[extname(path)];
  if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(path) || path.includes('..')) return send('text/plain', '', 404);
  if ((fault === 'entry' && path === entry) || (fault === 'css' && path === style)
    || (fault === 'route' && path.startsWith('/assets/PsychologyTestsPage-'))) {
    return send(type, '', 503);
  }
  if (fault === 'throw' && path === entry) return send(type, 'throw new Error("Synthetic import failure")');
  const serve = () => {
    try {
      send(type, readFileSync(new URL(path.slice(1), dist)));
    } catch {
      send('text/plain', '', 404);
    }
  };
  if ((fault === 'hold' && (path === entry || path === style || path.startsWith('/fonts/')))
    || (fault === 'hold-route' && path.startsWith('/assets/PsychologyTestsPage-'))) {
    pending.add(serve);
    response.on('close', () => pending.delete(serve));
    return;
  }
  serve();
});
server.listen(0, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/check'));
