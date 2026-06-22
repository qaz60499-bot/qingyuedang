import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: '轻阅档',
        short_name: '轻阅档',
        description: '手机端多格式文件阅读与轻编辑工具，文件默认只在浏览器本地处理。',
        theme_color: '#2563eb',
        background_color: '#f4f7fb',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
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
    sourcemap: true,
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
