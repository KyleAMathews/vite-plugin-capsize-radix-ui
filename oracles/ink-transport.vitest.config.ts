import { defineConfig } from "vitest/config"
export default defineConfig({
  test: { include: [`oracles/ink-transport.oracle.test.ts`], maxWorkers: 1 },
})
