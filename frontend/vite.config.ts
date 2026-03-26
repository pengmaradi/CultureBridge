/// <reference types="vitest/config" />

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
// import { viteStaticCopy } from 'vite-plugin-static-copy';

// 项目根目录
const PROJECT_ROOT = __dirname;

console.log('*'.repeat(100));
console.log('start run npm: ', PROJECT_ROOT);
console.log('*'.repeat(100));

const ENTRY = {
  app: resolve(PROJECT_ROOT, 'src/main.tsx'),
  // input: resolve(PROJECT_ROOT, 'index.html'),
  // print: resolve(PROJECT_ROOT, 'assets/styles/print.pcss'),
  // debug: resolve(PROJECT_ROOT, 'assets/styles/debug.pcss'),
};

const OUTPUT = resolve(PROJECT_ROOT, 'public/');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  console.log(env.COMMAND_MODE, env.NODE_ENV);
  return {
    define: {
      // 'import.meta.env.VITE_NEWS_API_KEY': JSON.stringify(env.VITE_NEWS_API_KEY),
    },

    base: '/',
    server: {
      host: '0.0.0.0',
      //port: 8989,
      open: true,
      cors: true,
      poxy: {
        '/api': {
          target: 'https://dj-one.test',
          changeOrigin: true,
          secure: false,
        },
      },
    },

    publicDir: false,

    build: {
      manifest: true,
      outDir: resolve(PROJECT_ROOT, OUTPUT),
      sourcemap: true,
      emptyOutDir: true,
      copyPublicDir: false,

      rollupOptions: {
        input: ENTRY,
        output: {
          entryFileNames: '[name].js',
          chunkFileNames: '[name].js',
          assetFileNames: '[name][extname]',
        },
      },
    },

    resolve: {
      alias: {
        '@': resolve(PROJECT_ROOT, 'src'),
      },
    },

    css: {
      devSourcemap: true,
    },

    plugins: [
      react(),

      // viteStaticCopy({
      //   targets: [
      //     { src: 'fonts/*', dest: 'fonts/' },
      //     { src: 'icons/*', dest: 'Icons/' },
      //     { src: 'images/*', dest: 'images/' },
      //   ],
      // }),
    ],
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      css: true,
    },
  };
});
