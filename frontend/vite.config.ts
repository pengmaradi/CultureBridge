/// <reference types="vitest/config" />

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
// import { viteStaticCopy } from 'vite-plugin-static-copy';

// 项目根目录
const PROJECT_ROOT = __dirname;

const ENTRY = {
  app: resolve(PROJECT_ROOT, 'src/main.tsx'),
  index: resolve(PROJECT_ROOT, 'index.html'),
};

const OUTPUT = resolve(PROJECT_ROOT, 'public/');

export default defineConfig(({ mode }) => {
  const envDir = resolve(__dirname, '../backend');
  const env = loadEnv(mode, envDir, '');
  console.log('*'.repeat(80));
  console.log('start frontend: ', PROJECT_ROOT);
  console.log(env.VITE_PUBLIC_HOST, env.VITE_API_BASE_URL, env.VITE_DEV_PORT, env.VITE_PREV_PORT);
  console.log('*'.repeat(80));
  return {
    define: {
      // 'import.meta.env.VITE_NEWS_API_KEY': JSON.stringify(env.VITE_NEWS_API_KEY),
    },

    server: {
      host: env.VITE_HOST,
      port: parseInt(env.VITE_DEV_PORT),
      open: true,
      cors: true,
      poxy: {
        '/api': {
          target: env.VITE_API_BASE_URL,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: parseInt(env.VITE_PREV_PORT),
      host: true,
      strictPort: true,
    },

    // publicDir: false,

    build: {
      manifest: true,
      outDir: resolve(PROJECT_ROOT, OUTPUT),
      sourcemap: true,
      emptyOutDir: true,
      copyPublicDir: false,

      rollupOptions: {
        input: ENTRY,
        output: {
          entryFileNames: '[name]-[hash].js',
          chunkFileNames: '[name]-[hash].js',
          assetFileNames: '[name]-[hash][extname]',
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
