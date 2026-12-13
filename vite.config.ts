import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const htmlPages = [
  'index.html', 'game.html', 'about-game.html', 'guide.html', 'players.html', 'systems.html', 'faq.html',
  'contact.html', 'privacy.html', '404.html', 'baseball-roster-planning.html', 'baseball-season-notes.html',
  'boatraceguide.html', 'boatrace-timeattack.html', 'boatrace-race-review.html', 'browser-game-safety.html', 'bbs.html',
  'nyusatsu-guide.html', 'nyusatsu-bidding.html', 'nyusatsu-scoring.html', 'tinanobori-about.html', 'tinanobori-guide.html',
  ...fs.readdirSync(__dirname).filter(file => /^(baseball|boatrace|auction)-article-[a-z-]+\.html$/.test(file)).sort(),
];

export default defineConfig(() => ({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'site-favicon',
      transformIndexHtml() {
        return [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }, injectTo: 'head' }];
      },
    },
    {
      name: 'site-admax',
      transformIndexHtml() {
        return [{
          tag: 'script',
          attrs: {
            async: true,
            src: 'https://adm.shinobi.jp/st/auto.js',
            'data-admax-id': 'c89750fef283ad63cd8999c3a29ad85c',
          },
          injectTo: 'head',
        }];
      },
    },
    {
      name: 'generate-spa-fallback',
      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const indexPath = path.resolve(distDir, 'index.html');
        const fallbackPath = path.resolve(distDir, '200.html');
        if (fs.existsSync(indexPath)) fs.copyFileSync(indexPath, fallbackPath);
      },
    },
  ],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  build: {
    // Keep each content page independently addressable, alongside the separate game entry point.
    rollupOptions: {
      input: Object.fromEntries(htmlPages.map(page => [page.replace(/\.html$/, ''), path.resolve(__dirname, page)])),
    },
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true as const,
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    hmr: process.env.DISABLE_HMR !== 'true',
    // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
  preview: { port: 3000, host: '0.0.0.0', allowedHosts: true as const },
}));
