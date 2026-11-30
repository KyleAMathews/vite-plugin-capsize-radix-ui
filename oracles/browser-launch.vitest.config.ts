import { defineConfig } from "vitest/config"
export default defineConfig({
  test: { include: [`oracles/browser-launch.oracle.test.ts`], maxWorkers: 1 },
})
