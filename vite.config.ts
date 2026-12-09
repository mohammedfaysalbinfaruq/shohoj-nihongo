import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The production build is served by server/index.js (see package.json "start").
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
