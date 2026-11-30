import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // agar bisa diakses dari LAN, bukan hanya localhost
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',  // sama untuk mode preview (setelah build)
    port: 4173,
  },
})
