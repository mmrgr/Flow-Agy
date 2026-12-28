import { defineConfig } from 'vitest/config'
export default defineConfig({
  plugins: [
    {
      name: 'migration',
      transform(code, id) {
        if (id.endsWith('.sql')) return 'export default ' + JSON.stringify(code)
      },
    },
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
