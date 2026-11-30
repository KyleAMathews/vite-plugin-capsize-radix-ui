import base from "./utility-code.vitest.config.mjs"
export default {
  ...base,
  cacheDir: `.scratch-vite/utility-final`,
  test: {
    ...base.test,
    include: [
      `oracles/utility-code.oracle.test.mjs`,
      `oracles/utility-leading.oracle.test.mjs`,
    ],
  },
}
