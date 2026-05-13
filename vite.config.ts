import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/wiki-img': {
        target: 'https://upload.wikimedia.org',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/wiki-img/, ''),
        secure: true,
      }
    }
  }
})
