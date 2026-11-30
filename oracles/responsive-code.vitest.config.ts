import config from "./source-token-consumers.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/responsive-code.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
  },
}
