import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/asset/cache`,
  test: {
    include: [`oracles/static-font-asset*.oracle.test.ts`],
    maxWorkers: 1,
  },
})
