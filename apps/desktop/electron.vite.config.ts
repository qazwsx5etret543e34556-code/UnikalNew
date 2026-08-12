import { defineConfig } from 'electron-vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  main: {
    build: {
      outDir: 'dist-electron',
      lib: {
        entry: resolve(__dirname, 'electron/main.ts'),
        formats: ['es'],
      },
      rollupOptions: {
        external: ['sql.js'],
      },
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'electron'),
        '@shared': resolve(__dirname, '../../packages/shared-types/src'),
        '@builder': resolve(__dirname, '../../packages/ffmpeg-command-builder/src'),
      },
    },
  },
  preload: {
    build: {
      outDir: 'dist-electron',
      lib: {
        entry: resolve(__dirname, 'electron/preload.ts'),
        formats: ['es'],
      },
    },
    resolve: {
      alias: {
        '@shared': resolve(__dirname, '../../packages/shared-types/src'),
      },
    },
  },
  renderer: {
    root: 'renderer',
    build: {
      outDir: 'dist/renderer',
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'renderer/index.html'),
        },
      },
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'renderer/src'),
        '@shared': resolve(__dirname, '../../packages/shared-types/src'),
        '@components': resolve(__dirname, 'renderer/src/components'),
        '@pages': resolve(__dirname, 'renderer/src/pages'),
        '@store': resolve(__dirname, 'renderer/src/store'),
        '@hooks': resolve(__dirname, 'renderer/src/hooks'),
        '@i18n': resolve(__dirname, 'renderer/src/i18n'),
        '@styles': resolve(__dirname, 'renderer/src/styles'),
      },
    },
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'tailwindcss',
            config: './tailwind.config.ts',
          },
          {
            postcssPlugin: 'autoprefixer',
          },
        ],
      },
    },
  },
});
