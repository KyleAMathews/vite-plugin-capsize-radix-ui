import { defineConfig } from "vitest/config"
export default defineConfig({
  test: { include: ["oracles/recipe-schema.oracle.test.ts"], maxWorkers: 1 },
})
