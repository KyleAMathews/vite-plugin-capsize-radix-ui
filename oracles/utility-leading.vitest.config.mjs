import base from "./utility-code.vitest.config.mjs"
export default {
  ...base,
  cacheDir: `.scratch-vite/utility-leading`,
  test: { ...base.test, include: [`oracles/utility-leading.oracle.test.mjs`] },
}
