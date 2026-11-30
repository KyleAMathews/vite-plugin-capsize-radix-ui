import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/prepared-binding/cache`,
  test: {
    include: [
      `oracles/prepared-font-binding.oracle.test.ts`,
      `oracles/prepared-font-output.oracle.test.ts`,
      `oracles/prepared-font-provenance.oracle.test.ts`,
    ],
    maxWorkers: 1,
  },
})
