import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Pranava',
        short_name: 'Pranava',
        description: 'Breathe smarter. Move better. Live AQI for Indian cities.',
        theme_color: '#1B4F72',
        background_color: '#FAFAF7',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.openaq\.org\/.*/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'openaq-cache',
              expiration: { maxAgeSeconds: 600 }
            }
          },
          {
            urlPattern: /\/api\/intersections.*/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'intersections-cache', expiration: { maxAgeSeconds: 3600 } }
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  },
})
