import { assetDelivery } from './assetDelivery';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { defineConfig } from 'vite';
import { HomeHero } from './src/components/HomeHero';

export default defineConfig(() => {
  return {
    experimental: {
      renderBuiltUrl(filename, { hostType }) {
        return hostType === 'html' ? '/' + filename : { relative: true };
      },
    },
    plugins: [
      assetDelivery('panahpsych-landing', ['panahpsych.ir', 'www.panahpsych.ir'], ['CollaborationPage', 'TherapistIntake', 'ArticlesPage', 'PsychologyTestsPage']),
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
