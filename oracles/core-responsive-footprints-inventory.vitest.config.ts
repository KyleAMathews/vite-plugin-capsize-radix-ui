import config from "./recipe-receiving.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/recipe-receiving.oracle.test.tsx`,
      `oracles/responsive.oracle.test.ts`,
    ],
  },
}
