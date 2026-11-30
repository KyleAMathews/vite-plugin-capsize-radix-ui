import config from "./reference-all.vitest.config"
export default {
  ...config,
  test: {
    ...config.test,
    include: [`oracles/code-driver-fidelity.oracle.test.ts`],
  },
}
