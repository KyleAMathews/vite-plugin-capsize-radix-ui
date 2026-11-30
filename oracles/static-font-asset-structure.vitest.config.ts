import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/asset-structure/cache`,
  test: {
    include: [`oracles/static-font-asset-structure.oracle.test.ts`],
    maxWorkers: 1,
  },
})
