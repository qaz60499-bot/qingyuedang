import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '轻阅档',
        short_name: '轻阅档',
        description: '手机端多格式文件阅读与轻编辑工具，文件默认只在浏览器本地处理。',
        lang: 'zh-CN',
        theme_color: '#315f68',
        background_color: '#f3f5f2',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        file_handlers: [
          {
            action: '/?open-file=1',
            accept: {
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
              'application/pdf': ['.pdf'],
              'text/markdown': ['.md', '.markdown'],
              'text/html': ['.html', '.htm'],
              'text/csv': ['.csv'],
              'application/json': ['.json'],
              'text/plain': ['.txt', '.log'],
              'application/zip': ['.lottie'],
            },
          },
        ],
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/pwa.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: '/index.html',
        runtimeCaching: [],
        cleanupOutdatedCaches: true,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/exceljs') || id.includes('node_modules/mammoth') || id.includes('node_modules/docx')) {
            return 'office'
          }

          if (id.includes('node_modules/markdown-it') || id.includes('node_modules/dompurify')) {
            return 'markdown'
          }

          if (id.includes('node_modules/dexie')) {
            return 'storage'
          }

          return undefined
        },
      },
    },
  },
})
