import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/protected-input-receiving.oracle.test.ts`],
    env: { ORACLE_INPUT_BINDING: `automatic` },
    testNamePattern:
      /protected-input-automatic-paint.*fixed seed 20261123: prepared epilogue\|400$/,
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
