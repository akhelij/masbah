import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Plain unit tests: no Nuxt runtime. Auto-imports a test needs are stubbed.
export default defineConfig({
  resolve: {
    alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  test: { include: ['tests/**/*.test.ts'] },
})
