import { defineConfig } from "vitest/config"

// The fractional-DPR investigation probe (dpr-rows-probe.test.ts), not an oracle.
export default defineConfig({
  test: {
    include: [`oracles/dpr-rows-probe.test.ts`],
    testTimeout: 300000,
  },
})
