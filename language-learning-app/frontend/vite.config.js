import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: true,
    headers: {
      'Bypass-Tunnel-Reminder': 'true' // Вимикає екран безпеки localtunnel
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Наш бекенд
        changeOrigin: true
      }
    }
  }
})