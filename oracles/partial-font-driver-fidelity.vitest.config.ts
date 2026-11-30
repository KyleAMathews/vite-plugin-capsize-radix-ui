import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [`oracles/partial-font-driver-fidelity.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 15000,
    cache: false,
  },
})
