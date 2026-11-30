import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: ["oracles/integration.oracle.test.ts"],
    testNamePattern:
      "integration-role-fidelity.*fixed seed.*(numeric ready|font josefin-sans|font literata|font inter)$",
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
