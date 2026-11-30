import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.cache/vite-codec-family`,
  test: {
    include: [`oracles/static-font-family.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
