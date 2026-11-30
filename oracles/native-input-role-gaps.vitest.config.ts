import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/native-input-reference.oracle.test.ts`,
      `oracles/headless-integration.oracle.test.ts`,
    ],
    testNamePattern:
      /(?:native-input-reference-placement|(?:semantic|base-ui)-headless-role-fidelity).*: Source Serif (400|700)$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
