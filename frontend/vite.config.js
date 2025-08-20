import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy API calls to API Gateway
      '/auth': 'http://localhost:3004',
      '/bookingservice': 'http://localhost:3004',
      '/flightservice': 'http://localhost:3004'
    }
  }
})
