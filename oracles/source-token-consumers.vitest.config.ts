import { defineConfig } from "vitest/config"
import config from "./recipe-receiving.vitest.config"
export default defineConfig({
  ...config,
  test: {
    ...config.test,
    include: [`oracles/source-token-consumers.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 60000,
  },
})
