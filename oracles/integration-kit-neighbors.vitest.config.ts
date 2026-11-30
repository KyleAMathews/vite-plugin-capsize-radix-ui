import { defineConfig } from "vitest/config"
export default defineConfig({ test: {
  setupFiles: [`oracles/browser-test-setup.ts`],
  include: [
    `oracles/browser-history*.oracle.test.ts`,
    `oracles/integration-config.oracle.test.ts`,
    `oracles/integration-composition.oracle.test.ts`,
  ],
  exclude: [`oracles/browser-history-receiving.oracle.test.ts`],
  testNamePattern: /^browser-|^integration-config-|: (negative margins collapse flex content|deep profiles in native stacks)$|calibration: (omitted native size loses reference placement|text reserve added to native gap)/,
  maxWorkers: 1, testTimeout: 180000, hookTimeout: 180000,
} })
