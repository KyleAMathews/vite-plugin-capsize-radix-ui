import config from "./recipe-receiving.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/native-inheritance.oracle.test.ts`],
    testTimeout: 120000,
    hookTimeout: 60000,
  },
}
