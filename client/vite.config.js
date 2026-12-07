import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Any request starting with /api is forwarded to the Express server
      '/api': 'http://localhost:4000',
    },
  },
  // Settings for `npm test` (Vitest)
  test: {
    environment: 'jsdom', // a fake browser, so components can render in Node
    setupFiles: ['./src/test/setup.js'],
  },
})
