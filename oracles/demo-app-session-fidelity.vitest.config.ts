import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [`oracles/demo-app-session-fidelity.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 15000,
    cache: false,
  },
})
