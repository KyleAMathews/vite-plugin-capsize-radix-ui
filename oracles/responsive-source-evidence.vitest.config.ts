import config from "./reference-all.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    include: [`oracles/responsive-source-evidence.oracle.test.ts`],
  },
}
