import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
  const apiUrl =
    processEnv?.CLAUDEWALLET_API_URL ||
    env.CLAUDEWALLET_API_URL ||
    'http://localhost:8080'

  return {
    plugins: [react()],
    server: { port: 5173 },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
    define: {
      'import.meta.env.CLAUDEWALLET_API_URL': JSON.stringify(apiUrl),
    },
  }
})