import config from "./source-token-consumers.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/source-token-consumers.oracle.test.ts`,
      `oracles/code-rendering.oracle.test.ts`,
    ],
    testNamePattern:
      /source-token-consumers (?:radix|shadcn)\/(?:mui-first|foreign-first)\/all$|code-block-controls fixed seed 20261121: real italic outlines$/,
  },
}
