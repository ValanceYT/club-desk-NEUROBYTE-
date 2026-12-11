import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

/**
 * Vite configuration for Club Desk.
 *
 * The app is intentionally a static SPA: React Runtime + Tailwind + localStorage.
 * `defineConfig` comes from Vitest so the same file can configure unit tests
 * without a second config file drifting out of sync.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 3000,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
    },
  },
})
