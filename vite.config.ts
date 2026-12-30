import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { defineConfig } from 'vite';
import { HomeHero } from './src/components/HomeHero';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'panah-first-paint',
        apply: 'build',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            const entry = html.match(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/);
            if (!entry) throw new Error('Missing entry module');
            const styles: string[] = [];
            html = html.replace(entry[0], '<link rel="modulepreload" crossorigin href="' + entry[1] + '">')
              .replace(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+)">/g, (_, href) => {
                styles.push(href);
                return '';
              });
            if (!styles.length) throw new Error('Missing app styles');
            const loader = readFileSync(path.resolve(__dirname, 'src/boot/start.js'), 'utf8');
            return html.replace('</body>', () => '<script>\n(' + loader + ')(' +
              JSON.stringify({ entry: entry[1], styles }) + ');\n</script></body>');
          },
        },
      },
      {
        name: 'panah-static-html',
        transformIndexHtml(html) {
          // Keep the first view independent of the app bundle, stylesheet and image hosts.
          const bootFile = (name: string) => readFileSync(path.resolve(__dirname, 'src/boot', name), 'utf8');
          const logo = (theme: string) => readFileSync(
            path.resolve(__dirname, 'src/assets/images/panah_logo_' + theme + '_nav.webp'),
          ).toString('base64');
          const styles = bootFile('splash.css').replace(/__LOGO_(light|dark)__/g, (_, theme) => logo(theme));
          return html
            .replace('<!--panah-boot-style-->', () => '<style>\n' + styles + '</style>')
            .replace('<!--panah-scenery-->', () => bootFile('scenery.html'))
            .replace('<!--panah-home-intro-->', () => renderToStaticMarkup(createElement(HomeHero, {})));
        },
      },
    ],
    build: {
      target: 'es2020',
      // Keep lazy illustrations and footer badges out of the initial JS bundle.
      assetsInlineLimit: 2048,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('react-router')) return 'router-vendor';
            if (id.includes('react-dom') || id.includes('/react/')) {
              return 'react-vendor';
            }
            if (id.includes('@supabase/')) {
              return 'supabase-vendor';
            }
            if (id.includes('/motion/') || id.includes('framer-motion')) {
              return 'motion-vendor';
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
