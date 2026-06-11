import { sentryVitePlugin } from "@sentry/vite-plugin";
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import dynamicImport from 'vite-plugin-dynamic-import'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), dynamicImport(), sentryVitePlugin({
    org: "nami-technology-joint-stock-co",
    project: "asssist-frontend"
  })],
  assetsInclude: ['**/*.md'],
  resolve: {
    alias: {
      '@': path.join(__dirname, 'src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://nominally-assuring-mallard.ngrok-free.app',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Tách vendor để Rollup không giữ mọi thứ trong 1 chunk lớn
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('dayjs')) return 'vendor-dayjs'
            return 'vendor'
          }
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"],
  },
})