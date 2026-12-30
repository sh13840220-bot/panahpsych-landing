import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { defineConfig } from 'vite';
import { HomeHero } from './src/components/HomeHero';

const INITIAL_LUCIDE_ICONS = new Set([
  'activity', 'arrow-down', 'arrow-left', 'at-sign', 'bell', 'bug',
  'calendar-days', 'chevron-down', 'chevron-up', 'clipboard-check',
  'cloud-rain', 'compass', 'facebook', 'headset', 'instagram',
  'layers', 'layout-grid', 'linkedin', 'mail', 'menu', 'message-circle',
  'moon', 'search', 'sparkles', 'sprout', 'sun', 'user-round',
  'volume-2', 'volume-x', 'wind', 'x', 'youtube',
]);

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'panah-home-intro',
        transformIndexHtml(html) {
          return html.replace('<!--panah-home-intro-->', () =>
            renderToStaticMarkup(createElement(HomeHero, {})),
          );
        },
      },
    ],
    build: {
      target: 'es2020',
      // Keep lazy illustrations and footer badges out of the initial JS bundle.
      assetsInlineLimit: 2048,
      rollupOptions: {
        output: {
          experimentalMinChunkSize: 4000,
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
            if (id.includes('lucide-react/dist/esm/icons/')) {
              const iconFile = id.split('/icons/')[1]?.replace(/\.js$/, '') || '';
              if (iconFile && iconFile !== 'index' && !INITIAL_LUCIDE_ICONS.has(iconFile)) {
                return 'lazy-icons';
              }
              return undefined;
            }
            if (id.includes('lucide-react/')) {
              // Keep the tiny createLucideIcon runtime (~1.5KB) in react-vendor so Rollup
              // never merges it into lazy-icons and pulls 41KB of lazy icons onto /.
              return 'react-vendor';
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
