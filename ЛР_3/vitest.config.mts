import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      include: ['components/**/*.tsx', 'lib/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}', 'auth.ts'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
})
