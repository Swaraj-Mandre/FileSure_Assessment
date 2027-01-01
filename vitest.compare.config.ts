import { defineConfig } from 'vitest/config'
export default defineConfig({ test: { include: ['tests/compare.ts'], disableConsoleIntercept: true } })
