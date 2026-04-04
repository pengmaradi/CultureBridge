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

  return {
    define: {
      'import.meta.env.PROJECT_BACKEND_URL': JSON.stringify(env.PROJECT_BACKEND_URL),
    },

    server: {
      host: env.VITE_HOST,
      port: parseInt(env.VITE_DEV_PORT),
      allowedHosts: [env.PROJECT_DOMAIN],
      cors: true,
      poxy: {
        '/api': {
          target: env.PROJECT_BACKEND_URL,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    // preview: {
    //   port: parseInt(env.VITE_PREV_PORT),
    //   host: true,
    //   strictPort: true,
    // },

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
